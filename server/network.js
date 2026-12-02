/**
 * Network inventory and connectivity probes.
 *
 * Probes are deliberately small and read-only: ICMP echo, DNS resolution, one
 * TCP handshake and one HTTP HEAD per target. No local data is sent anywhere.
 */
import { execFile } from 'node:child_process';
import { runPowerShell } from './win.js';

const ADAPTER_SCRIPT = String.raw`
$adapters = New-Object System.Collections.ArrayList
foreach ($ni in [System.Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces()) {
  if ($ni.NetworkInterfaceType -eq [System.Net.NetworkInformation.NetworkInterfaceType]::Loopback) { continue }
  if ($ni.NetworkInterfaceType -eq [System.Net.NetworkInformation.NetworkInterfaceType]::Tunnel) { continue }
  $props = $ni.GetIPProperties()
  $ipv4 = @()
  foreach ($addr in $props.UnicastAddresses) {
    if ($addr.Address.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork) { $ipv4 += [string]$addr.Address.IPAddressToString }
  }
  $gateway = @()
  foreach ($gw in $props.GatewayAddresses) {
    $text = [string]$gw.Address.IPAddressToString
    if ($text -and $text -ne '0.0.0.0') { $gateway += $text }
  }
  $dns = @()
  foreach ($server in $props.DnsAddresses) {
    if ($server.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork) { $dns += [string]$server.IPAddressToString }
  }
  $status = 'Disconnected'
  if ($ni.OperationalStatus -eq [System.Net.NetworkInformation.OperationalStatus]::Up) { $status = 'Up' }
  $speed = [int64]$ni.Speed
  $link = ''
  if ($speed -gt 0) {
    if ($speed -ge 1000000000) { $link = [string]([math]::Round($speed / 1000000000, 0)) + ' Gbps' }
    else { $link = [string]([math]::Round($speed / 1000000, 0)) + ' Mbps' }
  }
  $mac = [string]$ni.GetPhysicalAddress().ToString()
  if ($mac.Length -eq 12) { $mac = ($mac -replace '(.{2})(?!$)', '$1-') }
  [void]$adapters.Add([ordered]@{
    name = [string]$ni.Name
    description = [string]$ni.Description
    status = $status
    linkSpeed = $link
    mac = $mac
    ifIndex = 0
    ipv4 = @($ipv4)
    gateway = @($gateway)
    dns = @($dns)
  })
}
[ordered]@{ adapters = @($adapters) }
`;

