/**
 * Process inventory and guarded termination.
 *
 * The list joins Win32_Process (path, start time, thread/handle counts) with the
 * formatted perf counter for CPU percentage, because Get-Process cannot report
 * a per-interval CPU share on its own.
 */
import { execFile } from 'node:child_process';
import { runPowerShell } from './win.js';

const LIST_SCRIPT = String.raw`
$perf = @{}
try {
  Get-CimInstance Win32_PerfFormattedData_PerfProc_Process -ErrorAction Stop | ForEach-Object {
    if ($_.Name -eq '_Total' -or $_.Name -eq 'Idle') { return }
    $perf[[int]$_.IDProcess] = [double]$_.PercentProcessorTime
  }
} catch {}

$win32 = @{}
try {
  Get-CimInstance Win32_Process -ErrorAction Stop | ForEach-Object {
    $win32[[int]$_.ProcessId] = $_
  }
} catch {}

$items = New-Object System.Collections.ArrayList
foreach ($p in Get-Process -ErrorAction SilentlyContinue) {
  $id = [int]$p.Id
  $w = $win32[$id]
  $cpu = 0.0
  if ($perf.ContainsKey($id)) { $cpu = [double]$perf[$id] }
  [void]$items.Add([ordered]@{
    pid = $id
    name = [string]$p.ProcessName
    cpu = [math]::Round($cpu, 1)
    memory = [int64]$p.WorkingSet64
    private = [int64]$p.PrivateMemorySize64
    threads = if ($w) { [int]$w.ThreadCount } else { 0 }
    handles = if ($w) { [int]$w.HandleCount } else { 0 }
    sessionId = if ($w) { [int]$w.SessionId } else { 0 }
    startTime = if ($w -and $w.CreationDate) { $w.CreationDate.ToString('o') } else { $null }
    path = if ($w -and $w.ExecutablePath) { [string]$w.ExecutablePath } else { '' }
  })
}
$totalThreads = 0
$totalHandles = 0
foreach ($item in $items) { $totalThreads += $item.threads; $totalHandles += $item.handles }
[ordered]@{
  processes = @($items)
  total = $items.Count
  threads = $totalThreads
  handles = $totalHandles
  cpuCount = [Environment]::ProcessorCount
}
`;

/** Core OS processes that must never be terminated through this surface. */
const DENY_NAMES = new Set([
  'system', 'idle', 'registry', 'memory compression', 'secure system',
  'smss', 'csrss', 'wininit', 'winlogon', 'services', 'lsass', 'lsaiso',
  'svchost', 'fontdrvhost', 'dwm', 'sihost', 'ctfmon', 'spoolsv',
  'deepseek harness', 'msmpeng', 'nissrv', 'securityhealthservice',
]);

export async function listProcesses() {
  const data = await runPowerShell(LIST_SCRIPT, { timeout: 60000 });
  const ownPids = new Set([process.pid, process.ppid].filter(pid => Number.isInteger(pid) && pid > 0));
  const items = (data.processes || []).map(item => {
    const name = String(item.name || '');
    const lower = name.toLowerCase();
    const protectedByName = DENY_NAMES.has(lower);
    const protectedPid = [0, 4].includes(item.pid) || ownPids.has(item.pid);
    return {
      pid: Number(item.pid) || 0,
      name,
      cpu: Number(item.cpu) || 0,
      memory: Number(item.memory) || 0,
      private: Number(item.private) || 0,
      threads: Number(item.threads) || 0,
      handles: Number(item.handles) || 0,
      sessionId: Number(item.sessionId) || 0,
      startTime: item.startTime || '',
      path: String(item.path || '').slice(0, 240),
      system: item.sessionId === 0 || protectedByName || protectedPid,
      protected: protectedByName || protectedPid,
    };
  });

  items.sort((a, b) => b.memory - a.memory);
  return {
    total: Number(data.total) || items.length,
    threads: Number(data.threads) || 0,
    handles: Number(data.handles) || 0,
    cpuCount: Number(data.cpuCount) || 0,
    items,
  };
}

function run(file, args) {
  return new Promise((resolve, reject) => {
    execFile(file, args, { timeout: 30000, windowsHide: true, encoding: 'utf8' }, (error, stdout, stderr) => {
      if (error) {
        error.stdout = stdout;
        error.stderr = stderr;
        reject(error);
        return;
      }
      resolve({ stdout, stderr });
    });
  });
}

export async function endProcess(pid) {
  if (!Number.isInteger(pid) || pid <= 0) throw new Error('进程 ID 无效。');
  if ([0, 4, process.pid, process.ppid].includes(pid)) {
    throw new Error('不能结束该进程：它是系统关键进程或当前应用自身。');
  }

  let name = '';
  try {
    const info = await runPowerShell(
      `$p = Get-Process -Id ${pid} -ErrorAction Stop; [ordered]@{ name = [string]$p.ProcessName }`,
      { timeout: 20000 },
    );
    name = String(info.name || '');
  } catch {
    throw new Error('进程已不存在，或无法读取进程信息。');
  }

  const lower = name.toLowerCase();
  if (DENY_NAMES.has(lower)) {
    throw new Error(`不能结束系统进程 ${name}，它由 Windows 管理。`);
  }

  try {
    await run('taskkill.exe', ['/PID', String(pid), '/F']);
  } catch (error) {
    const text = `${error.stderr || ''} ${error.stdout || ''}`.trim();
    if (/Access is denied|拒绝访问|denied/i.test(text)) {
      throw new Error(`结束 ${name} 失败：需要管理员权限（该进程以更高权限运行）。`);
    }
    if (/not found|找不到|no running instance/i.test(text)) {
      throw new Error('进程已不存在。');
    }
    throw new Error(`结束 ${name} 失败${text ? `：${text.split(/\r?\n/)[0]}` : '。'}`);
  }

  return { killed: true, pid, name };
}
