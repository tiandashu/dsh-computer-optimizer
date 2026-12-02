/**
 * Cache / junk scanning and deletion.
 *
 * Every target is a fixed, curated location. Deletion never follows a reparse
 * point, never removes a target root, and reports locked files instead of
 * retrying them forever.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { RUN_DIR, ensureDataDirs, psLiteral, runPowerShell, writeJson } from './win.js';

const LOCAL = process.env.LOCALAPPDATA || '';
const ROAMING = process.env.APPDATA || '';
const PROGRAM_DATA = process.env.ProgramData || 'C:\\ProgramData';
const WINDIR = process.env.SystemRoot || 'C:\\Windows';
const TEMP = process.env.TEMP || path.join(LOCAL, 'Temp');

const BROWSER_PROFILES = [
  { id: 'chrome', root: path.join(LOCAL, 'Google', 'Chrome', 'User Data'), parts: ['Cache', 'Code Cache', 'GPUCache'] },
  { id: 'edge', root: path.join(LOCAL, 'Microsoft', 'Edge', 'User Data'), parts: ['Cache', 'Code Cache', 'GPUCache'] },
  { id: 'brave', root: path.join(LOCAL, 'BraveSoftware', 'Brave-Browser', 'User Data'), parts: ['Cache', 'Code Cache', 'GPUCache'] },
];

function existing(...values) {
  return values.filter(Boolean);
}

async function browserCacheDirs() {
  const dirs = [];
  for (const browser of BROWSER_PROFILES) {
    let profiles = [];
    try {
      profiles = await fs.readdir(browser.root, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const profile of profiles) {
      if (!profile.isDirectory()) continue;
      if (!/^(Default|Profile \d+|Guest Profile)$/i.test(profile.name)) continue;
      for (const part of browser.parts) {
        dirs.push(path.join(browser.root, profile.name, part));
      }
    }
  }
  let firefoxProfiles = [];
  try {
    firefoxProfiles = await fs.readdir(path.join(LOCAL, 'Mozilla', 'Firefox', 'Profiles'), { withFileTypes: true });
  } catch {
    firefoxProfiles = [];
  }
  for (const profile of firefoxProfiles) {
    if (profile.isDirectory()) dirs.push(path.join(LOCAL, 'Mozilla', 'Firefox', 'Profiles', profile.name, 'cache2'));
  }
  return dirs;
}

const TARGETS = [
  {
    id: 'user-temp',
    name: '用户临时文件',
    description: '应用解压、安装时留下的临时文件，可安全删除。',
    risk: 'low',
    admin: false,
    defaultOn: true,
    paths: async () => existing(TEMP),
  },
  {
    id: 'windows-temp',
    name: '系统临时文件',
    description: 'Windows 目录下的临时文件；部分文件被占用时会自动跳过。',
    risk: 'low',
    admin: false,
    defaultOn: true,
    paths: async () => [path.join(WINDIR, 'Temp')],
  },
  {
    id: 'prefetch',
    name: '预读取文件',
    description: '加快程序启动的缓存，删除后系统会按需重建，首次启动会稍慢。',
    risk: 'low',
    admin: true,
    defaultOn: true,
    paths: async () => [path.join(WINDIR, 'Prefetch')],
  },
  {
    id: 'thumbnails',
    name: '缩略图与图标缓存',
    description: '资源管理器缓存；被占用的文件会跳过，重启后自动重建。',
    risk: 'low',
    admin: false,
    defaultOn: true,
    mode: 'files',
    filter: name => /^(thumbcache|iconcache)_.*\.db$/i.test(name),
    paths: async () => [path.join(LOCAL, 'Microsoft', 'Windows', 'Explorer')],
  },
  {
    id: 'inetcache',
    name: '系统网络缓存',
    description: '系统组件与旧版应用的 HTTP 缓存。',
    risk: 'low',
    admin: false,
    defaultOn: true,
    paths: async () => [path.join(LOCAL, 'Microsoft', 'Windows', 'INetCache')],
  },
  {
    id: 'd3d-cache',
    name: '显卡着色器缓存',
    description: 'DirectX / 显卡驱动的着色器缓存，删除后游戏首次启动会重新编译。',
    risk: 'low',
    admin: false,
    defaultOn: true,
    paths: async () => existing(
      path.join(LOCAL, 'D3DSCache'),
      path.join(LOCAL, 'NVIDIA', 'DXCache'),
      path.join(LOCAL, 'NVIDIA', 'GLCache'),
      path.join(LOCAL, 'AMD', 'DxCache'),
    ),
  },
  {
    id: 'crash-dumps',
    name: '崩溃转储文件',
    description: '程序崩溃时生成的内存转储，常占用数百 MB。',
    risk: 'low',
    admin: false,
    defaultOn: true,
    paths: async () => existing(
      path.join(LOCAL, 'CrashDumps'),
      path.join(WINDIR, 'Minidump'),
    ),
    extraFiles: () => existing(path.join(WINDIR, 'MEMORY.DMP')),
  },
  {
    id: 'wer',
    name: 'Windows 错误报告',
    description: '错误报告队列与归档。',
    risk: 'low',
    admin: false,
    defaultOn: true,
    paths: async () => existing(
      path.join(PROGRAM_DATA, 'Microsoft', 'Windows', 'WER', 'ReportQueue'),
      path.join(PROGRAM_DATA, 'Microsoft', 'Windows', 'WER', 'ReportArchive'),
      path.join(LOCAL, 'Microsoft', 'Windows', 'WER'),
    ),
  },
  {
    id: 'wupdate',
    name: 'Windows 更新缓存',
    description: '已下载的更新安装包；删除后需要时会重新下载。',
    risk: 'medium',
    admin: true,
    defaultOn: true,
    paths: async () => [path.join(WINDIR, 'SoftwareDistribution', 'Download')],
  },
  {
    id: 'delivery-optimization',
    name: '传递优化缓存',
    description: 'Windows 更新与商店的 P2P 分发缓存。',
    risk: 'low',
    admin: true,
    defaultOn: true,
    paths: async () => [path.join(WINDIR, 'ServiceProfiles', 'NetworkService', 'AppData', 'Local', 'Microsoft', 'Windows', 'DeliveryOptimization', 'Cache')],
  },
  {
    id: 'old-logs',
    name: '系统日志归档',
    description: 'CBS 组件安装日志，仅用于排查问题，可安全删除。',
    risk: 'medium',
    admin: true,
    defaultOn: false,
    paths: async () => [path.join(WINDIR, 'Logs', 'CBS')],
  },
  {
    id: 'browser-cache',
    name: '浏览器缓存',
    description: 'Chrome / Edge / Brave / Firefox 的网页与代码缓存；请先关闭对应浏览器。',
    risk: 'low',
    admin: false,
    defaultOn: true,
    special: 'browser',
    paths: browserCacheDirs,
  },
  {
    id: 'npm-cache',
    name: 'npm 缓存',
    description: 'Node.js 包下载缓存，删除后安装依赖会重新下载。',
    risk: 'medium',
    admin: false,
    defaultOn: false,
    paths: async () => existing(
      path.join(LOCAL, 'npm-cache'),
      path.join(ROAMING, 'npm-cache'),
    ),
  },
  {
    id: 'recycle-bin',
    name: '回收站',
    description: '清空所有磁盘的回收站；删除后无法恢复。',
    risk: 'high',
    admin: false,
    defaultOn: false,
    special: 'recycle',
  },
];

export function targetCatalog() {
  return TARGETS.map(({ id, name, description, risk, admin, defaultOn }) => ({
    id, name, description, risk, admin, defaultOn: Boolean(defaultOn),
  }));
}

function within(parent, child) {
  const from = path.resolve(parent);
  const to = path.resolve(child);
  if (to === from) return true;
  const prefix = from.endsWith(path.sep) ? from : `${from}${path.sep}`;
  return to.startsWith(prefix);
}

async function measureDir(root, deadline) {
  const stats = { bytes: 0, files: 0, skipped: 0, errors: 0, truncated: false };
  const stack = [root];
  while (stack.length) {
    if (Date.now() > deadline) {
      stats.truncated = true;
      break;
    }
    const dir = stack.pop();
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      stats.errors += 1;
      continue;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isSymbolicLink()) {
        stats.skipped += 1;
        continue;
      }
      if (entry.isDirectory()) {
        stack.push(full);
        continue;
      }
      if (!entry.isFile()) continue;
      try {
        const info = await fs.lstat(full);
        stats.bytes += info.size;
        stats.files += 1;
      } catch {
        stats.errors += 1;
      }
    }
  }
  return stats;
}

async function measureFile(file) {
  try {
    const info = await fs.lstat(file);
    return info.isFile() ? { bytes: info.size, files: 1, skipped: 0, errors: 0, truncated: false } : null;
  } catch {
    return null;
  }
}

function emptyStats() {
  return { bytes: 0, files: 0, skipped: 0, errors: 0, truncated: false };
}

function addStats(target, extra) {
  target.bytes += extra.bytes;
  target.files += extra.files;
  target.skipped += extra.skipped;
  target.errors += extra.errors;
  target.truncated = target.truncated || extra.truncated;
}

const AUX_SCRIPT = String.raw`
$binSize = 0
$binCount = 0
try {
  $shell = New-Object -ComObject Shell.Application
  $ns = $shell.Namespace(10)
  foreach ($item in @($ns.Items())) {
    try { $binSize += [int64]$item.Size; $binCount++ } catch {}
  }
} catch {}
$browsers = @(Get-Process -Name chrome,msedge,firefox,brave,opera -ErrorAction SilentlyContinue | Select-Object -ExpandProperty ProcessName -Unique)
$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
[ordered]@{ binSize = $binSize; binCount = $binCount; browsers = $browsers; admin = $admin }
`;

async function auxiliaryInfo() {
  try {
    return await runPowerShell(AUX_SCRIPT, { timeout: 20000 });
  } catch {
    return { binSize: 0, binCount: 0, browsers: [] };
  }
}

export async function scanCache() {
  const aux = await auxiliaryInfo();
  const browsers = (aux.browsers || []).map(name => String(name).toLowerCase());
  const budget = Math.max(2500, Number(process.env.CO_SCAN_BUDGET_MS) || 6000);

  const results = await Promise.all(TARGETS.map(async target => {
    const entry = {
      id: target.id,
      name: target.name,
      description: target.description,
      risk: target.risk,
      admin: Boolean(target.admin),
      defaultOn: Boolean(target.defaultOn),
      bytes: 0,
      files: 0,
      skipped: 0,
      errors: 0,
      truncated: false,
      paths: [],
      available: true,
      blocked: false,
      blockedReason: '',
    };

    if (target.special === 'recycle') {
      entry.bytes = Number(aux.binSize) || 0;
      entry.files = Number(aux.binCount) || 0;
      entry.paths = ['回收站'];
      entry.available = entry.files > 0;
      return entry;
    }

    const paths = target.paths ? await target.paths() : [];
    const resolved = [];
    for (const candidate of paths) {
      try {
        const info = await fs.lstat(candidate);
        if (info.isDirectory() || info.isFile()) resolved.push(candidate);
      } catch {
        /* missing */
      }
    }
    entry.paths = resolved;
    entry.available = resolved.length > 0;

    if (target.special === 'browser') {
      if (browsers.length) {
        entry.blocked = true;
        entry.blockedReason = browsers.join(' / ');
      }
      if (!resolved.length) return entry;
    }

    const deadline = Date.now() + budget;
    for (const root of resolved) {
      const stats = await measureDir(root, deadline);
      addStats(entry, stats);
    }
    if (target.extraFiles) {
      for (const file of target.extraFiles()) {
        const stats = await measureFile(file);
        if (stats) addStats(entry, stats);
      }
    }
    return entry;
  }));

  const total = results.reduce((sum, item) => sum + item.bytes, 0);
  const defaultTotal = results.filter(item => item.defaultOn).reduce((sum, item) => sum + item.bytes, 0);
  return { targets: results, total, defaultTotal };
}

