/**
 * Small, self-contained benchmarks.
 *
 * CPU and memory run through Add-Type'd C# so the JIT does the work (a PowerShell
 * loop would measure the interpreter). Disk uses a temporary file under %TEMP%
 * and always removes it. Numbers are relative references, not lab results.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { DATA_DIR, readJson, runPowerShell, writeJson } from './win.js';

const HISTORY_FILE = path.join(DATA_DIR, 'bench-history.json');
const HISTORY_LIMIT = 10;

const CPU_MEMORY_SCRIPT = String.raw`
$src = @"
using System;
using System.Diagnostics;
using System.Threading.Tasks;
public static class CoBench {
  public static long Single(int n) {
    long acc = 1;
    for (int i = 1; i <= n; i++) {
      acc = (acc * 1103515245 + 12345) & 0x7fffffff;
      if ((acc & 1023) == 0) { acc ^= i; }
    }
    return acc;
  }
  public static long Multi(int n) {
    long total = 0;
    Parallel.For(0, Environment.ProcessorCount, t => {
      long acc = t + 1;
      for (int i = 0; i < n; i++) { acc = (acc * 1103515245 + 12345) & 0x7fffffff; }
      System.Threading.Interlocked.Add(ref total, acc);
    });
    return total;
  }
  public static double MemoryCopy(int mb, int rounds) {
    byte[] src = new byte[mb * 1024 * 1024];
    byte[] dst = new byte[src.Length];
    Stopwatch sw = Stopwatch.StartNew();
    for (int r = 0; r < rounds; r++) { Buffer.BlockCopy(src, 0, dst, 0, src.Length); }
    sw.Stop();
    return ((double)mb * rounds / 1024.0) / sw.Elapsed.TotalSeconds;
  }
}
"@
Add-Type -TypeDefinition $src -Language CSharp
$threads = [Environment]::ProcessorCount

# Warm-up so the measured run is JIT-compiled.
[void][CoBench]::Single(3000000)
[void][CoBench]::Multi(800000)

$n = 80000000
$sw = [Diagnostics.Stopwatch]::StartNew()
[void][CoBench]::Single($n)
$sw.Stop()
$singleMs = [int]$sw.ElapsedMilliseconds
$singleOps = [int64]($n / $sw.Elapsed.TotalSeconds)

$m = 12000000
$sw2 = [Diagnostics.Stopwatch]::StartNew()
[void][CoBench]::Multi($m)
$sw2.Stop()
$multiMs = [int]$sw2.ElapsedMilliseconds
$multiOps = [int64](($m * $threads) / $sw2.Elapsed.TotalSeconds)

$memGb = [math]::Round([CoBench]::MemoryCopy(128, 8), 1)

[ordered]@{
  singleOps = $singleOps
  singleMs = $singleMs
  multiOps = $multiOps
  multiMs = $multiMs
  memoryGBs = $memGb
  threads = $threads
}
`;

const DISK_SCRIPT = String.raw`
$path = Join-Path ([IO.Path]::GetTempPath()) ('co-bench-' + [guid]::NewGuid().ToString('N') + '.bin')
$sizeMb = 256
$buffer = New-Object byte[] 1048576
for ($i = 0; $i -lt $buffer.Length; $i++) { $buffer[$i] = [byte]($i % 251) }
$writeMs = 0
$readMs = 0
$writeMb = 0
$readMb = 0
try {
  $fs = [IO.File]::Open($path, [IO.FileMode]::Create, [IO.FileAccess]::Write, [IO.FileShare]::None)
  $sw = [Diagnostics.Stopwatch]::StartNew()
  for ($i = 0; $i -lt $sizeMb; $i++) { $fs.Write($buffer, 0, $buffer.Length) }
  $fs.Flush($true)
  $sw.Stop()
  $writeMs = [int]$sw.ElapsedMilliseconds
  $writeMb = [math]::Round($sizeMb / $sw.Elapsed.TotalSeconds, 0)
  $fs.Close()

  $fs = [IO.File]::Open($path, [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]::Read)
  $readBuffer = New-Object byte[] 1048576
  $sw2 = [Diagnostics.Stopwatch]::StartNew()
  $total = [int64]0
  while (($read = $fs.Read($readBuffer, 0, $readBuffer.Length)) -gt 0) { $total += $read }
  $sw2.Stop()
  $readMs = [int]$sw2.ElapsedMilliseconds
  $readMb = [math]::Round($total / 1048576 / $sw2.Elapsed.TotalSeconds, 0)
  $fs.Close()
} finally {
  Remove-Item -LiteralPath $path -Force -ErrorAction SilentlyContinue
}
[ordered]@{ writeMBs = $writeMb; readMBs = $readMb; writeMs = $writeMs; readMs = $readMs; sizeMB = $sizeMb }
`;

function clampScore(value) {
  return Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
}

async function record(key, value) {
  const history = await readJson(HISTORY_FILE, {});
  const list = Array.isArray(history[key]) ? history[key] : [];
  const previous = list.length ? list[list.length - 1] : null;
  history[key] = [...list, value].slice(-HISTORY_LIMIT);
  await writeJson(HISTORY_FILE, history);
  return previous;
}

export async function runCpuBench() {
  const data = await runPowerShell(CPU_MEMORY_SCRIPT, { timeout: 180000 });
  const singleOps = Number(data.singleOps) || 0;
  const multiOps = Number(data.multiOps) || 0;
  const threads = Number(data.threads) || 1;
  const memoryGBs = Number(data.memoryGBs) || 0;
  const result = {
    at: new Date().toISOString(),
    singleOps,
    singleMs: Number(data.singleMs) || 0,
    multiOps,
    multiMs: Number(data.multiMs) || 0,
    memoryGBs,
    threads,
    singleScore: clampScore(singleOps / 11000000),
    multiScore: clampScore(multiOps / 115000000),
    memoryScore: clampScore(memoryGBs / 0.13),
  };
  const previous = await record('cpu', result);
  return { ...result, previous };
}

export async function runDiskBench() {
  const data = await runPowerShell(DISK_SCRIPT, { timeout: 300000 });
  const writeMBs = Number(data.writeMBs) || 0;
  const readMBs = Number(data.readMBs) || 0;
  const result = {
    at: new Date().toISOString(),
    writeMBs,
    readMBs,
    writeMs: Number(data.writeMs) || 0,
    readMs: Number(data.readMs) || 0,
    sizeMB: Number(data.sizeMB) || 0,
    writeScore: clampScore(writeMBs / 10.5),
    readScore: clampScore(readMBs / 100),
  };
  const previous = await record('disk', result);
  return { ...result, previous };
}

export async function runMemoryBench() {
  const data = await runPowerShell(CPU_MEMORY_SCRIPT, { timeout: 180000 });
  const memoryGBs = Number(data.memoryGBs) || 0;
  const result = {
    at: new Date().toISOString(),
    memoryGBs,
    threads: Number(data.threads) || 1,
    memoryScore: clampScore(memoryGBs / 0.13),
  };
  const previous = await record('memory', result);
  return { ...result, previous };
}

export async function benchHistory() {
  const history = await readJson(HISTORY_FILE, {});
  const pick = key => (Array.isArray(history[key]) ? history[key].slice(-1)[0] || null : null);
  return { cpu: pick('cpu'), disk: pick('disk'), memory: pick('memory') };
}

export async function resetBenchHistory() {
  await fs.rm(HISTORY_FILE, { force: true }).catch(() => {});
  return { reset: true };
}
