/**
 * Curated registry review.
 *
 * Only four well-understood categories are touched. Every deletion is preceded
 * by a `.reg` export of the affected key, and deletion is refused when the
 * entry no longer matches what was scanned.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { BACKUP_DIR, ensureDataDirs, psLiteral, runPowerShell, writeJson, sha1, timestamp } from './win.js';

const SCAN_SCRIPT = String.raw`
$entries = New-Object System.Collections.ArrayList
$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
function Add-Entry($category, $hive, $regKey, $psKey, $valueName, $value, $label, $reason) {
  [void]$entries.Add([ordered]@{
    category = $category; hive = $hive; regKey = $regKey; psKey = $psKey
    valueName = $valueName; value = $value; label = $label; reason = $reason
  })
}
function Test-PathSafe($p) {
  if ([string]::IsNullOrWhiteSpace($p)) { return $false }
  try { return (Test-Path -LiteralPath $p) } catch { return $false }
}
function Get-ExeFromCommand($cmd) {
  if ([string]::IsNullOrWhiteSpace($cmd)) { return '' }
  $s = $cmd.Trim()
  if ($s.StartsWith('"')) {
    $end = $s.IndexOf('"', 1)
    if ($end -gt 1) { return $s.Substring(1, $end - 1) }
  }
  if ($s -match '^(?<p>[A-Za-z]:\\[^"]*?\.(exe|com|bat|cmd))(\s|$)') { return $matches['p'] }
  return ''
}

# --- 1. Uninstall entries whose uninstaller / install directory vanished -----
$uninstallRoots = @(
  @{ hive = 'HKLM'; reg = 'HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall'; ps = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall' },
  @{ hive = 'HKLM'; reg = 'HKLM\SOFTWARE\Wow6432Node\Microsoft\Windows\CurrentVersion\Uninstall'; ps = 'HKLM:\SOFTWARE\Wow6432Node\Microsoft\Windows\CurrentVersion\Uninstall' },
  @{ hive = 'HKCU'; reg = 'HKCU\Software\Microsoft\Windows\CurrentVersion\Uninstall'; ps = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall' }
)
foreach ($root in $uninstallRoots) {
  if (-not (Test-Path -LiteralPath $root.ps)) { continue }
  foreach ($child in Get-ChildItem -LiteralPath $root.ps -ErrorAction SilentlyContinue) {
    $p = $null
    try { $p = Get-ItemProperty -LiteralPath $child.PSPath -ErrorAction Stop } catch { continue }
    $name = [string]$p.DisplayName
    if ([string]::IsNullOrWhiteSpace($name)) { $name = [string]$p.DisplayName_Localized }
    # A missing name is not junk: some real products keep their label elsewhere.
    if ([string]::IsNullOrWhiteSpace($name)) { continue }
    if ($p.SystemComponent -eq 1) { continue }
    if ($p.NoRemove -eq 1) { continue }
    if (-not [string]::IsNullOrWhiteSpace($p.ParentKeyName)) { continue }
    $uninst = [string]$p.UninstallString
    if ([string]::IsNullOrWhiteSpace($uninst)) { $uninst = [string]$p.QuietUninstallString }
    if ([string]::IsNullOrWhiteSpace($uninst)) { continue }
    $install = [string]$p.InstallLocation
    $exe = Get-ExeFromCommand $uninst
    $systemish = ($uninst -match '^(msiexec|MsiExec)' -or $uninst -match 'rundll32' -or $uninst -match '(?i)^[A-Za-z]:\\Windows\\')
    if ($exe -and -not $systemish -and -not (Test-PathSafe $exe)) {
      if (-not (Test-PathSafe $install)) {
        Add-Entry 'uninstall' $root.hive "$($root.reg)\$($child.PSChildName)" $child.PSPath '' $uninst $name "卸载程序已不存在：$exe"
      }
    } elseif ($exe -and $install -and -not (Test-PathSafe $install) -and -not $systemish) {
      Add-Entry 'uninstall' $root.hive "$($root.reg)\$($child.PSChildName)" $child.PSPath '' $install $name "安装目录已不存在：$install"
    }
  }
}

# --- 2. MuiCache names that point to deleted executables --------------------
$muiRoots = @(
  @{ ps = 'HKCU:\Software\Classes\Local Settings\Software\Microsoft\Windows\Shell\MuiCache'; reg = 'HKCU\Software\Classes\Local Settings\Software\Microsoft\Windows\Shell\MuiCache' },
  @{ ps = 'HKCU:\Software\Classes\Wow6432Node\Local Settings\Software\Microsoft\Windows\Shell\MuiCache'; reg = 'HKCU\Software\Classes\Wow6432Node\Local Settings\Software\Microsoft\Windows\Shell\MuiCache' }
)
foreach ($mui in $muiRoots) {
  if (-not (Test-Path -LiteralPath $mui.ps)) { continue }
  $item = Get-Item -LiteralPath $mui.ps
  foreach ($valueName in $item.GetValueNames()) {
    if ($valueName -notmatch '\.(FriendlyAppName|ApplicationCompany)$') { continue }
    $target = $valueName -replace '\.(FriendlyAppName|ApplicationCompany)$', ''
    if ($target -notmatch '^[A-Za-z]:\\') { continue }
    if (-not (Test-PathSafe $target)) {
      Add-Entry 'mui-cache' 'HKCU' $mui.reg $mui.ps $valueName ([string]$item.GetValue($valueName)) ([System.IO.Path]::GetFileName($target)) "程序已不存在：$target"
    }
  }
}

# --- 3. App Paths whose default executable is gone --------------------------
$appPathRoots = @(
  @{ hive = 'HKLM'; reg = 'HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths'; ps = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths' },
  @{ hive = 'HKLM'; reg = 'HKLM\SOFTWARE\Wow6432Node\Microsoft\Windows\CurrentVersion\App Paths'; ps = 'HKLM:\SOFTWARE\Wow6432Node\Microsoft\Windows\CurrentVersion\App Paths' },
  @{ hive = 'HKCU'; reg = 'HKCU\Software\Microsoft\Windows\CurrentVersion\App Paths'; ps = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\App Paths' }
)
foreach ($root in $appPathRoots) {
  if (-not (Test-Path -LiteralPath $root.ps)) { continue }
  foreach ($child in Get-ChildItem -LiteralPath $root.ps -ErrorAction SilentlyContinue) {
    $p = $null
    try { $p = Get-ItemProperty -LiteralPath $child.PSPath -ErrorAction Stop } catch { continue }
    $def = [string]$p.'(default)'
    if ([string]::IsNullOrWhiteSpace($def)) { continue }
    $exe = $def.Trim().Trim('"')
    if ($exe -and -not (Test-PathSafe $exe)) {
      Add-Entry 'app-paths' $root.hive "$($root.reg)\$($child.PSChildName)" $child.PSPath '' $def $child.PSChildName "注册的程序路径不存在：$exe"
    }
  }
}

# --- 4. Shared DLL counters pointing to deleted files -----------------------
$sharedRoots = @(
  @{ reg = 'HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\SharedDLLs'; ps = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\SharedDLLs' },
  @{ reg = 'HKLM\SOFTWARE\Wow6432Node\Microsoft\Windows\CurrentVersion\SharedDLLs'; ps = 'HKLM:\SOFTWARE\Wow6432Node\Microsoft\Windows\CurrentVersion\SharedDLLs' }
)
foreach ($root in $sharedRoots) {
  if (-not (Test-Path -LiteralPath $root.ps)) { continue }
  $item = Get-Item -LiteralPath $root.ps
  foreach ($valueName in $item.GetValueNames()) {
    if ($valueName -notmatch '^[A-Za-z]:\\') { continue }
    if (-not (Test-PathSafe $valueName)) {
      Add-Entry 'shared-dlls' 'HKLM' $root.reg $root.ps $valueName ([string]$item.GetValue($valueName)) ([System.IO.Path]::GetFileName($valueName)) '共享组件计数指向的文件已不存在'
    }
  }
}

[ordered]@{ admin = $admin; entries = @($entries) }
`;

const DELETE_SCRIPT = String.raw`
$plan = Get-Content -LiteralPath __PLAN__ -Raw -Encoding UTF8 | ConvertFrom-Json
$backupDir = __BACKUP__
New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
$deleted = 0
$failed = 0
$backups = New-Object System.Collections.ArrayList
$errors = New-Object System.Collections.ArrayList
$exported = @{}
foreach ($op in @($plan.ops)) {
  $regKey = [string]$op.regKey
  if ($regKey -and -not $exported.ContainsKey($regKey)) {
    $fileName = ('{0:d2}.reg' -f ($exported.Count + 1))
    $file = Join-Path $backupDir $fileName
    try { & reg.exe export $regKey $file /y | Out-Null } catch {}
    if (Test-Path -LiteralPath $file) { [void]$backups.Add($file) }
    $exported[$regKey] = $file
  }
  try {
    if ($op.kind -eq 'key') {
      Remove-Item -LiteralPath $op.psKey -Recurse -Force -ErrorAction Stop
    } else {
      Remove-ItemProperty -LiteralPath $op.psKey -Name $op.name -ErrorAction Stop
    }
    $deleted++
  } catch {
    $failed++
    if ($errors.Count -lt 8) { [void]$errors.Add($_.Exception.Message) }
  }
}
[ordered]@{ deleted = $deleted; failed = $failed; backups = @($backups); errors = @($errors) }
`;

const CATEGORY_META = {
  uninstall: {
    name: '无效卸载项',
    description: '指向已不存在的程序，删除后仅从“应用和功能”列表中移除条目。',
    risky: false,
  },
  'mui-cache': {
    name: '失效的应用名称缓存',
    description: '资源管理器为已删除程序保留的显示名称，可安全删除。',
    risky: false,
  },
  'app-paths': {
    name: '失效的程序注册路径',
    description: '“运行”对话框可直接打开的程序路径注册。',
    risky: true,
  },
  'shared-dlls': {
    name: '失效的共享组件计数',
    description: '安装程序留下的 DLL 引用计数，指向的文件已不存在。',
    risky: false,
  },
};

export async function scanRegistry() {
  const data = await runPowerShell(SCAN_SCRIPT, { timeout: 90000 });
  const entries = (data.entries || []).map(entry => ({
    id: sha1('reg', entry.category, entry.regKey, entry.valueName || ''),
    category: entry.category,
    hive: entry.hive,
    regKey: entry.regKey,
    psKey: entry.psKey,
    valueName: entry.valueName || '',
    value: entry.value || '',
    label: entry.label || '(未命名)',
    reason: entry.reason || '',
    kind: entry.valueName ? 'value' : 'key',
    requiresAdmin: entry.hive === 'HKLM',
  }));
  const counts = {};
  for (const key of Object.keys(CATEGORY_META)) counts[key] = 0;
  for (const entry of entries) counts[entry.category] = (counts[entry.category] || 0) + 1;
  return {
    admin: Boolean(data.admin),
    entries,
    counts,
    categories: Object.entries(CATEGORY_META).map(([id, meta]) => ({ id, ...meta, count: counts[id] || 0 })),
    requiresAdmin: entries.some(entry => entry.requiresAdmin),
  };
}

export async function cleanRegistry(ids) {
  const wanted = Array.isArray(ids) ? [...new Set(ids)] : [];
  if (!wanted.length) throw new Error('没有选择要清理的注册表项。');
  const scan = await scanRegistry();
  const chosen = scan.entries.filter(entry => wanted.includes(entry.id));
  if (!chosen.length) throw new Error('选中的注册表项已不存在，请重新扫描。');
  if (chosen.length !== wanted.length) {
    throw new Error('部分注册表项已变化，请重新扫描后再清理。');
  }

  await ensureDataDirs();
  const stamp = timestamp();
  const backupDir = path.join(BACKUP_DIR, `registry-${stamp}`);
  await fs.mkdir(backupDir, { recursive: true });
  const planPath = path.join(backupDir, 'plan.json');

  const ops = chosen.map(entry => ({
    kind: entry.kind,
    regKey: entry.regKey,
    psKey: entry.psKey,
    name: entry.valueName,
  }));
  await writeJson(planPath, { ops });
  await writeJson(path.join(backupDir, 'entries.json'), chosen.map(entry => ({
    id: entry.id,
    category: entry.category,
    hive: entry.hive,
    regKey: entry.regKey,
    valueName: entry.valueName,
    label: entry.label,
    reason: entry.reason,
  })));

  const script = DELETE_SCRIPT
    .replace('__PLAN__', psLiteral(planPath))
    .replace('__BACKUP__', psLiteral(backupDir));
  const needsAdmin = chosen.some(entry => entry.requiresAdmin) && !scan.admin;
  const result = await runPowerShell(script, { timeout: 180000, elevated: needsAdmin });
  return {
    deleted: Number(result.deleted) || 0,
    failed: Number(result.failed) || 0,
    backupDir,
    backups: result.backups || [],
    errors: (result.errors || []).filter(Boolean),
    elevated: needsAdmin,
  };
}