async function clearFile(file, result) {
  try {
    const info = await fs.lstat(file);
    await fs.unlink(file);
    result.bytes += info.size;
    result.files += 1;
  } catch (error) {
    if (error && (error.code === 'ENOENT')) return;
    result.skipped += 1;
    if (result.samples.length < 4) result.samples.push(file);
  }
}

async function clearEntry(full, result, depth) {
  let info;
  try {
    info = await fs.lstat(full);
  } catch {
    return;
  }
  if (info.isSymbolicLink()) {
    result.skipped += 1;
    return;
  }
  if (info.isDirectory()) {
    if (depth > 24) {
      result.skipped += 1;
      return;
    }
    let children;
    try {
      children = await fs.readdir(full);
    } catch {
      result.skipped += 1;
      return;
    }
    for (const child of children) {
      await clearEntry(path.join(full, child), result, depth + 1);
    }
    try {
      await fs.rmdir(full);
    } catch {
      /* keep directories still in use */
    }
    return;
  }
  await clearFile(full, result);
}

async function clearDir(root, result, target) {
  let real;
  try {
    real = await fs.realpath(root);
  } catch {
    return;
  }
  if (/^[a-zA-Z]:\\?$/.test(real)) return;
  let entries;
  try {
    const dirents = await fs.readdir(real, { withFileTypes: true });
    entries = dirents;
  } catch {
    result.skipped += 1;
    return;
  }
  for (const entry of entries) {
    if (!within(real, path.join(real, entry.name))) continue;
    if (target.mode === 'files' && !entry.isFile()) continue;
    if (target.mode === 'files' && target.filter && !target.filter(entry.name)) continue;
    await clearEntry(path.join(real, entry.name), result, 0);
  }
}

