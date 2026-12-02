/**
 * Windows execution helpers for 电脑优化大师.
 *
 * All shell work funnels through here so the plugin has one place that owns:
 * - absolute paths of the private data / backup / run directories,
 * - PowerShell invocation with a JSON result channel (no stdout encoding traps),
 * - optional UAC elevation through `Start-Process -Verb RunAs`.
 */
import { execFile } from 'node:child_process';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

export const IS_WINDOWS = process.platform === 'win32';
export const DATA_DIR = path.join(os.homedir(), '.dsh', 'computer-optimizer');
export const BACKUP_DIR = path.join(DATA_DIR, 'backups');
export const RUN_DIR = path.join(DATA_DIR, 'run');
export const DISABLED_STARTUP_DIR = path.join(DATA_DIR, 'disabled-startup');
export const STARTUP_INDEX = path.join(DATA_DIR, 'startup-files.json');

const SYSTEM_ROOT = process.env.SystemRoot || 'C:\\Windows';
export const PS_EXE = path.join(SYSTEM_ROOT, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');

const PRELUDE = [
  "$ErrorActionPreference = 'Stop'",
  "$ProgressPreference = 'SilentlyContinue'",
  '[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)',
  '$OutputEncoding = New-Object System.Text.UTF8Encoding($false)',
].join('\n');

export async function ensureDataDirs() {
  await fs.mkdir(RUN_DIR, { recursive: true });
  await fs.mkdir(BACKUP_DIR, { recursive: true });
  await fs.mkdir(DISABLED_STARTUP_DIR, { recursive: true });
}

/** Drop scripts and payloads left behind by an interrupted run. */
export async function cleanupRunDir() {
  let names = [];
  try {
    names = await fs.readdir(RUN_DIR);
  } catch {
    return;
  }
  const cutoff = Date.now() - 60 * 60 * 1000;
  for (const name of names) {
    const file = path.join(RUN_DIR, name);
    try {
      const info = await fs.stat(file);
      if (info.mtimeMs < cutoff) await fs.rm(file, { force: true });
    } catch {
      /* ignore a file another operation still owns */
    }
  }
}

export function requireWindows() {
  if (!IS_WINDOWS) throw new Error('电脑优化大师仅支持 Windows。');
}

function quote(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

/** PowerShell single-quoted string literal, safe for interpolation into a script. */
export function psLiteral(value) {
  return quote(value);
}

function stripBom(text) {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

function run(file, args, { timeout = 60000, maxBuffer = 16 * 1024 * 1024 } = {}) {
  return new Promise((resolve, reject) => {
    execFile(
      file,
      args,
      { timeout, windowsHide: true, maxBuffer, encoding: 'utf8' },
      (error, stdout, stderr) => {
        if (error) {
          error.stdout = stdout;
          error.stderr = stderr;
          reject(error);
          return;
        }
        resolve({ stdout, stderr });
      },
    );
  });
}

export function friendlyPwshError(error) {
  const text = `${error?.stderr || ''}\n${error?.message || ''}`;
  if (/canceled by the user|已被用户取消|操作已被用户取消|cancell?ed/i.test(text)) {
    return new Error('已取消管理员授权（UAC），本次操作未执行。');
  }
  if (error?.killed) return new Error('操作超时，已终止 PowerShell 进程。');
  const first = text
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line && !/^(At line:|At |\+ |CategoryInfo|FullyQualifiedErrorId)/.test(line));
  return new Error(first[0] || error?.message || 'PowerShell 执行失败');
}

/**
 * Run a PowerShell script body and return its JSON data.
 *
 * The body is a statement list; its last expression becomes `data`. Throw inside
 * the body to fail. `elevated: true` re-runs the same file through UAC.
 */
export async function runPowerShell(script, options = {}) {
  requireWindows();
  const { timeout = 60000, elevated = false } = options;
  await ensureDataDirs();

  const id = crypto.randomUUID();
  const scriptPath = path.join(RUN_DIR, `${id}.ps1`);
  const outPath = path.join(RUN_DIR, `${id}.json`);

  const body = `${PRELUDE}
$__out = ${quote(outPath)}
try {
  $__result = & {
${script}
  }
  $__payload = @{ ok = $true; data = $__result } | ConvertTo-Json -Depth 20 -Compress
} catch {
  $__where = $_.InvocationInfo.PositionMessage
  if ($__where) { $__where = ($__where -split [Environment]::NewLine | Select-Object -First 2) -join ' | ' }
  $__payload = @{ ok = $false; error = $_.Exception.Message; where = $__where } | ConvertTo-Json -Depth 5 -Compress
}
[System.IO.File]::WriteAllText($__out, $__payload, (New-Object System.Text.UTF8Encoding($false)))
`;

  // Windows PowerShell 5.1 reads a BOM-less .ps1 as the ANSI code page, which
  // corrupts CJK string literals; a UTF-8 BOM keeps quote parsing intact.
  await fs.writeFile(scriptPath, `\ufeff${body}`, 'utf8');
  try {
    if (elevated) {
      const launcher = [
        `$p = Start-Process -FilePath ${quote(PS_EXE)} -Verb RunAs -PassThru -Wait`,
        `-ArgumentList @('-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',${quote(scriptPath)})`,
        '; exit $p.ExitCode',
      ].join(' ');
      await run(PS_EXE, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', launcher], { timeout });
    } else {
      await run(PS_EXE, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', scriptPath], { timeout });
    }

    let raw = '';
    try {
      raw = await fs.readFile(outPath, 'utf8');
    } catch {
      throw new Error('PowerShell 未返回结果（可能被安全软件拦截）。');
    }
    const payload = JSON.parse(stripBom(raw));
    if (!payload.ok) throw new Error(`${payload.error || 'PowerShell 执行失败'}${payload.where ? `（${payload.where}）` : ''}`);
    return payload.data;
  } catch (error) {
    throw friendlyPwshError(error);
  } finally {
    if (process.env.CO_KEEP_PS1 !== '1') {
      await fs.rm(scriptPath, { force: true }).catch(() => {});
      await fs.rm(outPath, { force: true }).catch(() => {});
    }
  }
}

export async function runReg(args, options = {}) {
  requireWindows();
  try {
    return await run('reg.exe', args, { timeout: 30000, ...options });
  } catch (error) {
    throw friendlyPwshError(error);
  }
}

export function sha1(...parts) {
  return crypto.createHash('sha1').update(parts.join('|')).digest('hex').slice(0, 16);
}

export function timestamp() {
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
}

export function formatBytes(bytes) {
  const value = Number(bytes) || 0;
  if (value < 1024) return `${value} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let size = value / 1024;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${size >= 100 ? size.toFixed(0) : size.toFixed(1)} ${units[unit]}`;
}

export async function readJson(file, fallback) {  try {
    const raw = await fs.readFile(file, 'utf8');
    return JSON.parse(stripBom(raw));
  } catch {
    return fallback;
  }
}

export async function writeJson(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(value, null, 2), 'utf8');
}
