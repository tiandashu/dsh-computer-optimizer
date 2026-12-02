/**
 * One-shot health check.
 *
 * Reuses the scanners the individual tabs already own (so the numbers match what
 * those tabs show) and adds a few read-only firmware/security probes. Nothing
 * here changes the system; each finding carries the tab that can act on it.
 */
import { overview } from './system.js';
import { scanCache } from './cache.js';
import { scanRegistry } from './registry.js';
import { scanStartup } from './startup.js';
import { probeTweaks } from './tweaks.js';
import { runPowerShell } from './win.js';

const PROBE_SCRIPT = String.raw`
$pending = $false
foreach ($p in @(
  'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\RebootPending',
  'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\Auto Update\RebootRequired'
)) {
  if (Test-Path -LiteralPath $p) { $pending = $true }
}
try {
  $ops = (Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager' -Name PendingFileRenameOperations -ErrorAction Stop).PendingFileRenameOperations
  if ($ops) { $pending = $true }
} catch {}

$disks = @()
try {
  $disks = @(Get-PhysicalDisk -ErrorAction Stop | ForEach-Object {
    [ordered]@{ model = [string]$_.FriendlyName; health = [string]$_.HealthStatus; operational = [string]$_.OperationalStatus }
  })
} catch {}

$deviceErrors = @()
try {
  $deviceErrors = @(Get-PnpDevice -Status Error -ErrorAction Stop | Select-Object -First 10 | ForEach-Object {
    [ordered]@{ name = [string]$_.FriendlyName; class = [string]$_.Class }
  })
} catch {}

$antivirus = $null
try {
  $mp = Get-MpComputerStatus -ErrorAction Stop
  $avName = $null
  try {
    $avName = (Get-CimInstance -Namespace 'root/SecurityCenter2' -ClassName AntiVirusProduct -ErrorAction Stop |
      Select-Object -First 1).displayName
  } catch {}
  $antivirus = [ordered]@{ name = [string]$avName; enabled = [bool]$mp.RealTimeProtectionEnabled; source = 'defender' }
} catch {
  try {
    $product = Get-CimInstance -Namespace 'root/SecurityCenter2' -ClassName AntiVirusProduct -ErrorAction Stop | Select-Object -First 1
    $antivirus = [ordered]@{ name = [string]$product.displayName; enabled = $null; source = 'security-center' }
  } catch {}
}

$firewall = @()
try {
  $firewall = @(Get-NetFirewallProfile -ErrorAction Stop | ForEach-Object {
    [ordered]@{ name = [string]$_.Name; enabled = [bool]$_.Enabled }
  })
} catch {}

$lastHotfix = $null
try {
  $hf = Get-CimInstance Win32_QuickFixEngineering -ErrorAction Stop |
    Where-Object { $_.InstalledOn } | Sort-Object InstalledOn -Descending | Select-Object -First 1
  if ($hf) { $lastHotfix = $hf.InstalledOn.ToString('yyyy-MM-dd') }
} catch {}

[ordered]@{
  rebootPending = $pending
  disks = @($disks)
  deviceErrors = @($deviceErrors)
  antivirus = $antivirus
  firewall = @($firewall)
  lastHotfix = $lastHotfix
}
`;

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function statusOf(score) {
  if (score >= 85) return 'ok';
  if (score >= 60) return 'warn';
  return 'bad';
}

