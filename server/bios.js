/**
 * BIOS / firmware diagnostics.
 *
 * This plugin never writes firmware settings: they are not exposed to Windows
 * and a bad write bricks the machine. It reports what Windows can observe and
 * turns that into a review checklist for the vendor's setup screen.
 */
import { runPowerShell } from './win.js';

const GATHER_SCRIPT = String.raw`
$bios = Get-CimInstance Win32_BIOS
$board = Get-CimInstance Win32_BaseBoard
$cs = Get-CimInstance Win32_ComputerSystem
$cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
$mem = @(Get-CimInstance Win32_PhysicalMemory -ErrorAction SilentlyContinue)
$disk = @(Get-CimInstance Win32_DiskDrive -ErrorAction SilentlyContinue)
$uefi = Test-Path 'HKLM:\SYSTEM\CurrentControlSet\Control\SecureBoot\State'
$secureBoot = $null
try { $secureBoot = (Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\SecureBoot\State' -ErrorAction Stop).UEFISecureBootEnabled } catch {}
$tpm = [ordered]@{ present = $false; unknown = $true; enabled = $null; activated = $null; spec = '' }
try {
  $t = Get-CimInstance -Namespace 'root/cimv2/security/microsofttpm' -ClassName Win32_Tpm -ErrorAction Stop
  $tpm.present = $true
  $tpm.unknown = $false
  $tpm.enabled = $t.IsEnabled_InitialValue
  $tpm.activated = $t.IsActivated_InitialValue
  $tpm.spec = [string]$t.SpecVersion
} catch {}
[ordered]@{
  biosVendor = [string]$bios.Manufacturer
  biosVersion = [string]$bios.SMBIOSBIOSVersion
  biosDate = if ($bios.ReleaseDate) { $bios.ReleaseDate.ToString('yyyy-MM-dd') } else { '' }
  boardVendor = [string]$board.Manufacturer
  boardProduct = [string]$board.Product
  systemVendor = [string]$cs.Manufacturer
  systemModel = [string]$cs.Model
  cpuName = [string](($cpu.Name -replace '\s+', ' ').Trim())
  virtualization = $cpu.VirtualizationFirmwareEnabled
  slat = $cpu.SecondLevelAddressTranslationExtensions
  vmMonitor = $cpu.VMMonitorModeExtensions
  hypervisorPresent = [bool]$cs.HypervisorPresent
  uefi = $uefi
  secureBoot = $secureBoot
  tpm = $tpm
  memory = @($mem | ForEach-Object {
    [ordered]@{
      sizeGB = [math]::Round($_.Capacity / 1GB, 0)
      speed = [int]$_.Speed
      configured = [int]$_.ConfiguredClockSpeed
      manufacturer = [string]$_.Manufacturer
      part = [string]$_.PartNumber
      smbiosType = [int]$_.SMBIOSMemoryType
    }
  })
  disks = @($disk | ForEach-Object {
    [ordered]@{
      model = [string]$_.Model
      sizeGB = [math]::Round($_.Size / 1GB, 0)
      interface = [string]$_.InterfaceType
      media = [string]$_.MediaType
      bus = [string]$_.PNPDeviceID
    }
  })
}
`;

const REBOOT_SCRIPT = String.raw`
$p = Start-Process -FilePath 'shutdown.exe' -ArgumentList '/r','/fw','/t','12','/c','重启进入固件设置（由 电脑优化大师 触发）' -Wait -PassThru -WindowStyle Hidden
if ($p.ExitCode -ne 0) { throw "无法安排固件重启（退出码 $($p.ExitCode)）。请确认主板支持 UEFI。" }
[ordered]@{ scheduled = $true; seconds = 12 }
`;

function isDdr5(type) {
  return Number(type) === 34;
}

