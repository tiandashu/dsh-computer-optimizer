/**
 * Curated system tweaks. Every entry declares the exact registry or command
 * operation for both directions, so applying and reverting stay symmetrical.
 */
import { psLiteral, runPowerShell } from './win.js';

const PROBE_SCRIPT = String.raw`
function Get-RegValue($hive, $path, $name) {
  try { return (Get-ItemProperty -LiteralPath "$($hive):\$path" -Name $name -ErrorAction Stop).$name } catch { return $null }
}
$scheme = (& powercfg.exe /getactivescheme 2>$null) -join ' '
$schemeId = $null
if ($scheme -match '([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})') { $schemeId = $matches[1].ToLowerInvariant() }
[ordered]@{
  powerScheme = $schemeId
  hiberfil = Test-Path -LiteralPath (Join-Path $env:SystemDrive 'hiberfil.sys')
  startupDelay = Get-RegValue 'HKCU' 'Software\Microsoft\Windows\CurrentVersion\Explorer\Serialize' 'StartupDelayInMSec'
  visualFx = Get-RegValue 'HKCU' 'Software\Microsoft\Windows\CurrentVersion\Explorer\VisualEffects' 'VisualFXSetting'
  transparency = Get-RegValue 'HKCU' 'Software\Microsoft\Windows\CurrentVersion\Themes\Personalize' 'EnableTransparency'
  gameDvr = Get-RegValue 'HKCU' 'System\GameConfigStore' 'GameDVR_Enabled'
  appCapture = Get-RegValue 'HKCU' 'Software\Microsoft\Windows\CurrentVersion\GameDVR' 'AppCaptureEnabled'
  telemetry = Get-RegValue 'HKLM' 'SOFTWARE\Policies\Microsoft\Windows\DataCollection' 'AllowTelemetry'
  bingSearch = Get-RegValue 'HKCU' 'Software\Policies\Microsoft\Windows\Explorer' 'DisableSearchBoxSuggestions'
  longPaths = Get-RegValue 'HKLM' 'SYSTEM\CurrentControlSet\Control\FileSystem' 'LongPathsEnabled'
  deliveryMode = Get-RegValue 'HKLM' 'SOFTWARE\Policies\Microsoft\Windows\DeliveryOptimization' 'DODownloadMode'
  admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}
`;

const POWER_HIGH = '8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c';

/** A missing registry value reads as null; never treat that as numeric zero. */
const isZero = value => value !== null && value !== undefined && String(value).length > 0 && Number(value) === 0;

function reg(hive, path, name, value, kind = 'DWord') {
  return { type: 'registry', hive, path, name, value, kind };
}

function del(hive, path, name) {
  return { type: 'delete', hive, path, name };
}

function cmd(file, args) {
  return { type: 'command', file, args };
}

const TWEAKS = [
  {
    id: 'power-high',
    name: '高性能电源方案',
    description: '切换到“高性能”电源计划，减少处理器降频；笔记本会增加耗电和发热。',
    risk: 'low',
    requiresAdmin: true,
    on: [cmd('powercfg.exe', ['/setactive', 'SCHEME_MIN'])],
    off: [cmd('powercfg.exe', ['/setactive', 'SCHEME_BALANCED'])],
    probe: state => state.powerScheme === POWER_HIGH,
  },
  {
    id: 'hibernate-off',
    name: '关闭休眠',
    description: '关闭休眠并删除 hiberfil.sys，通常释放数 GB 空间；“快速启动”也会一并失效。',
    risk: 'medium',
    requiresAdmin: true,
    on: [cmd('powercfg.exe', ['/hibernate', 'off'])],
    off: [cmd('powercfg.exe', ['/hibernate', 'on'])],
    probe: state => state.hiberfil === false,
  },
  {
    id: 'startup-delay-off',
    name: '关闭开机启动延迟',
    description: '让登录后的启动程序立即运行，不再等待约 10 秒。',
    risk: 'low',
    requiresAdmin: false,
    on: [reg('HKCU', 'Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Serialize', 'StartupDelayInMSec', 0)],
    off: [del('HKCU', 'Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Serialize', 'StartupDelayInMSec')],
    probe: state => isZero(state.startupDelay),
  },
  {
    id: 'visual-effects',
    name: '视觉效果性能优先',
    description: '关闭窗口动画、阴影等视觉效果，界面更朴素但响应更快。',
    risk: 'medium',
    requiresAdmin: false,
    on: [reg('HKCU', 'Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\VisualEffects', 'VisualFXSetting', 2)],
    off: [reg('HKCU', 'Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\VisualEffects', 'VisualFXSetting', 0)],
    probe: state => Number(state.visualFx) === 2,
  },
  {
    id: 'transparency-off',
    name: '关闭窗口透明效果',
    description: '关闭开始菜单与任务栏的亚克力透明效果，减少 GPU 合成开销。',
    risk: 'low',
    requiresAdmin: false,
    on: [reg('HKCU', 'Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize', 'EnableTransparency', 0)],
    off: [reg('HKCU', 'Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize', 'EnableTransparency', 1)],
    probe: state => isZero(state.transparency),
  },
  {
    id: 'game-dvr-off',
    name: '关闭游戏录制',
    description: '关闭 Xbox Game Bar 后台录制；游戏帧率更稳定。',
    risk: 'low',
    requiresAdmin: false,
    on: [
      reg('HKCU', 'System\\GameConfigStore', 'GameDVR_Enabled', 0),
      reg('HKCU', 'Software\\Microsoft\\Windows\\CurrentVersion\\GameDVR', 'AppCaptureEnabled', 0),
    ],
    off: [
      reg('HKCU', 'System\\GameConfigStore', 'GameDVR_Enabled', 1),
      reg('HKCU', 'Software\\Microsoft\\Windows\\CurrentVersion\\GameDVR', 'AppCaptureEnabled', 1),
    ],
    probe: state => isZero(state.gameDvr) && isZero(state.appCapture),
  },
  {
    id: 'telemetry-off',
    name: '关闭诊断数据上传',
    description: '通过组策略把诊断数据设为“关闭”；需要管理员权限。',
    risk: 'medium',
    requiresAdmin: true,
    on: [reg('HKLM', 'SOFTWARE\\Policies\\Microsoft\\Windows\\DataCollection', 'AllowTelemetry', 0)],
    off: [del('HKLM', 'SOFTWARE\\Policies\\Microsoft\\Windows\\DataCollection', 'AllowTelemetry')],
    probe: state => isZero(state.telemetry),
  },
  {
    id: 'bing-search-off',
    name: '关闭搜索网络建议',
    description: '开始菜单搜索不再向 Bing 发送查询，只搜索本地内容。',
    risk: 'low',
    requiresAdmin: false,
    on: [reg('HKCU', 'Software\\Policies\\Microsoft\\Windows\\Explorer', 'DisableSearchBoxSuggestions', 1)],
    off: [del('HKCU', 'Software\\Policies\\Microsoft\\Windows\\Explorer', 'DisableSearchBoxSuggestions')],
    probe: state => Number(state.bingSearch) === 1,
  },
  {
    id: 'long-paths',
    name: '启用长路径支持',
    description: '解除 260 字符路径限制，编译和开发工具更省心；需要管理员权限。',
    risk: 'low',
    requiresAdmin: true,
    on: [reg('HKLM', 'SYSTEM\\CurrentControlSet\\Control\\FileSystem', 'LongPathsEnabled', 1)],
    off: [reg('HKLM', 'SYSTEM\\CurrentControlSet\\Control\\FileSystem', 'LongPathsEnabled', 0)],
    probe: state => Number(state.longPaths) === 1,
  },
  {
    id: 'delivery-download',
    name: '限制更新 P2P 上传',
    description: '把传递优化设为仅 HTTP 下载，不向互联网上的其他电脑分发更新数据。',
    risk: 'low',
    requiresAdmin: true,
    on: [reg('HKLM', 'SOFTWARE\\Policies\\Microsoft\\Windows\\DeliveryOptimization', 'DODownloadMode', 0)],
    off: [del('HKLM', 'SOFTWARE\\Policies\\Microsoft\\Windows\\DeliveryOptimization', 'DODownloadMode')],
    probe: state => isZero(state.deliveryMode),
  },
];

