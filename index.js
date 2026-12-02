/**
 * 电脑优化大师 — Host half.
 *
 * Exposes one HTTP endpoint used by the Web page and one agent tool that calls
 * the exact same operations. Destructive operations require `confirm: true`
 * from both callers.
 */
import { overview, cleanMemory } from './server/system.js';
import { scanCache, cleanCache, targetCatalog } from './server/cache.js';
import { scanRegistry, cleanRegistry } from './server/registry.js';
import { scanStartup, setStartup } from './server/startup.js';
import { listApps, uninstallApp } from './server/apps.js';
import { probeTweaks, setTweak } from './server/tweaks.js';
import { biosReport, rebootToFirmware } from './server/bios.js';
import { runHealthCheck } from './server/health.js';
import { listProcesses, endProcess } from './server/processes.js';
import { listAdapters, runNetworkTests, flushDns } from './server/network.js';
import { runCpuBench, runDiskBench, runMemoryBench, benchHistory, resetBenchHistory } from './server/perf.js';
import { aiPlan, aiApply, aiMap } from './server/ai.js';
import { IS_WINDOWS, cleanupRunDir } from './server/win.js';

export const inject = ['connection', 'tools'];

const NO_STORE = { 'Cache-Control': 'no-store' };
const MAX_BODY = 512 * 1024;
const ROUTE = '/api/computer-optimizer';

function requireConfirm(input, label) {
  if (input.confirm !== true) {
    throw new Error(`${label}会修改系统，必须在用户明确确认后带上 confirm: true。`);
  }
}

const ACTIONS = {
  overview: async () => overview(),

  'cache.scan': async () => scanCache(),
  'cache.clean': async input => {
    requireConfirm(input, '清理缓存');
    return cleanCache(input.targets);
  },

  'registry.scan': async () => scanRegistry(),
  'registry.clean': async input => {
    requireConfirm(input, '清理注册表');
    return cleanRegistry(input.ids);
  },

  'startup.list': async () => scanStartup(),
  'startup.set': async input => {
    requireConfirm(input, '修改启动项');
    if (typeof input.enabled !== 'boolean') throw new Error('缺少 enabled 参数。');
    return setStartup(input.id, input.enabled);
  },

  'apps.list': async input => listApps({ force: Boolean(input.force) }),
  'apps.uninstall': async input => {
    requireConfirm(input, '启动软件卸载');
    return uninstallApp(input.id, input.mode === 'quiet' ? 'quiet' : 'interactive');
  },

  'memory.clean': async () => cleanMemory(),

  'tweaks.list': async () => probeTweaks(),
  'tweaks.set': async input => {
    requireConfirm(input, '修改系统优化项');
    if (typeof input.enabled !== 'boolean') throw new Error('缺少 enabled 参数。');
    return setTweak(input.id, input.enabled);
  },

  'bios.report': async () => biosReport(),
  'bios.reboot': async input => {
    requireConfirm(input, '重启进入固件设置');
    return rebootToFirmware();
  },

  'health.check': async () => runHealthCheck(),

  'process.list': async () => listProcesses(),
  'process.kill': async input => {
    requireConfirm(input, '结束进程');
    const pid = Number(input.pid);
    if (!Number.isInteger(pid)) throw new Error('缺少有效的 pid 参数。');
    return endProcess(pid);
  },

  'network.adapters': async () => listAdapters(),
  'network.test': async () => runNetworkTests(),
  'network.full': async () => {
    const [adapters, tests] = await Promise.all([listAdapters(), runNetworkTests()]);
    return { ...adapters, ...tests };
  },
  'network.flush': async input => {
    requireConfirm(input, '刷新 DNS 缓存');
    return flushDns();
  },

  'perf.cpu': async () => runCpuBench(),
  'perf.disk': async () => runDiskBench(),
  'perf.memory': async () => runMemoryBench(),
  'perf.run': async input => {
    const kind = String(input.kind || 'cpu');
    if (kind === 'cpu') return runCpuBench();
    if (kind === 'disk') return runDiskBench();
    if (kind === 'memory') return runMemoryBench();
    throw new Error(`未知评测类型：${kind}`);
  },
  'perf.history': async () => benchHistory(),
  'perf.reset': async input => {
    requireConfirm(input, '清空性能评测历史');
    return resetBenchHistory();
  },

  'ai.plan': async (input, ctx) => aiPlan(ctx),
  'ai.map': async () => aiMap(),
  'ai.apply': async input => {
    requireConfirm(input, '执行 AI 优化方案');
    if (!Array.isArray(input.steps)) throw new Error('缺少 steps 参数。');
    return aiApply(input.steps);
  },
};

