/**
 * Installed-program inventory and uninstaller launching.
 *
 * The plugin never runs a silent uninstall unless the vendor supplied one (or
 * the entry is an MSI product); the default is the vendor's interactive
 * uninstaller so the user keeps the final say.
 */
import { spawn } from 'node:child_process';
import { runPowerShell } from './win.js';

const SCAN_SCRIPT = String.raw`
$apps = New-Object System.Collections.ArrayList
$roots = @(
  @{ hive = 'HKLM'; ps = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall'; reg = 'HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall' },
  @{ hive = 'HKLM'; ps = 'HKLM:\SOFTWARE\Wow6432Node\Microsoft\Windows\CurrentVersion\Uninstall'; reg = 'HKLM\SOFTWARE\Wow6432Node\Microsoft\Windows\CurrentVersion\Uninstall' },
  @{ hive = 'HKCU'; ps = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall'; reg = 'HKCU\Software\Microsoft\Windows\CurrentVersion\Uninstall' }
)
foreach ($root in $roots) {
  if (-not (Test-Path -LiteralPath $root.ps)) { continue }
  foreach ($child in Get-ChildItem -LiteralPath $root.ps -ErrorAction SilentlyContinue) {
    $p = $null
    try { $p = Get-ItemProperty -LiteralPath $child.PSPath -ErrorAction Stop } catch { continue }
    $name = [string]$p.DisplayName
    if ([string]::IsNullOrWhiteSpace($name)) { continue }
    if ($p.SystemComponent -eq 1) { continue }
    if (-not [string]::IsNullOrWhiteSpace($p.ParentKeyName)) { continue }
    $release = [string]$p.ReleaseType
    if ($release -in @('Update','Hotfix','Security Update','ServicePack')) { continue }
    $uninstall = [string]$p.UninstallString
    $quiet = [string]$p.QuietUninstallString
    if ([string]::IsNullOrWhiteSpace($uninstall) -and [string]::IsNullOrWhiteSpace($quiet)) { continue }
    $sizeKb = 0
    try { $sizeKb = [int64]$p.EstimatedSize } catch {}
    [void]$apps.Add([ordered]@{
      name = $name
      version = [string]$p.DisplayVersion
      publisher = [string]$p.Publisher
      installDate = [string]$p.InstallDate
      sizeKb = $sizeKb
      uninstallString = $uninstall
      quietUninstallString = $quiet
      installLocation = [string]$p.InstallLocation
      displayIcon = [string]$p.DisplayIcon
      hive = $root.hive
      regKey = "$($root.reg)\$($child.PSChildName)"
      psKey = $child.PSPath
    })
  }
}
$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
[ordered]@{ admin = $admin; apps = @($apps) }
`;

let cache = { at: 0, admin: false, apps: [], byId: new Map() };
const CACHE_TTL = 120000;

function normalizeDate(value) {
  const text = String(value || '').trim();
  if (/^\d{8}$/.test(text)) return `${text.slice(0, 4)}-${text.slice(4, 6)}-${text.slice(6, 8)}`;
  return text;
}

function appId(regKey) {
  let hash = 0;
  for (let index = 0; index < regKey.length; index += 1) {
    hash = (hash * 31 + regKey.charCodeAt(index)) | 0;
  }
  return `app-${(hash >>> 0).toString(36)}`;
}