export { clearDir as _clearDir, measureDir as _measureDir };

const RECYCLE_SCRIPT = String.raw`
$cleared = $false
try {
  Clear-RecycleBin -Force -ErrorAction Stop
  $cleared = $true
} catch {
  $message = $_.Exception.Message
}
[ordered]@{ cleared = $cleared; message = $message }
`;

/**
 * Deletion for paths that need administrator rights. Runs once per clean
 * request, elevated when necessary. Reparse points are skipped, never followed.
 */
const ELEVATED_CLEAN_SCRIPT = String.raw`
$plan = Get-Content -LiteralPath __PLAN__ -Raw -Encoding UTF8 | ConvertFrom-Json
$results = New-Object System.Collections.ArrayList
foreach ($item in @($plan.items)) {
  $bytes = [int64]0
  $files = 0
  $skipped = 0
  $samples = New-Object System.Collections.ArrayList
  $root = [string]$item.path
  if (Test-Path -LiteralPath $root -PathType Leaf) {
    $size = [int64]0
    try { $size = [int64](Get-Item -LiteralPath $root -Force).Length } catch {}
    try {
      Remove-Item -LiteralPath $root -Force -ErrorAction Stop
      $bytes += $size
      $files++
    } catch {
      $skipped++
      [void]$samples.Add($root)
    }
    [void]$results.Add([ordered]@{ id = [string]$item.id; bytes = $bytes; files = $files; skipped = $skipped; samples = @($samples) })
    continue
  }
  $stack = New-Object System.Collections.Stack
  $stack.Push($root)
  while ($stack.Count -gt 0) {
    $dir = [string]$stack.Pop()
    $children = $null
    try { $children = @(Get-ChildItem -LiteralPath $dir -Force -ErrorAction Stop) } catch { $skipped++; continue }
    foreach ($child in $children) {
      if ($child.Attributes -band [System.IO.FileAttributes]::ReparsePoint) { $skipped++; continue }
      if ($child.PSIsContainer) { $stack.Push($child.FullName); continue }
      $size = [int64]0
      try { $size = [int64]$child.Length } catch {}
      try {
        Remove-Item -LiteralPath $child.FullName -Force -ErrorAction Stop
        $bytes += $size
        $files++
      } catch {
        $skipped++
        if ($samples.Count -lt 3) { [void]$samples.Add($child.FullName) }
      }
    }
    if ($dir -ne $root) {
      try { Remove-Item -LiteralPath $dir -Force -ErrorAction SilentlyContinue } catch {}
    }
  }
  [void]$results.Add([ordered]@{
    id = [string]$item.id
    bytes = $bytes
    files = $files
    skipped = $skipped
    samples = @($samples)
  })
}
@($results)
`;