async function handle(input, ctx) {
  if (!IS_WINDOWS) throw new Error('电脑优化大师仅支持 Windows。');
  const action = String(input?.action || '');
  const handler = ACTIONS[action];
  if (!handler) throw new Error(`未知操作：${action || '(空)'}`);
  return handler(input, ctx);
}

const TOOL_ACTIONS = [
  'overview',
  'scan_cache',
  'clean_cache',
  'scan_registry',
  'clean_registry',
  'list_startup',
  'set_startup',
  'list_apps',
  'uninstall_app',
  'clean_memory',
  'list_tweaks',
  'set_tweak',
  'bios_report',
  'reboot_to_firmware',
  'health_check',
  'list_processes',
  'end_process',
  'network_check',
  'flush_dns',
  'run_benchmark',
  'perf_history',
  'ai_plan',
  'ai_apply',
];

const TOOL_MAP = {
  overview: { action: 'overview', mutating: false },
  scan_cache: { action: 'cache.scan', mutating: false },
  clean_cache: { action: 'cache.clean', mutating: true, needs: ['targets'] },
  scan_registry: { action: 'registry.scan', mutating: false },
  clean_registry: { action: 'registry.clean', mutating: true, needs: ['ids'] },
  list_startup: { action: 'startup.list', mutating: false },
  set_startup: { action: 'startup.set', mutating: true, needs: ['id', 'enabled'] },
  list_apps: { action: 'apps.list', mutating: false },
  uninstall_app: { action: 'apps.uninstall', mutating: true, needs: ['id'] },
  clean_memory: { action: 'memory.clean', mutating: false },
  list_tweaks: { action: 'tweaks.list', mutating: false },
  set_tweak: { action: 'tweaks.set', mutating: true, needs: ['id', 'enabled'] },
  bios_report: { action: 'bios.report', mutating: false },
  reboot_to_firmware: { action: 'bios.reboot', mutating: true },
  health_check: { action: 'health.check', mutating: false },
  list_processes: { action: 'process.list', mutating: false },
  end_process: { action: 'process.kill', mutating: true, needs: ['pid'] },
  network_check: { action: 'network.full', mutating: false },
  flush_dns: { action: 'network.flush', mutating: true },
  run_benchmark: { action: 'perf.run', mutating: false, needs: ['kind'] },
  perf_history: { action: 'perf.history', mutating: false },
  ai_plan: { action: 'ai.plan', mutating: false },
  ai_apply: { action: 'ai.apply', mutating: true, needs: ['steps'] },
};

const TOOL_DESCRIPTION = [
  'Windows 电脑清理与优化。只在本机为 Windows 时可用。',
  'overview 读取系统、内存、磁盘、电源方案与管理员状态；scan_cache 扫描缓存目标（返回 id、大小、风险、是否需要管理员）；clean_cache 删除所选缓存目标，targets 传扫描结果中的 id 数组；',
  'scan_registry 扫描四类低风险无效注册表项（失效卸载项、失效应用名称缓存、失效程序路径、失效共享组件计数），返回 id 与原因；clean_registry 删除所选 id 并先导出 .reg 备份；',
  'list_startup 列出自启动项（注册表 Run/RunOnce 与启动文件夹）；set_startup 以 id 启停，禁用会把条目移入插件自己的注册表备份键，可恢复；',
  'list_apps 列出可卸载程序；uninstall_app 以 id 启动程序自带的卸载器（交互式，静默仅在该程序提供静默命令时可用）；',
  'clean_memory 通过 EmptyWorkingSet 回收各进程工作集，不会结束任何进程；',
  'list_tweaks 列出可开关的系统优化项；set_tweak 以 id 启用或关闭；',
  'bios_report 读取主板、BIOS、固件模式、安全启动、TPM、内存频率与硬盘信息并给出 BIOS 检查建议；reboot_to_firmware 重启进入固件设置（会立即重启）。',
  'health_check 一次性体检：返回总分、分项评分与问题列表（磁盘、内存、启动项、缓存、注册表、系统更新、安全、硬件），只读；',
  'list_processes 列出进程（内存、CPU、线程、句柄、路径），并标记受保护的系统进程；end_process 以 pid 强制结束进程，需要 confirm: true，系统关键进程会被拒绝；',
  'network_check 返回网卡信息与连通性探测（网关与公共地址 ping、DNS、TCP、HTTP）；flush_dns 刷新 DNS 缓存，需要 confirm: true；',
  'run_benchmark 运行单项性能评测，kind 取 cpu、disk 或 memory；disk 会写入并删除一个 256 MB 临时文件；perf_history 返回最近一次评测结果。',
  'ai_plan 收集本机只读状态快照并调用当前默认大模型，返回保守的优化方案（步骤只含缓存清理、禁用自启、开关优化项、释放内存、刷新 DNS 之一）；ai_apply 执行所选步骤，需要 confirm: true，系统会按白名单重新校验每个步骤。',
  '重要：所有会修改系统的操作都必须先向用户说明影响，并在用户明确同意后带上 confirm: true；不带 confirm 会被拒绝。',
  'BIOS 设置无法从 Windows 内写入，本工具只做诊断与重启进入固件设置，不会修改固件。',
].join('');