export async function listApps({ force = false } = {}) {
  if (!force && Date.now() - cache.at < CACHE_TTL && cache.apps.length) {
    return { admin: cache.admin, apps: cache.apps };
  }
  const data = await runPowerShell(SCAN_SCRIPT, { timeout: 90000 });
  const apps = (data.apps || [])
    .map(app => ({
      id: appId(String(app.regKey)),
      name: String(app.name || ''),
      version: String(app.version || ''),
      publisher: String(app.publisher || ''),
      installDate: normalizeDate(app.installDate),
      sizeKb: Number(app.sizeKb) || 0,
      uninstallString: String(app.uninstallString || ''),
      quietUninstallString: String(app.quietUninstallString || ''),
      installLocation: String(app.installLocation || ''),
      displayIcon: String(app.displayIcon || ''),
      hive: String(app.hive || ''),
      regKey: String(app.regKey || ''),
      psKey: String(app.psKey || ''),
    }))
    .filter(app => app.name);
  apps.sort((a, b) => {
    if (b.sizeKb !== a.sizeKb) return b.sizeKb - a.sizeKb;
    return a.name.localeCompare(b.name, 'zh-Hans-CN');
  });
  cache = {
    at: Date.now(),
    admin: Boolean(data.admin),
    apps,
    byId: new Map(apps.map(app => [app.id, app])),
  };
  return { admin: cache.admin, apps };
}

const MSI_GUID = /\{\s*[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12}\s*\}/;

function splitCommand(command) {
  const text = String(command || '').trim();
  if (!text) return null;
  if (text.startsWith('"')) {
    const end = text.indexOf('"', 1);
    if (end > 1) {
      return { file: text.slice(1, end), args: text.slice(end + 1).trim() };
    }
  }
  const match = text.match(/^([A-Za-z]:\\.*?\.(?:exe|com|bat|cmd))(?:\s+([\s\S]*))?$/i);
  if (match) return { file: match[1], args: match[2] || '' };
  return null;
}

function isMsi(command) {
  return /msiexec(\.exe)?/i.test(command) && MSI_GUID.test(command);
}

/** Split an argument string on whitespace, keeping double-quoted runs together. */
function tokenize(text) {
  const out = [];
  let current = '';
  let quoted = false;
  let started = false;
  for (const ch of String(text || '')) {
    if (ch === '"') {
      quoted = !quoted;
      started = true;
      continue;
    }
    if (!quoted && /\s/.test(ch)) {
      if (started) {
        out.push(current);
        current = '';
        started = false;
      }
      continue;
    }
    current += ch;
    started = true;
  }
  if (started) out.push(current);
  return out;
}

export async function uninstallApp(id, mode = 'interactive') {
  if (typeof id !== 'string' || !id) throw new Error('缺少程序 ID。');
  if (mode !== 'interactive' && mode !== 'quiet') throw new Error('卸载模式无效。');
  let entry = cache.byId.get(id);
  if (!entry) {
    await listApps({ force: true });
    entry = cache.byId.get(id);
  }
  if (!entry) throw new Error('程序已不在列表中，请刷新后重试。');

  const guidMatch = String(entry.uninstallString || entry.quietUninstallString).match(MSI_GUID);
  const msi = isMsi(entry.uninstallString) || isMsi(entry.quietUninstallString);

  let file = '';
  let args = '';

  if (msi && guidMatch) {
    file = 'msiexec.exe';
    args = mode === 'quiet' ? `/X${guidMatch[0]} /qn /norestart` : `/X${guidMatch[0]}`;
  } else if (mode === 'quiet') {
    if (!entry.quietUninstallString) {
      throw new Error('该程序没有提供静默卸载命令，请使用交互式卸载。');
    }
    const split = splitCommand(entry.quietUninstallString);
    if (!split) throw new Error('无法解析静默卸载命令。');
    file = split.file;
    args = split.args;
  } else {
    const split = splitCommand(entry.uninstallString || entry.quietUninstallString);
    if (!split) throw new Error('无法解析卸载命令，请到“应用和功能”中手动卸载。');
    file = split.file;
    args = split.args;
  }

  try {
    const child = spawn(file, tokenize(args), {
      detached: true,
      stdio: 'ignore',
      windowsHide: false,
      shell: false,
    });
    child.on('error', () => {});
    child.unref();
  } catch (error) {
    throw new Error(`启动卸载程序失败：${error.message}`);
  }

  return {
    launched: true,
    name: entry.name,
    mode,
    command: args ? `"${file}" ${args}` : `"${file}"`,
  };
}

export { splitCommand as _splitCommand, tokenize as _tokenize };
