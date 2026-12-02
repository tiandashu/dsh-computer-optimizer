/**
 * Startup item inventory and reversible disable / enable.
 *
 * Registry entries move into an HKCU store key; startup-folder files move into
 * the plugin data directory. Both carry enough metadata to be restored.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import {
  DISABLED_STARTUP_DIR,
  STARTUP_INDEX,
  psLiteral,
  readJson,
  runPowerShell,
  writeJson,
} from './win.js';

const SCAN_SCRIPT = String.raw`
$items = New-Object System.Collections.ArrayList
function Get-ItemId($source, $name) {
  $bytes = [Text.Encoding]::UTF8.GetBytes("$source|$name")
  $sha = [Security.Cryptography.SHA1]::Create().ComputeHash($bytes)
  return (-join ($sha[0..7] | ForEach-Object { $_.ToString('x2') }))
}
$sources = @(
  @{ id = 'hkcu-run'; hive = 'HKCU'; path = 'Software\Microsoft\Windows\CurrentVersion\Run'; label = '当前用户 Run'; admin = $false },
  @{ id = 'hkcu-runonce'; hive = 'HKCU'; path = 'Software\Microsoft\Windows\CurrentVersion\RunOnce'; label = '当前用户 RunOnce'; admin = $false },
  @{ id = 'hklm-run'; hive = 'HKLM'; path = 'SOFTWARE\Microsoft\Windows\CurrentVersion\Run'; label = '所有用户 Run'; admin = $true },
  @{ id = 'hklm-run-wow'; hive = 'HKLM'; path = 'SOFTWARE\Wow6432Node\Microsoft\Windows\CurrentVersion\Run'; label = '所有用户 Run（32 位）'; admin = $true },
  @{ id = 'hklm-runonce'; hive = 'HKLM'; path = 'SOFTWARE\Microsoft\Windows\CurrentVersion\RunOnce'; label = '所有用户 RunOnce'; admin = $true }
)
foreach ($s in $sources) {
  $psPath = "$($s.hive):\$($s.path)"
  if (-not (Test-Path -LiteralPath $psPath)) { continue }
  $key = Get-Item -LiteralPath $psPath
  foreach ($name in $key.GetValueNames()) {
    [void]$items.Add([ordered]@{
      id = (Get-ItemId $s.id $name)
      source = $s.id
      sourceLabel = $s.label
      name = $name
      command = [string]$key.GetValue($name)
      kind = 'registry'
      valueType = $key.GetValueKind($name).ToString()
      location = "$($s.hive)\$($s.path)"
      psKey = $psPath
      hive = $s.hive
      subPath = $s.path
      requiresAdmin = $s.admin
      enabled = $true
      filePath = ''
      broken = $false
    })
  }
}
$folders = @(
  @{ id = 'user-startup'; path = [Environment]::GetFolderPath('Startup'); label = '用户启动文件夹'; admin = $false },
  @{ id = 'common-startup'; path = (Join-Path $env:ProgramData 'Microsoft\Windows\Start Menu\Programs\Startup'); label = '公共启动文件夹'; admin = $true }
)
$shell = $null
$startupExtensions = @('.lnk', '.url', '.exe', '.bat', '.cmd', '.vbs', '.js', '.ps1')
foreach ($folder in $folders) {
  if (-not (Test-Path -LiteralPath $folder.path)) { continue }
  foreach ($file in Get-ChildItem -LiteralPath $folder.path -File -ErrorAction SilentlyContinue) {
    if ($startupExtensions -notcontains $file.Extension.ToLowerInvariant()) { continue }
    $target = ''
    if ($file.Extension -ieq '.lnk') {
      try {
        if (-not $shell) { $shell = New-Object -ComObject WScript.Shell }
        $target = [string]$shell.CreateShortcut($file.FullName).TargetPath
      } catch {}
    }
    $broken = $false
    if ($target) { $broken = -not (Test-Path -LiteralPath $target) }
    [void]$items.Add([ordered]@{
      id = (Get-ItemId $folder.id $file.Name)
      source = $folder.id
      sourceLabel = $folder.label
      name = $file.Name
      command = $target
      kind = 'file'
      valueType = ''
      location = $folder.path
      psKey = ''
      hive = ''
      subPath = ''
      requiresAdmin = $folder.admin
      enabled = $true
      filePath = $file.FullName
      broken = $broken
    })
  }
}
$storeRoot = 'HKCU:\Software\DSH\ComputerOptimizer\DisabledStartup'
if (Test-Path -LiteralPath $storeRoot) {
  $store = Get-Item -LiteralPath $storeRoot
  foreach ($name in $store.GetValueNames()) {
    $record = $null
    try { $record = [string]$store.GetValue($name) | ConvertFrom-Json } catch { continue }
    [void]$items.Add([ordered]@{
      id = $name
      source = [string]$record.source
      sourceLabel = '已在优化大师中禁用'
      name = [string]$record.name
      command = [string]$record.command
      kind = 'registry'
      valueType = [string]$record.type
      location = "$($record.hive)\$($record.path)"
      psKey = ''
      hive = [string]$record.hive
      subPath = [string]$record.path
      requiresAdmin = ([string]$record.hive -eq 'HKLM')
      enabled = $false
      filePath = ''
      broken = $false
    })
  }
}
$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
[ordered]@{ admin = $admin; items = @($items) }
`;

const DISABLE_REGISTRY_SCRIPT = String.raw`
$name = __NAME__
$id = __ID__
$subPath = __SUBPATH__
$hive = __HIVE__
$storeRoot = 'HKCU:\Software\DSH\ComputerOptimizer\DisabledStartup'
# Never use New-Item -Force on an existing registry key: it recreates the key
# and drops every other value in it.
if (-not (Test-Path -LiteralPath $storeRoot)) { New-Item -Path $storeRoot | Out-Null }
$hiveKey = if ($hive -eq 'HKLM') { [Microsoft.Win32.Registry]::LocalMachine } else { [Microsoft.Win32.Registry]::CurrentUser }
$key = $hiveKey.OpenSubKey($subPath, $true)
if (-not $key) { throw '启动项所在的注册表键不存在。' }
try {
  $value = $key.GetValue($name, $null, [Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)
  if ($null -eq $value) { throw '启动项已不存在。' }
  $kind = $key.GetValueKind($name).ToString()
  $record = [ordered]@{
    id = $id
    name = $name
    command = [string]$value
    type = $kind
    hive = $hive
    path = $subPath
    source = __SOURCE__
    label = __LABEL__
    disabledAt = (Get-Date).ToString('o')
  } | ConvertTo-Json -Compress
  New-ItemProperty -LiteralPath $storeRoot -Name $id -Value $record -PropertyType String -Force | Out-Null
  # DeleteValue matches the exact value name; Remove-ItemProperty would expand wildcards.
  $key.DeleteValue($name, $true)
} finally {
  $key.Close()
}
[ordered]@{ changed = $true }
`;

const ENABLE_REGISTRY_SCRIPT = String.raw`
$storeRoot = 'HKCU:\Software\DSH\ComputerOptimizer\DisabledStartup'
$id = __ID__
$entry = Get-ItemProperty -LiteralPath $storeRoot -Name $id -ErrorAction Stop
$record = [string]$entry.$id | ConvertFrom-Json
$psKey = "$($record.hive):\$($record.path)"
if (-not (Test-Path -LiteralPath $psKey)) { New-Item -Path $psKey | Out-Null }
New-ItemProperty -LiteralPath $psKey -Name $record.name -Value $record.command -PropertyType $record.type -Force | Out-Null
Remove-ItemProperty -LiteralPath $storeRoot -Name $id -ErrorAction Stop
[ordered]@{ changed = $true }
`;

async function readIndex() {
  const value = await readJson(STARTUP_INDEX, {});
  return value && typeof value === 'object' ? value : {};
}

async function exists(target) {
  try {
    await fs.lstat(target);
    return true;
  } catch {
    return false;
  }
}

export async function scanStartup() {
  const data = await runPowerShell(SCAN_SCRIPT, { timeout: 45000 });
  const items = (data.items || []).map(item => ({
    id: String(item.id),
    source: String(item.source || ''),
    sourceLabel: String(item.sourceLabel || ''),
    name: String(item.name || ''),
    command: String(item.command || ''),
    kind: item.kind === 'file' ? 'file' : 'registry',
    valueType: String(item.valueType || ''),
    location: String(item.location || ''),
    psKey: String(item.psKey || ''),
    hive: String(item.hive || ''),
    subPath: String(item.subPath || ''),
    requiresAdmin: Boolean(item.requiresAdmin),
    enabled: Boolean(item.enabled),
    filePath: String(item.filePath || ''),
    broken: Boolean(item.broken),
  }));

  const index = await readIndex();
  for (const [id, record] of Object.entries(index)) {
    if (!record || typeof record !== 'object') continue;
    items.push({
      id,
      source: String(record.source || ''),
      sourceLabel: '已在优化大师中禁用',
      name: String(record.name || ''),
      command: String(record.target || ''),
      kind: 'file',
      valueType: '',
      location: path.dirname(String(record.originalPath || '')),
      psKey: '',
      hive: '',
      subPath: '',
      requiresAdmin: Boolean(record.requiresAdmin),
      enabled: false,
      filePath: String(record.storedPath || ''),
      broken: false,
    });
  }

  items.sort((a, b) => {
    if (a.enabled !== b.enabled) return a.enabled ? -1 : 1;
    if (a.source !== b.source) return a.source.localeCompare(b.source);
    return a.name.localeCompare(b.name);
  });

  return {
    admin: Boolean(data.admin),
    items,
    enabled: items.filter(item => item.enabled).length,
    disabled: items.filter(item => !item.enabled).length,
  };
}

async function moveFile(from, to, elevated) {
  if (elevated) {
    const script = `Move-Item -LiteralPath ${psLiteral(from)} -Destination ${psLiteral(to)} -Force -ErrorAction Stop\n[ordered]@{ moved = $true }`;
    await runPowerShell(script, { timeout: 60000, elevated: true });
    return;
  }
  await fs.mkdir(path.dirname(to), { recursive: true });
  try {
    await fs.rename(from, to);
  } catch (error) {
    if (error && error.code === 'EXDEV') {
      await fs.copyFile(from, to);
      await fs.unlink(from);
      return;
    }
    throw error;
  }
}

export async function setStartup(id, enabled) {
  if (typeof id !== 'string' || !id) throw new Error('缺少启动项 ID。');
  const scan = await scanStartup();
  const item = scan.items.find(entry => entry.id === id);
  if (!item) throw new Error('启动项已不存在，请刷新列表。');
  if (item.enabled === Boolean(enabled)) return { changed: false, item };

  const needsUac = item.requiresAdmin && !scan.admin;

  if (item.kind === 'registry') {
    if (enabled) {
      const script = ENABLE_REGISTRY_SCRIPT.replace('__ID__', psLiteral(item.id));
      await runPowerShell(script, { timeout: 60000, elevated: needsUac });
    } else {
      const script = DISABLE_REGISTRY_SCRIPT
        .replace('__NAME__', psLiteral(item.name))
        .replace('__ID__', psLiteral(item.id))
        .replace('__HIVE__', psLiteral(item.hive))
        .replace('__SUBPATH__', psLiteral(item.subPath))
        .replace('__SOURCE__', psLiteral(item.source))
        .replace('__LABEL__', psLiteral(item.name));
      await runPowerShell(script, { timeout: 60000, elevated: needsUac });
    }
    return { changed: true, item: { ...item, enabled: Boolean(enabled) } };
  }

  const index = await readIndex();
  if (enabled) {
    const record = index[item.id];
    if (!record || !record.storedPath) throw new Error('找不到该启动项的原始文件记录。');
    if (!(await exists(record.storedPath))) throw new Error('备份的启动文件已丢失，无法恢复。');
    await moveFile(record.storedPath, record.originalPath, needsUac);
    delete index[item.id];
    await writeJson(STARTUP_INDEX, index);
    return { changed: true, item: { ...item, enabled: true } };
  }

  if (!(await exists(item.filePath))) throw new Error('启动文件已不存在。');
  const storedPath = path.join(DISABLED_STARTUP_DIR, `${item.id}__${path.basename(item.filePath)}`);
  await moveFile(item.filePath, storedPath, needsUac);
  index[item.id] = {
    source: item.source,
    name: item.name,
    originalPath: item.filePath,
    storedPath,
    target: item.command,
    requiresAdmin: item.requiresAdmin,
    disabledAt: new Date().toISOString(),
  };
  await writeJson(STARTUP_INDEX, index);
  return { changed: true, item: { ...item, enabled: false } };
}

export async function startupSummary() {
  const scan = await scanStartup();
  return { enabled: scan.enabled, disabled: scan.disabled, total: scan.items.length };
}