function recommendations(info) {
  const list = [];
  const modules = Array.isArray(info.memory) ? info.memory : [];
  const disks = Array.isArray(info.disks) ? info.disks : [];
  const hasNvme = disks.some(disk => /NVMe/i.test(String(disk.bus || '')) || /NVMe/i.test(String(disk.model || '')));
  const hasSsd = disks.some(disk => /SSD|NVMe/i.test(String(disk.model || '')));

  if (!info.uefi) {
    list.push({
      id: 'firmware-legacy',
      severity: 'warn',
      title: '系统以 Legacy/CSM 模式启动',
      detail: 'Windows 检测不到 UEFI 安全启动状态。现代主板建议开启 UEFI 启动；切换通常要求系统盘为 GPT 分区表，请在 BIOS 中确认后再改。',
      action: 'Boot → Boot Mode / CSM → UEFI',
    });
  }

  if (info.uefi && Number(info.secureBoot) !== 1) {
    list.push({
      id: 'secure-boot',
      severity: 'warn',
      title: '安全启动未开启',
      detail: '安全启动可阻止未签名的引导代码。开启后如需安装其他系统或使用某些驱动，可能需要临时关闭。',
      action: 'Security → Secure Boot → Enabled',
    });
  }

  if (info.virtualization === false && !info.hypervisorPresent) {
    list.push({
      id: 'virtualization',
      severity: 'warn',
      title: 'CPU 虚拟化未在固件中开启',
      detail: 'WSL2、Docker、Hyper-V 和部分虚拟机依赖硬件虚拟化。',
      action: 'Advanced → CPU Features → Intel VT-x / AMD-V → Enabled',
    });
  }

  if (info.uefi && info.tpm?.present === false && !info.tpm?.unknown) {
    list.push({
      id: 'tpm',
      severity: 'info',
      title: '未检测到 TPM',
      detail: 'Windows 11 的 BitLocker 和设备加密需要 TPM 2.0；多数主板提供 fTPM / PTT 开关。',
      action: 'Security → Trusted Computing → fTPM / PTT → Enabled',
    });
  }

  const under = modules.filter(mod => Number(mod.speed) > 0 && Number(mod.configured) > 0 && Number(mod.configured) < Number(mod.speed));
  if (under.length) {
    list.push({
      id: 'memory-profile',
      severity: 'warn',
      title: '内存运行频率低于标称',
      detail: `检测到 ${under.length} 条内存在 ${under[0].configured} MT/s 运行，标称 ${under[0].speed} MT/s。开启 XMP / EXPO 可释放完整带宽，但需要内存与主板都支持。`,
      action: 'Overclocking → XMP / EXPO → Profile 1',
    });
  }

  if (modules.length && modules.every(mod => isDdr5(mod.smbiosType)) && modules.some(mod => Number(mod.configured) > 0 && Number(mod.configured) < 4800)) {
    list.push({
      id: 'ddr5-base',
      severity: 'info',
      title: 'DDR5 内存仍工作在基础频率',
      detail: 'DDR5 默认频率通常为 4800 MT/s，高于此频率需要开启 XMP / EXPO。',
      action: 'Overclocking → XMP / EXPO → Profile 1',
    });
  }

  if (hasSsd || hasNvme) {
    list.push({
      id: 'storage-mode',
      severity: 'info',
      title: '确认存储控制器模式',
      detail: hasNvme
        ? '检测到 NVMe 固态硬盘。请在 BIOS 中确认 NVMe 未被禁用、SATA 模式为 AHCI，并开启 Above 4G Decoding。'
        : '检测到固态硬盘。请确认 SATA 模式为 AHCI 而不是 IDE，否则会明显损失性能。',
      action: 'Advanced → Storage / SATA Mode → AHCI',
    });
  }

  if (info.biosDate) {
    const year = Number(String(info.biosDate).slice(0, 4));
    if (year && new Date().getFullYear() - year >= 3) {
      list.push({
        id: 'bios-age',
        severity: 'info',
        title: `BIOS 版本较旧（${info.biosDate}）`,
        detail: '较新的 BIOS 通常修复稳定性与内存兼容性问题。更新前请确认主板型号与版本说明，并保持供电稳定。',
        action: '到主板官网下载对应型号的最新 BIOS',
      });
    }
  }

  return list;
}

const CHECKLIST = [
  {
    id: 'xmp',
    title: '开启内存 XMP / EXPO',
    detail: '让内存按标称频率运行；若出现无法开机，清除 CMOS 即可恢复。',
  },
  {
    id: 'resizable-bar',
    title: '开启 Resizable BAR / Above 4G Decoding',
    detail: '可提升部分显卡的游戏帧率；老显卡或老系统上若出现异常可关闭。',
  },
  {
    id: 'csm',
    title: '关闭 CSM，使用纯 UEFI 启动',
    detail: '缩短自检时间并支持安全启动；改之前确认系统盘为 GPT。',
  },
  {
    id: 'fan',
    title: '检查风扇曲线与温度墙',
    detail: '优先使用主板预设的“标准/性能”风扇曲线，避免全程高转速噪音。',
  },
  {
    id: 'boot-order',
    title: '整理启动顺序',
    detail: '把系统盘放在首位，删除已拔出的 U 盘和旧硬盘条目，可缩短开机等待。',
  },
];

export async function biosReport() {
  const info = await runPowerShell(GATHER_SCRIPT, { timeout: 60000 });
  const memory = (info.memory || []).map(mod => ({
    sizeGB: Number(mod.sizeGB) || 0,
    speed: Number(mod.speed) || 0,
    configured: Number(mod.configured) || 0,
    manufacturer: String(mod.manufacturer || ''),
    part: String(mod.part || ''),
    smbiosType: Number(mod.smbiosType) || 0,
  }));
  const disks = (info.disks || []).map(disk => ({
    model: String(disk.model || ''),
    sizeGB: Number(disk.sizeGB) || 0,
    interface: String(disk.interface || ''),
    media: String(disk.media || ''),
  }));
  const normalized = {
    biosVendor: String(info.biosVendor || ''),
    biosVersion: String(info.biosVersion || ''),
    biosDate: String(info.biosDate || ''),
    boardVendor: String(info.boardVendor || ''),
    boardProduct: String(info.boardProduct || ''),
    systemVendor: String(info.systemVendor || ''),
    systemModel: String(info.systemModel || ''),
    cpuName: String(info.cpuName || ''),
    virtualization: info.virtualization === true,
    hypervisorPresent: Boolean(info.hypervisorPresent),
    uefi: Boolean(info.uefi),
    secureBoot: info.secureBoot === null || info.secureBoot === undefined ? null : Number(info.secureBoot),
    tpm: {
      present: Boolean(info.tpm?.present),
      unknown: Boolean(info.tpm?.unknown),
      enabled: info.tpm?.enabled === true,
      activated: info.tpm?.activated === true,
      spec: String(info.tpm?.spec || ''),
    },
    memory,
    disks,
  };
  return {
    info: normalized,
    recommendations: recommendations(normalized),
    checklist: CHECKLIST,
  };
}

export async function rebootToFirmware() {
  return runPowerShell(REBOOT_SCRIPT, { timeout: 60000, elevated: true });
}