export function apply(ctx) {
  ctx.effect(() => ctx.connection.fetch.register({
    path: ROUTE,
    methods: ['POST'],
    requestBody: 'buffered',
    async fetch(request) {
      try {
        const body = await request.text();
        if (body.length > MAX_BODY) throw new Error('请求内容过大。');
        let input = {};
        try {
          input = body ? JSON.parse(body) : {};
        } catch {
          throw new Error('请求格式无效。');
        }
        const data = await handle(input, ctx);
        return Response.json({ ok: true, data }, { headers: NO_STORE });
      } catch (error) {
        return Response.json(
          { ok: false, error: error?.message || '操作失败' },
          { status: 400, headers: NO_STORE },
        );
      }
    },
  }));

  ctx.effect(() => ctx.tools.register({
    name: 'computer_optimizer',
    description: TOOL_DESCRIPTION,
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['action'],
      properties: {
        action: { type: 'string', enum: TOOL_ACTIONS },
        confirm: {
          type: 'boolean',
          description: '修改系统前必须由用户明确同意后设为 true；读取类操作不需要。',
        },
        targets: {
          type: 'array',
          items: { type: 'string' },
          description: 'clean_cache 要清理的目标 id，来自 scan_cache 结果的 targets[].id。',
        },
        ids: {
          type: 'array',
          items: { type: 'string' },
          description: 'clean_registry 要删除的条目 id，来自 scan_registry 结果。',
        },
        id: {
          type: 'string',
          description: 'set_startup / set_tweak / uninstall_app 的目标 id。',
        },        enabled: {
          type: 'boolean',
          description: 'set_startup / set_tweak 中 true 为启用，false 为禁用。',
        },
        mode: {
          type: 'string',
          enum: ['interactive', 'quiet'],
          description: 'uninstall_app 的卸载模式；默认 interactive，quiet 仅在程序提供静默卸载命令时可用。',
        },
        pid: {
          type: 'integer',
          description: 'end_process 要结束的进程 ID，来自 list_processes 结果。',
        },
        kind: {
          type: 'string',
          enum: ['cpu', 'disk', 'memory'],
          description: 'run_benchmark 的评测类型。',
        },
        steps: {
          type: 'array',
          items: { type: 'object', additionalProperties: true },
          description: 'ai_apply 要执行的步骤数组，来自 ai_plan 结果的 steps（只保留 action 与 params）。',
        },
      },
    },
    output: {
      schema: { type: 'object' },
      render: (_, value) => [{ type: 'text', text: JSON.stringify(value) }],
    },
    execute: async input => {
      const meta = TOOL_MAP[input.action];
      if (!meta) throw new Error(`未知操作：${input.action}`);
      for (const field of meta.needs || []) {
        const value = input[field];
        if (value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length)) {
          throw new Error(`操作 ${input.action} 缺少参数 ${field}。`);
        }
      }
      if (meta.mutating && input.confirm !== true) {
        throw new Error(`操作 ${input.action} 会修改系统。请先向用户说明影响，得到明确同意后再带上 confirm: true。`);
      }
      return handle({ ...input, action: meta.action }, ctx);
    },
  }));

  // Touch the catalog once so a broken target table fails at activation, not in the UI.
  targetCatalog();

  // Remove leftovers from an interrupted run (older than one hour).
  if (IS_WINDOWS) cleanupRunDir().catch(() => {});
}