export async function probeTweaks() {
  const state = await runPowerShell(PROBE_SCRIPT, { timeout: 45000 });
  return {
    admin: Boolean(state.admin),
    raw: state,
    tweaks: TWEAKS.map(tweak => ({
      id: tweak.id,
      name: tweak.name,
      description: tweak.description,
      risk: tweak.risk,
      requiresAdmin: tweak.requiresAdmin,
      enabled: Boolean(tweak.probe(state)),
    })),
  };
}

function buildScript(ops) {
  const lines = [];
  for (const op of ops) {
    const psKey = `${op.hive}:\\${op.path}`;
    if (op.type === 'registry') {
      const value = op.kind === 'DWord' ? String(Number(op.value) || 0) : psLiteral(String(op.value));
      // Create only a missing key: `New-Item -Force` on an existing key rewrites
      // it and drops unrelated values (for example the rest of Personalize).
      lines.push(`if (-not (Test-Path -LiteralPath ${psLiteral(psKey)})) { New-Item -Path ${psLiteral(psKey)} | Out-Null }`);
      lines.push(
        `New-ItemProperty -LiteralPath ${psLiteral(psKey)} -Name ${psLiteral(op.name)} `
        + `-Value ${value} -PropertyType ${op.kind} -Force | Out-Null`,
      );
    } else if (op.type === 'delete') {
      lines.push(
        `Remove-ItemProperty -LiteralPath ${psLiteral(psKey)} -Name ${psLiteral(op.name)} -ErrorAction SilentlyContinue`,
      );
    } else {
      const args = op.args.map(arg => psLiteral(arg)).join(', ');
      lines.push(
        `$process = Start-Process -FilePath ${psLiteral(op.file)} -ArgumentList @(${args}) `
        + '-Wait -PassThru -WindowStyle Hidden; '
        + 'if ($process.ExitCode -ne 0) { throw "命令执行失败（退出码 $($process.ExitCode)）" }',
      );
    }
  }
  lines.push('[ordered]@{ applied = $true }');
  return lines.join('\n');
}

export async function setTweak(id, enabled) {
  const tweak = TWEAKS.find(entry => entry.id === id);
  if (!tweak) throw new Error('优化项不存在。');
  const state = await probeTweaks();
  if (Boolean(enabled) === Boolean(tweak.probe(state.raw))) {
    return { changed: false, id, enabled: Boolean(enabled), tweak: { id, name: tweak.name } };
  }
  const ops = enabled ? tweak.on : tweak.off;
  if (!Array.isArray(ops) || !ops.length) throw new Error('该优化项不支持反向恢复。');
  const elevated = tweak.requiresAdmin && !state.admin;
  await runPowerShell(buildScript(ops), { timeout: 120000, elevated });
  const after = await probeTweaks();
  return {
    changed: true,
    id,
    enabled: Boolean(tweak.probe(after.raw)),
    elevated,
    tweak: { id, name: tweak.name },
  };
}