const TEST_SCRIPT = String.raw`
function Invoke-Ping($target, $count) {
  $ping = New-Object System.Net.NetworkInformation.Ping
  $times = New-Object System.Collections.ArrayList
  $lost = 0
  for ($i = 0; $i -lt $count; $i++) {
    try {
      $reply = $ping.Send($target, 1200)
      if ($reply.Status -eq [System.Net.NetworkInformation.IPStatus]::Success) { [void]$times.Add([int]$reply.RoundtripTime) }
      else { $lost++ }
    } catch { $lost++ }
  }
  $avg = $null
  $min = $null
  if ($times.Count -gt 0) {
    $avg = [math]::Round((($times | Measure-Object -Average).Average), 0)
    $min = ($times | Measure-Object -Minimum).Minimum
  }
  [ordered]@{ target = $target; avg = $avg; min = $min; loss = [math]::Round(($lost / $count) * 100, 0); sent = $count }
}

function Invoke-DnsTest($name) {
  $sw = [Diagnostics.Stopwatch]::StartNew()
  $ok = $false
  $addresses = @()
  try {
    $addresses = @([System.Net.Dns]::GetHostAddresses($name) | ForEach-Object { $_.IPAddressToString } | Select-Object -First 3)
    $ok = $true
  } catch {}
  $sw.Stop()
  [ordered]@{ name = $name; ok = $ok; ms = [int]$sw.ElapsedMilliseconds; addresses = @($addresses) }
}

function Invoke-TcpTest($target, $port) {
  $client = New-Object System.Net.Sockets.TcpClient
  $sw = [Diagnostics.Stopwatch]::StartNew()
  $ok = $false
  try { $ok = $client.ConnectAsync($target, $port).Wait(2000) } catch {}
  $sw.Stop()
  try { $client.Close() } catch {}
  [ordered]@{ target = ($target + ':' + $port); ok = $ok; ms = [int]$sw.ElapsedMilliseconds }
}

function Invoke-HttpTest($url) {
  $sw = [Diagnostics.Stopwatch]::StartNew()
  $ok = $false
  $status = 0
  try {
    $r = Invoke-WebRequest -Uri $url -Method Head -TimeoutSec 6 -UseBasicParsing -ErrorAction Stop
    $status = [int]$r.StatusCode
    $ok = $status -lt 500
  } catch {
    try {
      $r = Invoke-WebRequest -Uri $url -Method Get -TimeoutSec 6 -UseBasicParsing -ErrorAction Stop
      $status = [int]$r.StatusCode
      $ok = $status -lt 500
    } catch {
      if ($_.Exception.Response) {
        $status = [int]$_.Exception.Response.StatusCode
        $ok = $status -lt 500
      }
    }
  }
  $sw.Stop()
  [ordered]@{ url = $url; ok = $ok; status = $status; ms = [int]$sw.ElapsedMilliseconds }
}

$adapters = New-Object System.Collections.ArrayList
foreach ($a in Get-NetAdapter -ErrorAction SilentlyContinue) {
  if ($a.Status -ne 'Up') { continue }
  $ip = $null
  try { $ip = Get-NetIPConfiguration -InterfaceIndex $a.ifIndex -ErrorAction Stop } catch {}
  $gateway = @()
  if ($ip) { $gateway = @($ip.IPv4DefaultGateway | ForEach-Object { [string]$_.NextHop }) }
  [void]$adapters.Add([ordered]@{ name = [string]$a.Name; gateway = @($gateway) })
}

$primaryGateway = $null
foreach ($a in $adapters) { if ($a.gateway.Count -gt 0) { $primaryGateway = $a.gateway[0]; break } }

$pings = New-Object System.Collections.ArrayList
if ($primaryGateway) { [void]$pings.Add((Invoke-Ping $primaryGateway 3)) }
[void]$pings.Add((Invoke-Ping '223.5.5.5' 3))
[void]$pings.Add((Invoke-Ping '114.114.114.114' 3))
[void]$pings.Add((Invoke-Ping '1.1.1.1' 3))

$dns = @(
  (Invoke-DnsTest 'www.baidu.com'),
  (Invoke-DnsTest 'www.qq.com'),
  (Invoke-DnsTest 'www.microsoft.com')
)

$tcp = @(
  (Invoke-TcpTest '223.5.5.5' 443),
  (Invoke-TcpTest '1.1.1.1' 443)
)

$http = @(
  (Invoke-HttpTest 'https://www.baidu.com'),
  (Invoke-HttpTest 'https://www.qq.com')
)

[ordered]@{
  gateway = $primaryGateway
  pings = @($pings)
  dns = @($dns)
  tcp = @($tcp)
  http = @($http)
}
`;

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

export async function listAdapters() {
  const data = await runPowerShell(ADAPTER_SCRIPT, { timeout: 45000 });
  const adapters = (data.adapters || [])
    .map(adapter => ({
      name: String(adapter.name || ''),
      description: String(adapter.description || ''),
      status: String(adapter.status || ''),
      linkSpeed: String(adapter.linkSpeed || ''),
      mac: String(adapter.mac || ''),
      ifIndex: Number(adapter.ifIndex) || 0,
      ipv4: (adapter.ipv4 || []).map(String),
      gateway: (adapter.gateway || []).map(String),
      dns: (adapter.dns || []).map(String),
    }))
    .filter(adapter => {
      if (adapter.status === 'Not Present') return false;
      // Hyper-V / WSL host switches are plumbing, not the user's network.
      if (/^vEthernet/i.test(adapter.name) || /Hyper-V|WSL/i.test(adapter.description)) return false;
      // A disconnected adapter with only an APIPA address is a dead slot.
      if (adapter.status !== 'Up') {
        const real = adapter.ipv4.filter(ip => !ip.startsWith('169.254.'));
        if (!real.length) return false;
      }
      return true;
    });
  adapters.sort((a, b) => {
    const rank = status => (status === 'Up' ? 0 : 1);
    return rank(a.status) - rank(b.status) || a.name.localeCompare(b.name);
  });
  return { adapters };
}

