/**
 * AI optimization mode.
 *
 * The model only ever sees a compact, read-only snapshot, and it may only
 * propose steps from the whitelist below. Every step is validated against the
 * live catalogs on the host, and nothing runs until the user confirms.
 */
import { overview } from './system.js';
import { scanCache, targetCatalog, cleanCache } from './cache.js';
import { scanStartup, setStartup } from './startup.js';
import { probeTweaks, setTweak } from './tweaks.js';
import { listProcesses } from './processes.js';
import { listAdapters, flushDns } from './network.js';
import { benchHistory } from './perf.js';
import { cleanMemory } from './system.js';

const MAX_STEPS = 4;
const MAX_APPLY = 12;
const MODEL_TIMEOUT_MS = 90000;

function formatBytes(value) {
  const bytes = Number(value) || 0;
  if (bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let next = bytes;
  let index = 0;
  while (next >= 1024 && index < units.length - 1) {
    next /= 1024;
    index += 1;
  }
  return `${next >= 100 ? next.toFixed(0) : next.toFixed(1)} ${units[index]}`;
}

/**
 * The star map: every optimization item this plugin can act on, with the state
 * the page needs to draw and toggle it. Read-only.
 */
export async function aiMap() {
  const [cache, startup, tweaks, sys] = await Promise.allSettled([
    scanCache(), scanStartup(), probeTweaks(), overview(),
  ]);
  const cacheData = cache.status === 'fulfilled' ? cache.value : null;
  const startData = startup.status === 'fulfilled' ? startup.value : null;
  const tweakData = tweaks.status === 'fulfilled' ? tweaks.value : null;
  const system = sys.status === 'fulfilled' ? sys.value : null;

  const nodes = [];
  for (const target of cacheData?.targets || []) {
    const blocked = Boolean(target.blocked);
    const available = target.available !== false;
    nodes.push({
      key: `cache:${target.id}`,
      label: target.name,
      cluster: 'cache',
      weight: Number(target.bytes) || 0,
      state: blocked ? 'blocked' : available ? 'ready' : 'blocked',
      admin: Boolean(target.admin),
      hint: [
        formatBytes(target.bytes),
        blocked ? `占用中：${target.blockedReason || '请先关闭相关程序'}` : '',
        target.admin ? '需要管理员权限' : '',
      ].filter(Boolean).join(' · '),
    });
  }
  for (const item of startData?.items || []) {
    nodes.push({
      key: `startup:${item.id}`,
      label: item.name,
      cluster: 'startup',
      weight: 1,
      state: item.enabled ? 'on' : 'off',
      admin: Boolean(item.requiresAdmin),
      hint: `${item.enabled ? '当前已启用' : '当前已禁用'}${item.broken ? ' · 目标已失效' : ''}`,
    });
  }
  for (const tweak of tweakData?.tweaks || []) {
    nodes.push({
      key: `tweak:${tweak.id}`,
      label: tweak.name,
      cluster: 'tweak',
      weight: 1,
      state: tweak.enabled ? 'on' : 'off',
      admin: Boolean(tweak.requiresAdmin),
      risk: tweak.risk || 'low',
      hint: `${tweak.enabled ? '当前已开启' : '当前未开启'} · ${tweak.risk === 'medium' ? '中风险' : '低风险'}`,
    });
  }
  const memoryPercent = Number(system?.memory?.percent) || 0;
  nodes.push({
    key: 'memory',
    label: '内存清理',
    cluster: 'system',
    weight: 1,
    state: 'ready',
    admin: false,
    hint: `已用 ${memoryPercent}% · 回收工作集`,
  });
  nodes.push({
    key: 'network',
    label: 'DNS 刷新',
    cluster: 'system',
    weight: 1,
    state: 'ready',
    admin: false,
    hint: '清空本机 DNS 解析缓存',
  });

  const countOf = cluster => nodes.filter(node => node.cluster === cluster).length;
  return {
    nodes,
    clusters: [
      { id: 'cache', label: '缓存', count: countOf('cache') },
      { id: 'startup', label: '启动项', count: countOf('startup') },
      { id: 'tweak', label: '优化项', count: countOf('tweak') },
      { id: 'system', label: '系统', count: countOf('system') },
    ],
    admin: Boolean(system?.admin),
    memoryPercent,
  };
}

/** Actions the model may propose. Process kills, uninstalls, registry deletes and BIOS are excluded. */
const WHITELIST = new Set(['cache.clean', 'startup.set', 'tweaks.set', 'memory.clean', 'network.flush']);

const SYSTEM_PROMPT = [
  '你是 Windows 电脑优化顾问，为「电脑优化大师」生成一份保守、可逆的优化方案。',
  '你只能从给定动作里选择，不能提出动作之外的任何操作；不能建议结束进程、卸载软件、删除注册表、修改 BIOS。',
  '动作与参数：',
  '- cache.clean：{"targets":["目标id", ...]}，目标 id 必须来自 cache.targets；只选确定安全的项。',
  '- startup.set：{"id":"自启项id","enabled":false}，只建议禁用明确不需要的自启项；默认不要启用任何项。',
  '- tweaks.set：{"id":"优化项id","enabled":true|false}，id 必须来自 tweaks。',
  '- memory.clean：{}，仅在内存占用高时使用。',
  '- network.flush：{}，仅在 DNS 解析失败或网络异常时使用。',
  '规则：最多 4 步；优先低风险、可逆、收益明确的步骤；证据不足就不要提；没有可做的事就返回空数组。',
  '只输出 JSON，不要 Markdown 代码块，不要解释性前后缀。格式：',
  '{"summary":"一句话结论","steps":[{"action":"cache.clean","params":{},"title":"简短中文标题","reason":"基于数据的理由","impact":"预期效果"}],"advice":["不建议自动执行的建议"]}',
].join('\n');

function pickModel(ctx) {
  const get = name => (typeof ctx?.get === 'function' ? ctx.get(name) : ctx?.[name]);
  const llm = get('llm');
  if (!llm?.stream) throw new Error('当前环境没有可用的大模型服务。');
  const defaults = get('agentDefaultModel');
  const selection = defaults?.currentSelection?.() || {};
  return { llm, provider: selection.provider, model: selection.model };
}

async function resolveRoute(llm, provider, model) {
  let nextProvider = provider;
  let nextModel = model;
  if (!nextProvider) {
    const providers = llm.listProviders?.() || [];
    if (!providers.length) throw new Error('没有已注册的模型提供商。');
    nextProvider = providers[0].id;
  }
  if (!nextModel) {
    const models = await llm.listModels(nextProvider);
    nextModel = models?.[0]?.id;
    if (!nextModel) throw new Error('没有可用的模型。');
  }
  return { provider: nextProvider, model: nextModel };
}

function extractJson(text) {
  const raw = String(text || '').trim();
  if (!raw) throw new Error('模型没有返回内容。');
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('模型没有返回有效的 JSON。');
  const slice = raw.slice(start, end + 1);
  try {
    return JSON.parse(slice);
  } catch {
    throw new Error('模型返回的 JSON 无法解析。');
  }
}

function clampText(value, max) {
  const text = String(value || '').trim();
  return text.length > max ? `${text.slice(0, Math.max(0, max - 1))}…` : text;
}

function numberOrNull(value) {
  const next = Number(value);
  return Number.isFinite(next) ? next : null;
}

async function buildSnapshot() {
  const [sys, startup, tweaks, processes, adapters, bench, cache] = await Promise.allSettled([
    overview(), scanStartup(), probeTweaks(), listProcesses(), listAdapters(), benchHistory(), scanCache(),
  ]);

  const system = sys.status === 'fulfilled' ? sys.value : null;
  const startData = startup.status === 'fulfilled' ? startup.value : null;
  const tweakData = tweaks.status === 'fulfilled' ? tweaks.value : null;
  const processData = processes.status === 'fulfilled' ? processes.value : null;
  const adapterData = adapters.status === 'fulfilled' ? adapters.value : null;
  const benchData = bench.status === 'fulfilled' ? bench.value : null;
  const cacheData = cache.status === 'fulfilled' ? cache.value : null;

  const memory = system?.memory || {};
  const disks = system?.disks || [];
  const systemDisk = disks.find(disk => String(disk.name || '').toUpperCase().startsWith('C:')) || disks[0] || null;

  return {
    system: {
      os: `${system?.osCaption || ''} ${system?.osBuild || ''}`.trim(),
      cpu: system?.cpuName || '',
      cores: system?.cpuCores || 0,
      threads: system?.cpuThreads || 0,
      ramGB: system ? Math.round((system.memTotal || 0) / 1073741824) : 0,
      gpu: system?.gpuName || '',
      uptimeDays: Math.floor((Number(system?.uptimeSeconds) || 0) / 86400),
      admin: Boolean(system?.admin),
      powerScheme: system?.powerScheme || '',
      secureBoot: system?.secureBoot ?? null,
      uefi: Boolean(system?.uefi),
    },
    memory: {
      percent: numberOrNull(memory.percent),
      usedGB: memory.used ? Number((memory.used / 1073741824).toFixed(1)) : null,
      totalGB: memory.total ? Number((memory.total / 1073741824).toFixed(1)) : null,
    },
    disk: systemDisk
      ? {
          freeGB: Number((systemDisk.free / 1073741824).toFixed(1)),
          totalGB: Number((systemDisk.total / 1073741824).toFixed(1)),
          freePercent: systemDisk.total ? Math.round((systemDisk.free / systemDisk.total) * 100) : null,
        }
      : null,
    cache: {
      totalGB: cacheData ? Number((cacheData.total / 1073741824).toFixed(1)) : null,
      targets: (cacheData?.targets || [])
        .filter(item => item.available)
        .slice(0, 20)
        .map(item => ({
          id: item.id,
          label: item.label,
          gb: Number(((Number(item.bytes) || 0) / 1073741824).toFixed(2)),
          admin: Boolean(item.admin),
          blocked: Boolean(item.blocked),
          defaultOn: Boolean(item.defaultOn),
        })),
    },
    startup: {
      enabled: Number(startData?.enabled) || 0,
      items: (startData?.items || [])
        .filter(item => item.enabled)
        .slice(0, 15)
        .map(item => ({ id: item.id, name: item.name, source: item.source })),
    },
    tweaks: (tweakData?.tweaks || []).map(item => ({
      id: item.id,
      label: item.label,
      enabled: Boolean(item.enabled),
      risk: item.risk || 'low',
      requiresAdmin: Boolean(item.requiresAdmin),
    })),
    processes: (processData?.items || [])
      .slice(0, 12)
      .map(item => ({ name: item.name, cpu: item.cpu, memoryMB: Math.round(item.memory / 1048576) })),
    network: {
      adapters: (adapterData?.adapters || []).map(item => ({ name: item.name, status: item.status })),
    },
    bench: {
      cpu: benchData?.cpu ? { single: benchData.cpu.singleOps, multi: benchData.cpu.multiOps } : null,
      disk: benchData?.disk ? { write: benchData.disk.writeMBs, read: benchData.disk.readMBs } : null,
      memory: benchData?.memory ? { gbps: benchData.memory.memoryGBs } : null,
    },
    // Static catalog so the model can only name real targets.
  };
}

function sanitizePlan(raw, snapshot) {
  const cacheTargets = snapshot.cache.targets || [];
  const cacheIds = new Set(cacheTargets.map(item => item.id));
  const startupIds = new Set((snapshot.startup.items || []).map(item => item.id));
  const tweakIds = new Set((snapshot.tweaks || []).map(item => item.id));
  const tweakById = new Map((snapshot.tweaks || []).map(item => [item.id, item]));
  const targetById = new Map(cacheTargets.map(item => [item.id, item]));

  const steps = [];
  for (const entry of Array.isArray(raw.steps) ? raw.steps : []) {
    if (steps.length >= MAX_STEPS) break;
    const action = String(entry?.action || '');
    if (!WHITELIST.has(action)) continue;
    const params = entry?.params && typeof entry.params === 'object' ? entry.params : {};
    let key = '';
    let risk = 'low';

    if (action === 'cache.clean') {
      const targets = (Array.isArray(params.targets) ? params.targets : []).map(String).filter(id => cacheIds.has(id));
      if (!targets.length) continue;
      key = `cache:${targets.sort().join(',')}`;
      risk = targets.some(id => targetById.get(id)?.admin) ? 'medium' : 'low';
      steps.push({ action, params: { targets }, title: clampText(entry.title, 40) || '清理缓存', reason: clampText(entry.reason, 240), impact: clampText(entry.impact, 120), risk });
    } else if (action === 'startup.set') {
      const id = String(params.id || '');
      const enabled = params.enabled;
      if (!startupIds.has(id) || typeof enabled !== 'boolean') continue;
      if (enabled) continue; // Never let the model re-enable entries.
      key = `startup:${id}`;
      steps.push({ action, params: { id, enabled: false }, title: clampText(entry.title, 40) || '禁用自启项', reason: clampText(entry.reason, 240), impact: clampText(entry.impact, 120), risk: 'low' });
    } else if (action === 'tweaks.set') {
      const id = String(params.id || '');
      const enabled = params.enabled;
      const tweak = tweakById.get(id);
      if (!tweak || typeof enabled !== 'boolean') continue;
      key = `tweak:${id}`;
      steps.push({
        action,
        params: { id, enabled },
        title: clampText(entry.title, 40) || tweak.label,
        reason: clampText(entry.reason, 240),
        impact: clampText(entry.impact, 120),
        risk: tweak.risk || 'low',
        requiresAdmin: Boolean(tweak.requiresAdmin),
      });
    } else if (action === 'memory.clean') {
      key = 'memory';
      steps.push({ action, params: {}, title: clampText(entry.title, 40) || '释放内存', reason: clampText(entry.reason, 240), impact: clampText(entry.impact, 120), risk: 'low' });
    } else if (action === 'network.flush') {
      key = 'network';
      steps.push({ action, params: {}, title: clampText(entry.title, 40) || '刷新 DNS 缓存', reason: clampText(entry.reason, 240), impact: clampText(entry.impact, 120), risk: 'low' });
    }
  }

  // Drop duplicates that survive the whitelist pass.
  const unique = [];
  const keys = new Set();
  for (const step of steps) {
    const key = step.action === 'cache.clean'
      ? `cache:${step.params.targets.join(',')}`
      : step.action === 'startup.set'
        ? `startup:${step.params.id}`
        : step.action === 'tweaks.set'
          ? `tweak:${step.params.id}`
          : step.action;
    if (keys.has(key)) continue;
    keys.add(key);
    unique.push(step);
  }
  return unique.slice(0, MAX_STEPS);
}

export async function aiPlan(ctx) {
  const { llm, provider, model } = pickModel(ctx);
  const route = await resolveRoute(llm, provider, model);
  const snapshot = await buildSnapshot();
  const prompt = [
    '这是本机的只读状态快照（JSON）：',
    JSON.stringify(snapshot, null, 0),
    '请给出优化方案。',
  ].join('\n');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), MODEL_TIMEOUT_MS);
  let text = '';
  try {
    const chunks = llm.stream({
      provider: route.provider,
      model: route.model,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: [{ type: 'text', text: prompt }] }],
      temperature: 0.2,
      maxTokens: 6000,
      signal: controller.signal,
    });
    for await (const chunk of chunks) {
      if (chunk.type === 'text-delta') text += chunk.text;
      else if (chunk.type === 'finish') {
        if (chunk.reason?.kind === 'aborted') throw new Error('模型调用超时或被取消。');
        if (chunk.reason?.kind === 'error') throw new Error(chunk.reason.failure?.message || '模型调用失败。');
      }
    }
  } catch (error) {
    if (/incomplete|length/i.test(String(error?.message || ''))) {
      throw new Error('模型输出被长度上限截断，请重试一次。');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }

  const parsed = extractJson(text);
  const steps = sanitizePlan(parsed || {}, snapshot);
  const advice = (Array.isArray(parsed?.advice) ? parsed.advice : [])
    .map(item => clampText(item, 200))
    .filter(Boolean)
    .slice(0, 5);

  return {
    at: new Date().toISOString(),
    provider: route.provider,
    model: route.model,
    summary: clampText(parsed?.summary, 300) || '没有需要执行的优化步骤。',
    steps,
    advice,
    snapshot: {
      healthHint: snapshot.disk ? `C: 剩余 ${snapshot.disk.freePercent}%` : '',
      memoryPercent: snapshot.memory.percent,
      startupEnabled: snapshot.startup.enabled,
      junkGB: snapshot.cache.totalGB,
    },
  };
}