async function cleanPathsViaPowerShell(items, elevated) {
  await ensureDataDirs();
  const planPath = path.join(RUN_DIR, `cache-plan-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
  await writeJson(planPath, { items });
  try {
    const script = ELEVATED_CLEAN_SCRIPT.replace('__PLAN__', psLiteral(planPath));
    const data = await runPowerShell(script, { timeout: 300000, elevated });
    return Array.isArray(data) ? data : (data ? [data] : []);
  } finally {
    await fs.rm(planPath, { force: true }).catch(() => {});
  }
}

function dataToBool(value) {
  return value === true || value === 'True' || value === 'true';
}

export { cleanPathsViaPowerShell as _cleanPathsViaPowerShell };

export async function cleanCache(ids) {
  const wanted = Array.isArray(ids) ? ids : [];
  const targets = TARGETS.filter(target => wanted.includes(target.id));
  if (!targets.length) throw new Error('没有选择要清理的项目。');

  const aux = await auxiliaryInfo();
  const browsers = (aux.browsers || []).map(name => String(name).toLowerCase());
  const admin = dataToBool(aux.admin);

  const results = [];
  const elevatedTargets = [];
  const elevatedItems = [];

  for (const target of targets) {
    const result = {
      id: target.id,
      name: target.name,
      bytes: 0,
      files: 0,
      skipped: 0,
      samples: [],
      ok: true,
      error: '',
    };
    try {
      if (target.special === 'recycle') {
        const data = await runPowerShell(RECYCLE_SCRIPT, { timeout: 60000 });
        result.ok = Boolean(data.cleared);
        result.files = Number(aux.binCount) || 0;
        result.bytes = Number(aux.binSize) || 0;
        if (!data.cleared) throw new Error(data.message || '回收站清空失败');
        results.push(result);
        continue;
      }
      if (target.special === 'browser' && browsers.length) {
        throw new Error(`请先关闭浏览器（${browsers.join(' / ')}）再清理缓存。`);
      }
      const paths = target.paths ? await target.paths() : [];
      if (target.admin && !admin && target.mode !== 'files') {
        const usable = [];
        for (const root of paths) {
          try {
            const info = await fs.lstat(root);
            if (info.isDirectory() || info.isFile()) usable.push(root);
          } catch {
            /* missing */
          }
        }
        if (target.extraFiles) usable.push(...target.extraFiles());
        if (usable.length) {
          elevatedTargets.push(target);
          for (const root of usable) elevatedItems.push({ id: target.id, path: root });
        }
        continue;
      }
      for (const root of paths) {
        try {
          const info = await fs.lstat(root);
          if (info.isFile()) await clearFile(root, result);
          else if (info.isDirectory()) await clearDir(root, result, target);
        } catch {
          /* missing target is fine */
        }
      }
      if (target.extraFiles) {
        for (const file of target.extraFiles()) await clearFile(file, result);
      }
    } catch (error) {
      result.ok = false;
      result.error = error?.message || String(error);
    }
    results.push(result);
  }

  if (elevatedItems.length) {
    try {
      const rows = await cleanPathsViaPowerShell(elevatedItems, true);
      const grouped = new Map();
      for (const row of rows) {
        const id = String(row.id);
        const entry = grouped.get(id) || { bytes: 0, files: 0, skipped: 0, samples: [] };
        entry.bytes += Number(row.bytes) || 0;
        entry.files += Number(row.files) || 0;
        entry.skipped += Number(row.skipped) || 0;
        for (const sample of row.samples || []) {
          if (entry.samples.length < 3) entry.samples.push(sample);
        }
        grouped.set(id, entry);
      }
      for (const target of elevatedTargets) {
        const entry = grouped.get(target.id) || { bytes: 0, files: 0, skipped: 0, samples: [] };
        results.push({
          id: target.id,
          name: target.name,
          bytes: entry.bytes,
          files: entry.files,
          skipped: entry.skipped,
          samples: entry.samples,
          ok: true,
          error: '',
          elevated: true,
        });
      }
    } catch (error) {
      for (const target of elevatedTargets) {
        results.push({
          id: target.id,
          name: target.name,
          bytes: 0, files: 0, skipped: 0, samples: [],
          ok: false,
          error: error?.message || String(error),
          elevated: true,
        });
      }
    }
  }

  const freed = results.reduce((sum, item) => sum + item.bytes, 0);
  const skipped = results.reduce((sum, item) => sum + item.skipped, 0);
  const failed = results.filter(item => !item.ok);
  return { results, freed, skipped, failed, admin };
}
