/**
 * System overview and working-set trimming.
 */
import { runPowerShell } from './win.js';

const OVERVIEW_SCRIPT = String.raw`
$os = Get-CimInstance Win32_OperatingSystem
$cs = Get-CimInstance Win32_ComputerSystem
$cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
$bios = Get-CimInstance Win32_BIOS
$board = Get-CimInstance Win32_BaseBoard
$disks = @(Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' | ForEach-Object {
  [ordered]@{
    name = $_.DeviceID
    label = [string]$_.VolumeName
    fileSystem = [string]$_.FileSystem
    total = [int64]$_.Size
    free = [int64]$_.FreeSpace
  }
})
$gpus = @(Get-CimInstance Win32_VideoController | ForEach-Object { [string]$_.Name })
$scheme = (& powercfg.exe /getactivescheme 2>$null) -join ' '
$schemeId = $null
if ($scheme -match '([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})') { $schemeId = $matches[1].ToLowerInvariant() }
$uptime = 0
if ($os.LastBootUpTime) { $uptime = [math]::Max(0, [int64]((Get-Date) - $os.LastBootUpTime).TotalSeconds) }
$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
$uefi = Test-Path 'HKLM:\SYSTEM\CurrentControlSet\Control\SecureBoot\State'
$secureBoot = $null
try { $secureBoot = (Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\SecureBoot\State' -ErrorAction Stop).UEFISecureBootEnabled } catch {}
[ordered]@{
  hostname = [string]$cs.Name
  user = [string]$cs.UserName
  osCaption = [string]$os.Caption
  osVersion = [string]$os.Version
  osBuild = [string]$os.BuildNumber
  arch = [string]$os.OSArchitecture
  installDate = if ($os.InstallDate) { $os.InstallDate.ToString('o') } else { $null }
  uptimeSeconds = $uptime
  vendor = [string]$cs.Manufacturer
  model = [string]$cs.Model
  cpuName = [string](($cpu.Name -replace '\s+', ' ').Trim())
  cpuCores = [int]$cpu.NumberOfCores
  cpuThreads = [int]$cpu.NumberOfLogicalProcessors
  cpuMaxMhz = [int]$cpu.MaxClockSpeed
  memTotal = [int64]$os.TotalVisibleMemorySize * 1024
  memFree = [int64]$os.FreePhysicalMemory * 1024
  commitUsed = [int64]$os.TotalVirtualMemorySize * 1024 - [int64]$os.FreeVirtualMemory * 1024
  disks = $disks
  gpus = $gpus
  biosVendor = [string]$bios.Manufacturer
  biosVersion = [string]$bios.SMBIOSBIOSVersion
  biosDate = if ($bios.ReleaseDate) { $bios.ReleaseDate.ToString('yyyy-MM-dd') } else { $null }
  boardVendor = [string]$board.Manufacturer
  boardProduct = [string]$board.Product
  powerScheme = $schemeId
  admin = $admin
  uefi = $uefi
  secureBoot = $secureBoot
}
`;

export async function overview() {
  const data = await runPowerShell(OVERVIEW_SCRIPT, { timeout: 45000 });
  const memory = {
    total: Number(data.memTotal) || 0,
    free: Number(data.memFree) || 0,
    used: Math.max(0, (Number(data.memTotal) || 0) - (Number(data.memFree) || 0)),
    percent: data.memTotal ? Math.round(((Number(data.memTotal) - Number(data.memFree)) / Number(data.memTotal)) * 100) : 0,
  };
  const disks = (data.disks || []).map(disk => ({
    ...disk,
    total: Number(disk.total) || 0,
    free: Number(disk.free) || 0,
    used: Math.max(0, (Number(disk.total) || 0) - (Number(disk.free) || 0)),
    percent: disk.total ? Math.round(((Number(disk.total) - Number(disk.free)) / Number(disk.total)) * 100) : 0,
  }));
  return {
    ...data,
    memory,
    disks,
    cpuThreads: Number(data.cpuThreads) || 0,
    cpuCores: Number(data.cpuCores) || 0,
    uptimeSeconds: Number(data.uptimeSeconds) || 0,
    uefi: Boolean(data.uefi),
    secureBoot: data.secureBoot === null || data.secureBoot === undefined ? null : Number(data.secureBoot),
  };
}

const TRIM_SCRIPT = String.raw`
$src = @"
using System;
using System.Runtime.InteropServices;
public static class CoMemTrim {
  [DllImport("psapi.dll", SetLastError=true)] public static extern bool EmptyWorkingSet(IntPtr hProcess);
  [DllImport("kernel32.dll", SetLastError=true)] public static extern IntPtr OpenProcess(uint access, bool inherit, int pid);
  [DllImport("kernel32.dll")] public static extern bool CloseHandle(IntPtr h);
}
"@
if (-not ('CoMemTrim' -as [type])) { Add-Type -TypeDefinition $src }
function Get-Mem() {
  $os = Get-CimInstance Win32_OperatingSystem
  [ordered]@{ total = [int64]$os.TotalVisibleMemorySize * 1024; free = [int64]$os.FreePhysicalMemory * 1024 }
}
$before = Get-Mem
$trimmed = 0
$failed = 0
$procs = Get-Process -ErrorAction SilentlyContinue
foreach ($p in $procs) {
  if ($p.Id -le 4) { continue }
  $h = [CoMemTrim]::OpenProcess(0x0500, $false, $p.Id)
  if ($h -eq [IntPtr]::Zero) { $failed++; continue }
  try {
    if ([CoMemTrim]::EmptyWorkingSet($h)) { $trimmed++ } else { $failed++ }
  } finally {
    [void][CoMemTrim]::CloseHandle($h)
  }
}
[GC]::Collect()
Start-Sleep -Milliseconds 350
$after = Get-Mem
# Top processes by private working set, for display only.
$top = @(Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.WorkingSet64 -gt 0 } |
  Sort-Object WorkingSet64 -Descending | Select-Object -First 8 |
  ForEach-Object { [ordered]@{ name = $_.ProcessName; pid = $_.Id; workingSet = [int64]$_.WorkingSet64 } })
[ordered]@{
  before = $before
  after = $after
  trimmed = $trimmed
  failed = $failed
  processCount = @($procs).Count
  top = $top
}
`;

export async function cleanMemory() {
  const data = await runPowerShell(TRIM_SCRIPT, { timeout: 90000 });
  const before = data.before || { total: 0, free: 0 };
  const after = data.after || { total: 0, free: 0 };
  return {
    before: { total: Number(before.total) || 0, free: Number(before.free) || 0 },
    after: { total: Number(after.total) || 0, free: Number(after.free) || 0 },
    freed: Math.max(0, (Number(after.free) || 0) - (Number(before.free) || 0)),
    trimmed: Number(data.trimmed) || 0,
    failed: Number(data.failed) || 0,
    processCount: Number(data.processCount) || 0,
    top: (data.top || []).map(item => ({
      name: item.name,
      pid: Number(item.pid) || 0,
      workingSet: Number(item.workingSet) || 0,
    })),
  };
}