export async function aiApply(requested) {
  const steps = Array.isArray(requested) ? requested.slice(0, MAX_APPLY) : [];
  if (!steps.length) throw new Error('没有选择要执行的步骤。');
  if (Array.isArray(requested) && requested.length > MAX_APPLY) {
    throw new Error(`一次最多执行 ${MAX_APPLY} 个步骤。`);
  }

  const [startup, tweaks, catalog] = await Promise.all([scanStartup(), probeTweaks(), Promise.resolve(targetCatalog())]);
  const cacheIds = new Set(catalog.map(item => item.id));
  const startupById = new Map((startup.items || []).map(item => [item.id, item]));
  const tweakById = new Map((tweaks.tweaks || []).map(item => [item.id, item]));

  const results = [];
  for (const step of steps) {
    const action = String(step?.action || '');
    const params = step?.params && typeof step.params === 'object' ? step.params : {};
    try {
      if (action === 'cache.clean') {
        const targets = (Array.isArray(params.targets) ? params.targets : []).map(String).filter(id => cacheIds.has(id));
        if (!targets.length) throw new Error('缓存目标无效。');
        const result = await cleanCache(targets);
        results.push({ action, ok: true, message: `释放 ${(result.freed / 1073741824).toFixed(2)} GB，跳过 ${result.skipped} 项`, freed: result.freed });
      } else if (action === 'startup.set') {
        const item = startupById.get(String(params.id || ''));
        if (!item) throw new Error('自启项不存在。');
        if (params.enabled === true && !item.enabled) {
          // Allowed by design (the model never proposes it), but still valid.
        }
        const result = await setStartup(item.id, Boolean(params.enabled));
        results.push({ action, ok: true, message: `${item.name} 已${params.enabled ? '启用' : '禁用'}${result.changed ? '' : '（状态未变化）'}`, id: item.id });
      } else if (action === 'tweaks.set') {
        const item = tweakById.get(String(params.id || ''));
        if (!item) throw new Error('优化项不存在。');
        await setTweak(item.id, Boolean(params.enabled));
        results.push({ action, ok: true, message: `${item.label} 已${params.enabled ? '开启' : '关闭'}`, id: item.id });      } else if (action === 'memory.clean') {
        const result = await cleanMemory();
        results.push({ action, ok: true, message: `释放 ${(result.freed / 1073741824).toFixed(2)} GB 工作集`, freed: result.freed });
      } else if (action === 'network.flush') {
        await flushDns();
        results.push({ action, ok: true, message: 'DNS 缓存已刷新' });
      } else {
        throw new Error(`动作不在允许列表内：${action}`);
      }
    } catch (error) {
      results.push({ action, ok: false, message: error?.message || '执行失败' });
    }
  }
  return { applied: results.filter(item => item.ok).length, results };
}