export async function runNetworkTests() {
  const data = await runPowerShell(TEST_SCRIPT, { timeout: 120000 });
  const pings = data.pings || [];
  const dns = data.dns || [];
  const tcp = data.tcp || [];
  const http = data.http || [];

  const issues = [];
  const gatewayPing = pings.find(item => data.gateway && item.target === data.gateway);
  if (gatewayPing && Number(gatewayPing.loss) >= 100) {
    issues.push({ code: 'gateway', severity: 'warn', title: '无法 ping 通网关', detail: '本地链路可能不稳定，检查网线或 Wi-Fi 连接。' });
  }
  const publicPings = pings.filter(item => item.target !== data.gateway);
  const externalLoss = publicPings.length
    ? Math.round(publicPings.reduce((sum, item) => sum + (Number(item.loss) || 0), 0) / publicPings.length)
    : 0;
  const dnsFailures = dns.filter(item => !item.ok);
  if (dnsFailures.length) {
    issues.push({
      code: 'dns',
      severity: 'critical',
      title: `${dnsFailures.length} 个域名解析失败`,
      detail: `失败：${dnsFailures.map(item => item.name).join('、')}。可以尝试刷新 DNS 缓存或更换 DNS。`,
    });
  }
  const httpFailures = http.filter(item => !item.ok);
  if (httpFailures.length) {
    issues.push({
      code: 'http',
      severity: 'warn',
      title: '部分网站无法访问',
      detail: httpFailures.map(item => item.url).join('、'),
    });
  }
  if (publicPings.length && externalLoss >= 50) {
    if (httpFailures.length || dnsFailures.length) {
      issues.push({ code: 'internet', severity: 'warn', title: '外网连通性较差', detail: '多个公共地址出现丢包，可能影响网页与下载。' });
    } else {
      issues.push({
        code: 'icmp',
        severity: 'info',
        title: '部分公共地址不响应 ICMP',
        detail: 'DNS 与网页访问均正常，通常是网络或代理屏蔽了 ping，可以忽略。',
      });
    }
  }
  const slowPing = pings.filter(item => item.avg !== null && Number(item.avg) > 150);
  if (!issues.length && slowPing.length) {
    issues.push({ code: 'latency', severity: 'info', title: '部分目标延迟较高', detail: '延迟高于 150ms 时，游戏与视频会议可能受影响。' });
  }

  return {
    testedAt: new Date().toISOString(),
    gateway: data.gateway || null,
    pings: pings.map(item => ({
      target: String(item.target || ''),
      avg: item.avg === null || item.avg === undefined ? null : Number(item.avg),
      min: item.min === null || item.min === undefined ? null : Number(item.min),
      loss: Number(item.loss) || 0,
      sent: Number(item.sent) || 0,
    })),
    dns: dns.map(item => ({
      name: String(item.name || ''),
      ok: Boolean(item.ok),
      ms: Number(item.ms) || 0,
      addresses: (item.addresses || []).map(String),
    })),
    tcp: tcp.map(item => ({
      target: String(item.target || ''),
      ok: Boolean(item.ok),
      ms: Number(item.ms) || 0,
    })),
    http: http.map(item => ({
      url: String(item.url || ''),
      ok: Boolean(item.ok),
      status: Number(item.status) || 0,
      ms: Number(item.ms) || 0,
    })),
    issues,
    level: issues.some(item => item.severity === 'critical')
      ? 'bad'
      : issues.some(item => item.severity === 'warn')
        ? 'warn'
        : 'ok',
  };
}

export async function flushDns() {
  try {
    await run('ipconfig.exe', ['/flushdns']);
    return { flushed: true, elevated: false };
  } catch {
    // Windows requires an elevated token to clear the resolver cache.
    await runPowerShell(
      `ipconfig /flushdns | Out-Null; [ordered]@{ flushed = $true }`,
      { elevated: true, timeout: 60000 },
    );
    return { flushed: true, elevated: true };
  }
}