export async function runHealthCheck() {
  const startedAt = Date.now();
  const [system, cache, registry, startup, tweaks, probe] = await Promise.allSettled([
    overview(), scanCache(), scanRegistry(), scanStartup(), probeTweaks(), runPowerShell(PROBE_SCRIPT, { timeout: 60000 }),
  ]);

  const degraded = [];
  const take = (name, settled) => {
    if (settled.status === 'fulfilled') return settled.value;
    degraded.push(name);
    return null;
  };

  const sys = take('system', system);
  const cacheData = take('junk', cache);
  const regData = take('registry', registry);
  const startData = take('startup', startup);
  const tweakData = take('tweaks', tweaks);
  const extra = take('probe', probe) || {};

  const memory = sys?.memory || { percent: 0, used: 0, total: 0, free: 0 };
  const systemDisk = (sys?.disks || []).find(disk => String(disk.name || '').toUpperCase().startsWith('C:')) || (sys?.disks || [])[0] || null;
  const freePercent = systemDisk && systemDisk.total ? (systemDisk.free / systemDisk.total) * 100 : 100;
  const uptimeDays = Math.floor((Number(sys?.uptimeSeconds) || 0) / 86400);
  const junkBytes = Number(cacheData?.total) || 0;
  const startupEnabled = Number(startData?.enabled) || 0;
  const brokenStartup = (startData?.items || []).filter(item => item.broken).length;
  const invalidRegistry = (regData?.entries || []).filter(entry => entry.category !== 'mui-cache').length;
  const muiCount = (regData?.entries || []).filter(entry => entry.category === 'mui-cache').length;
  const firewallOff = (extra.firewall || []).filter(profile => !profile.enabled);
  const avName = String(extra.antivirus?.name || '');
  const avThirdParty = Boolean(avName) && !/defender|windows security|microsoft/i.test(avName);
  // Defender's flag only describes Defender; a registered third-party AV keeps
  // the category neutral instead of claiming a state we did not measure.
  const avDisabled = extra.antivirus?.enabled === false && !avThirdParty;
  const diskBad = (extra.disks || []).filter(disk => disk.health && disk.health !== 'Healthy');
  const deviceErrors = extra.deviceErrors || [];
  const lastHotfix = extra.lastHotfix || null;
  const hotfixAgeDays = lastHotfix ? Math.floor((Date.now() - new Date(`${lastHotfix}T00:00:00Z`).getTime()) / 86400000) : null;

  const categories = [];
  const findings = [];
  const pushFinding = (finding) => {
    findings.push(finding);
  };

  // ---- storage -------------------------------------------------------------
  {
    let score = 100;
    if (freePercent < 5) score -= 65;
    else if (freePercent < 10) score -= 45;
    else if (freePercent < 15) score -= 28;
    else if (freePercent < 25) score -= 12;
    if (systemDisk && systemDisk.total) {
      const freeGb = systemDisk.free / 1073741824;
      if (freeGb < 8) score -= 15;
    }
    score = clamp(score);
    if (score < 85 && systemDisk) {
      pushFinding({
        id: 'disk-low',
        category: 'storage',
        severity: score < 60 ? 'critical' : 'warn',
        title: `系统盘剩余空间偏低（${Math.round(freePercent)}%）`,
        detail: `C: 剩余 ${(systemDisk.free / 1073741824).toFixed(1)} GB，共 ${(systemDisk.total / 1073741824).toFixed(0)} GB。空间不足会影响更新与临时文件写入。`,
        tab: 'cache',
        action: '去清理',
      });
    }
    categories.push({
      id: 'storage',
      weight: 20,
      score,
      status: statusOf(score),
      summary: systemDisk ? `C: 剩余 ${Math.round(freePercent)}%（${(systemDisk.free / 1073741824).toFixed(1)} GB）` : '未读取到磁盘信息',
    });
  }

  // ---- memory --------------------------------------------------------------
  {
    let score = 100;
    const percent = Number(memory.percent) || 0;
    if (percent >= 92) score -= 65;
    else if (percent >= 85) score -= 40;
    else if (percent >= 75) score -= 15;
    score = clamp(score);
    if (score < 85) {
      pushFinding({
        id: 'memory-pressure',
        category: 'memory',
        severity: score < 60 ? 'critical' : 'warn',
        title: `内存占用偏高（${percent}%）`,
        detail: `${(memory.used / 1073741824).toFixed(1)} GB / ${(memory.total / 1073741824).toFixed(1)} GB。可在进程页查看占用最高的程序。`,
        tab: 'process',
        action: '查看进程',
      });
    }
    categories.push({
      id: 'memory',
      weight: 15,
      score,
      status: statusOf(score),
      summary: `已用 ${percent}%，可用 ${(memory.free / 1073741824).toFixed(1)} GB`,
    });
  }

  // ---- startup -------------------------------------------------------------
  {
    let score = 100;
    if (startupEnabled > 20) score -= 55;
    else if (startupEnabled > 12) score -= 32;
    else if (startupEnabled > 6) score -= 12;
    if (brokenStartup) score -= Math.min(20, brokenStartup * 6);
    score = clamp(score);
    if (startupEnabled > 6) {
      pushFinding({
        id: 'startup-many',
        category: 'startup',
        severity: startupEnabled > 20 ? 'critical' : startupEnabled > 12 ? 'warn' : 'info',
        title: `开机自启项较多（${startupEnabled} 项）`,
        detail: '自启程序会延长登录时间并常驻内存，可以按需禁用，禁用后可随时恢复。',
        tab: 'startup',
        action: '去管理',
      });
    }
    if (brokenStartup) {
      pushFinding({
        id: 'startup-broken',
        category: 'startup',
        severity: 'warn',
        title: `${brokenStartup} 个自启项指向不存在的目标`,
        detail: '这些项不会生效，只会拖慢登录过程，可以安全禁用。',
        tab: 'startup',
        action: '去处理',
      });
    }
    categories.push({
      id: 'startup',
      weight: 15,
      score,
      status: statusOf(score),
      summary: `${startupEnabled} 项自启${brokenStartup ? `，${brokenStartup} 项失效` : ''}`,
    });
  }

  // ---- junk ----------------------------------------------------------------
  {
    let score = 100;
    const gb = junkBytes / 1073741824;
    if (gb >= 30) score -= 65;
    else if (gb >= 15) score -= 45;
    else if (gb >= 8) score -= 28;
    else if (gb >= 3) score -= 12;
    score = clamp(score);
    if (gb >= 3) {
      pushFinding({
        id: 'junk-large',
        category: 'junk',
        severity: gb >= 15 ? 'critical' : gb >= 8 ? 'warn' : 'info',
        title: `可清理缓存约 ${gb >= 10 ? gb.toFixed(0) : gb.toFixed(1)} GB`,
        detail: '包含临时文件、更新缓存、浏览器缓存与回收站等固定位置，清理前可逐项确认。',
        tab: 'cache',
        action: '去清理',
      });
    }
    categories.push({
      id: 'junk',
      weight: 15,
      score,
      status: statusOf(score),
      summary: `${gb >= 10 ? gb.toFixed(0) : gb.toFixed(1)} GB 可清理缓存`,
    });
  }

  // ---- registry ------------------------------------------------------------
  {
    let score = 100;
    if (invalidRegistry > 10) score -= 45;
    else if (invalidRegistry > 3) score -= 20;
    if (muiCount > 300) score -= 5;
    score = clamp(score);
    if (invalidRegistry > 0) {
      pushFinding({
        id: 'registry-invalid',
        category: 'registry',
        severity: invalidRegistry > 10 ? 'warn' : 'info',
        title: `${invalidRegistry} 个失效注册表项`,
        detail: '只包含失效卸载项、程序路径与共享组件计数；删除前会导出 .reg 备份。',
        tab: 'registry',
        action: '去查看',
      });
    }
    categories.push({
      id: 'registry',
      weight: 10,
      score,
      status: statusOf(score),
      summary: `${invalidRegistry} 个失效项${muiCount ? `，${muiCount} 条名称缓存` : ''}`,
    });
  }

  // ---- system / update -----------------------------------------------------
  {
    let score = 100;
    if (uptimeDays >= 30) score -= 30;
    else if (uptimeDays >= 7) score -= 15;
    if (extra.rebootPending) score -= 10;
    if (!lastHotfix) score -= 15;
    else if (hotfixAgeDays > 180) score -= 18;
    else if (hotfixAgeDays > 90) score -= 8;
    score = clamp(score);
    if (uptimeDays >= 7) {
      pushFinding({
        id: 'uptime-long',
        category: 'system',
        severity: uptimeDays >= 30 ? 'warn' : 'info',
        title: `已连续运行 ${uptimeDays} 天`,
        detail: '长时间不重启会累积句柄与内存碎片，重启一次通常能恢复一部分性能。',
        tab: null,
        action: null,
      });
    }
    if (extra.rebootPending) {
      pushFinding({
        id: 'reboot-pending',
        category: 'system',
        severity: 'warn',
        title: '有更新等待重启完成',
        detail: '系统已排队重启任务，完成重启后更新才会生效。',
        tab: null,
        action: null,
      });
    }
    if (lastHotfix && hotfixAgeDays > 180) {
      pushFinding({
        id: 'hotfix-old',
        category: 'system',
        severity: 'info',
        title: `最近一次系统补丁在 ${lastHotfix}`,
        detail: '建议在 Windows 更新中检查是否有累积更新。',
        tab: null,
        action: null,
      });
    }
    categories.push({
      id: 'system',
      weight: 10,
      score,
      status: statusOf(score),
      summary: `${uptimeDays} 天未重启${lastHotfix ? ` · 补丁 ${lastHotfix}` : ''}`,
    });
  }

  // ---- security ------------------------------------------------------------
  {
    let score = 100;
    if (firewallOff.length) score -= 45;
    if (avDisabled) score -= 40;
    if (sys && sys.uefi === false) score -= 5;
    if (sys && Number(sys.secureBoot) === 0) score -= 15;
    score = clamp(score);
    if (firewallOff.length) {
      pushFinding({
        id: 'firewall-off',
        category: 'security',
        severity: 'critical',
        title: `防火墙已关闭（${firewallOff.map(item => item.name).join(' / ')}）`,
        detail: '关闭防火墙会让本机服务直接暴露在局域网中，建议在 Windows 安全中心重新开启。',
        tab: null,
        action: null,
      });
    }
    if (avDisabled) {
      pushFinding({
        id: 'av-off',
        category: 'security',
        severity: 'warn',
        title: '防病毒实时保护可能已关闭',
        detail: extra.antivirus?.name ? `检测到 ${extra.antivirus.name}，但实时保护状态为关闭。` : '未能读取安全中心状态。',
        tab: null,
        action: null,
      });
    }
    categories.push({
      id: 'security',
      weight: 10,
      score,
      status: statusOf(score),
      summary: `${avName || '未检测到杀毒软件'}${avThirdParty ? '（第三方）' : ''}${firewallOff.length ? ' · 防火墙关闭' : ''}`,
    });
  }

  // ---- hardware ------------------------------------------------------------
  {
    let score = 100;
    if (diskBad.length) score -= 60;
    if (deviceErrors.length) score -= Math.min(30, deviceErrors.length * 8);
    score = clamp(score);
    if (diskBad.length) {
      pushFinding({
        id: 'disk-health',
        category: 'hardware',
        severity: 'critical',
        title: `${diskBad.length} 块硬盘健康状态异常`,
        detail: diskBad.map(disk => `${disk.model}：${disk.health}`).join('；') + '。请尽快备份重要数据。',
        tab: null,
        action: null,
      });
    }
    if (deviceErrors.length) {
      pushFinding({
        id: 'device-errors',
        category: 'hardware',
        severity: 'warn',
        title: `${deviceErrors.length} 个设备报告异常`,
        detail: deviceErrors.map(item => item.name).filter(Boolean).slice(0, 4).join('、') + '。可在设备管理器中更新驱动。',
        tab: null,
        action: null,
      });
    }
    categories.push({
      id: 'hardware',
      weight: 5,
      score,
      status: statusOf(score),
      summary: diskBad.length ? '硬盘健康异常' : deviceErrors.length ? `${deviceErrors.length} 个设备异常` : '硬盘与设备状态正常',
    });
  }

  const weighted = categories.reduce((sum, category) => sum + category.score * category.weight, 0);
  const totalWeight = categories.reduce((sum, category) => sum + category.weight, 0) || 1;
  const score = Math.round(weighted / totalWeight);
  const grade = score >= 90 ? 'excellent' : score >= 80 ? 'good' : score >= 65 ? 'fair' : score >= 45 ? 'poor' : 'bad';

  const severityRank = { critical: 0, warn: 1, info: 2 };
  findings.sort((a, b) => (severityRank[a.severity] ?? 3) - (severityRank[b.severity] ?? 3));

  return {
    score,
    grade,
    checkedAt: new Date().toISOString(),
    elapsedMs: Date.now() - startedAt,
    categories,
    findings,
    degraded,
    metrics: {
      memoryPercent: Number(memory.percent) || 0,
      diskFreePercent: Math.round(freePercent),
      junkBytes,
      startupEnabled,
      brokenStartup,
      invalidRegistry,
      muiCount,
      uptimeDays,
      hotfix: lastHotfix,
      admin: Boolean(sys?.admin),
      tweaksApplied: (tweakData?.tweaks || []).filter(item => item.enabled).length,
    },
  };
}
