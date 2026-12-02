window.__ModuleLoader__.load({
  id: '@local/computer-optimizer',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const NS = 'computer-optimizer';

    const CSS = `
.dco{height:100%;overflow:auto;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:13.5px;line-height:1.55;font-family:"PingFang SC","HarmonyOS Sans SC","Microsoft YaHei",system-ui,sans-serif}
.dco *{box-sizing:border-box}
.dco button,.dco input{font:inherit}
.dco button{cursor:pointer;color:inherit}
.dco button:disabled{cursor:not-allowed;opacity:.45}
.dco button:focus-visible,.dco input:focus-visible,.dco-dialog :focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dco-head{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:16px 24px 12px;padding-left:calc(24px + var(--dsh-frame-leading-clearance,0px))}
.dco-brand{display:flex;align-items:center;gap:11px;min-width:0}
.dco-mark{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:linear-gradient(150deg,#1f8a70,#2fbfa0 60%,#63d9b6);color:#04231c;flex:none}
.dco-title{font-size:16px;font-weight:650;letter-spacing:-.2px;line-height:1.25}
.dco-sub{font-size:11.5px;color:var(--dsw-alias-label-secondary);line-height:1.4}
.dco-head-right{display:flex;align-items:center;gap:8px;flex:none}
.dco-chip{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 9px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.dco-chip-a{color:var(--dsw-alias-state-success-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 40%,transparent)}
.dco-chip-w{color:var(--dsw-alias-state-warn-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 45%,transparent)}
.dco-tabs{display:flex;gap:2px;padding:0 20px;border-bottom:1px solid var(--dsw-alias-border-l1);overflow-x:auto;scrollbar-width:none}
.dco-tabs::-webkit-scrollbar{display:none}
.dco-tab{display:inline-flex;align-items:center;gap:6px;padding:10px 11px 9px;border:0;background:none;border-bottom:2px solid transparent;color:var(--dsw-alias-label-secondary);white-space:nowrap;font-size:12.5px}
.dco-tab:hover{color:var(--dsw-alias-label-primary)}
.dco-tab[aria-selected="true"]{color:var(--dsw-alias-label-primary);border-bottom-color:var(--dsw-alias-brand-primary);font-weight:600}
.dco-body{max-width:1180px;margin:0 auto;padding:18px 24px 48px}
.dco-notice{margin-bottom:14px;padding:10px 13px;border-radius:9px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);font-size:12.5px;display:flex;gap:9px;align-items:flex-start}
.dco-notice.error{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 45%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-state-error-primary)}
.dco-notice.ok{border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 40%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 7%,var(--dsw-alias-bg-layer-1))}
.dco-notice>.dco-grow{flex:1;min-width:0;overflow-wrap:anywhere}
.dco-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.dco-grid-3{grid-template-columns:repeat(3,minmax(0,1fr))}
.dco-card{border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);padding:14px 16px;min-width:0}
.dco-stat{display:flex;gap:12px;align-items:center}
.dco-stat-main{min-width:0;flex:1}
.dco-stat-label{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin-bottom:3px}
.dco-stat-value{font-size:19px;font-weight:650;letter-spacing:-.4px;font-variant-numeric:tabular-nums;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dco-stat-foot{font-size:11px;color:var(--dsw-alias-label-secondary);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dco-ring{position:relative;width:58px;height:58px;flex:none;display:grid;place-items:center}
.dco-ring-label{position:absolute;font-size:11.5px;font-weight:650;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary)}
.dco-proc-bar{width:90px;height:5px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);overflow:hidden;flex:none}
.dco-section-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:9px}
.dco-h2{font-size:13.5px;font-weight:650;margin:0}
.dco-hint{font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.dco-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.dco-toolbar>.dco-grow{flex:1;min-width:8px}
.dco-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:31px;padding:0 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);font-size:12.5px;white-space:nowrap;transition:background .12s,border-color .12s}
.dco-btn:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l2)}
.dco-btn.primary{background:var(--dsw-alias-brand-primary);border-color:transparent;color:var(--dsw-alias-label-primary-foreground,#fff);font-weight:600}
.dco-btn.primary:hover:not(:disabled){filter:brightness(1.06);background:var(--dsw-alias-brand-primary)}
.dco-btn.danger{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 42%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 6%,var(--dsw-alias-bg-layer-1))}
.dco-btn.ghost{border-color:transparent;background:transparent}
.dco-btn.sm{min-height:27px;padding:0 9px;font-size:11.5px;border-radius:7px}
.dco-list{border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);overflow:hidden}
.dco-row{display:flex;align-items:center;gap:12px;padding:11px 14px;border-top:.5px solid var(--dsw-alias-border-l1)}
.dco-row:first-child{border-top:0}
.dco-row:hover{background:color-mix(in srgb,var(--dsw-alias-bg-layer-2) 55%,transparent)}
.dco-row-main{flex:1;min-width:0}
.dco-row-title{display:flex;align-items:center;gap:7px;min-width:0;flex-wrap:wrap}
.dco-row-name{font-size:13px;font-weight:550;overflow-wrap:anywhere}
.dco-row-desc{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin-top:2px;overflow-wrap:anywhere}
.dco-mono{font-family:"Cascadia Mono","JetBrains Mono",Consolas,monospace;font-size:10.5px;color:var(--dsw-alias-label-tertiary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
.dco-mono-wrap{white-space:normal;overflow-wrap:anywhere;word-break:break-all}
.dco-count{min-width:58px;text-align:right}
.dco-row-side{flex:none;display:flex;align-items:center;gap:10px}
.dco-size{font-variant-numeric:tabular-nums;font-size:12px;color:var(--dsw-alias-label-secondary);white-space:nowrap;min-width:56px;text-align:right}
.dco-badge{display:inline-flex;align-items:center;height:18px;padding:0 7px;border-radius:999px;font-size:10px;border:1px solid transparent;white-space:nowrap;line-height:1}
.dco-badge.low{color:var(--dsw-alias-state-success-primary);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 11%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 28%,transparent)}
.dco-badge.medium{color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 12%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 30%,transparent)}
.dco-badge.high{color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 30%,transparent)}
.dco-badge.muted{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l1)}
.dco-check{width:15px;height:15px;accent-color:var(--dsw-alias-brand-primary);margin:0 1px 0 0;flex:none;cursor:pointer}
.dco-switch{position:relative;width:36px;height:21px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);background:color-mix(in srgb,var(--dsw-alias-label-primary) 12%,transparent);padding:0;flex:none;transition:background .15s,border-color .15s}
.dco-switch::after{content:'';position:absolute;top:2px;left:2px;width:15px;height:15px;border-radius:50%;background:var(--dsw-alias-label-secondary);transition:transform .15s,background .15s}
.dco-switch[aria-checked="true"]{background:var(--dsw-alias-brand-primary);border-color:transparent}
.dco-switch[aria-checked="true"]::after{transform:translateX(15px);background:#fff}
.dco-input{height:31px;padding:0 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);min-width:0}
.dco-input::placeholder{color:var(--dsw-alias-label-tertiary)}
.dco-search{flex:1;max-width:340px}
.dco-empty{padding:30px 18px;text-align:center;color:var(--dsw-alias-label-secondary);font-size:12.5px}
.dco-empty svg{opacity:.55;margin-bottom:8px}
.dco-skeleton{padding:16px;color:var(--dsw-alias-label-secondary);font-size:12.5px;display:flex;align-items:center;gap:9px}
.dco-spinner{width:13px;height:13px;border-radius:50%;border:2px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-brand-primary);animation:dco-spin .7s linear infinite;flex:none}
@keyframes dco-spin{to{transform:rotate(360deg)}}
.dco-kv{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 26px}
.dco-kv-row{display:flex;justify-content:space-between;gap:14px;padding:8px 0;border-bottom:1px dashed var(--dsw-alias-border-l1);font-size:12.5px;min-width:0}
.dco-kv-row:last-child{border-bottom:0}
.dco-kv-key{color:var(--dsw-alias-label-secondary);flex:none}
.dco-kv-val{text-align:right;min-width:0;overflow-wrap:anywhere}
.dco-cols{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:14px;align-items:start}
.dco-tip{display:flex;gap:9px;align-items:flex-start;padding:10px 12px;border-radius:9px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.5}
.dco-tip svg{flex:none;margin-top:1px;color:var(--dsw-alias-state-warn-primary)}
.dco-tip.ok svg{color:var(--dsw-alias-state-success-primary)}
.dco-cat{display:flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);font-size:12px}
.dco-cat b{font-variant-numeric:tabular-nums}
.dco-cat-group{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}
.dco-group-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;background:var(--dsw-alias-bg-layer-2);font-size:12px;font-weight:600;border-top:1px solid var(--dsw-alias-border-l1)}
.dco-dialog{padding:0;border:1px solid var(--dsw-alias-border-l2);border-radius:14px;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);width:min(540px,92vw);max-height:86vh;box-shadow:0 24px 60px -20px rgba(0,0,0,.5)}
.dco-dialog::backdrop{background:rgba(8,12,16,.46);backdrop-filter:blur(2px)}
.dco-dialog-form{display:flex;flex-direction:column;max-height:86vh}
.dco-dialog-head{padding:16px 20px 0;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dco-dialog-title{font-size:15px;font-weight:650;margin:0}
.dco-dialog-body{padding:8px 20px 4px;overflow:auto;font-size:12.5px;color:var(--dsw-alias-label-secondary);line-height:1.65;overflow-wrap:anywhere}
.dco-dialog-note{margin-top:10px;padding:9px 11px;border-radius:8px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);font-size:11.5px}
.dco-dialog-foot{display:flex;justify-content:flex-end;gap:8px;padding:14px 20px 18px}
.dco-reco{display:flex;gap:10px;padding:11px 13px;border-top:1px solid var(--dsw-alias-border-l1)}
.dco-reco:first-child{border-top:0}
.dco-reco-dot{width:7px;height:7px;border-radius:50%;margin-top:7px;flex:none;background:var(--dsw-alias-state-idle-primary)}
.dco-reco.warn .dco-reco-dot{background:var(--dsw-alias-state-warn-primary)}
.dco-reco.info .dco-reco-dot{background:var(--dsw-alias-brand-primary)}
.dco-reco.ok .dco-reco-dot{background:var(--dsw-alias-state-success-primary)}
.dco-reco-title{font-size:12.5px;font-weight:600}
.dco-reco-body{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin-top:2px}
.dco-reco-action{display:inline-flex;margin-top:5px;font-family:"Cascadia Mono",Consolas,monospace;font-size:10.5px;color:var(--dsw-alias-label-tertiary);background:var(--dsw-alias-bg-layer-2);border-radius:5px;padding:2px 6px;overflow-wrap:anywhere}
.dco-proc{display:flex;align-items:center;gap:10px;padding:7px 0;border-top:1px dashed var(--dsw-alias-border-l1);font-size:12px}
.dco-proc:first-child{border-top:0}
.dco-proc-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dco-proc-bar{width:90px;height:5px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);overflow:hidden;flex:none}
.dco-proc-bar>i{display:block;height:100%;background:var(--dsw-alias-brand-primary);border-radius:999px}
.dco-section{margin-top:22px}
.dco-footer{display:flex;justify-content:space-between;gap:12px;margin-top:18px;font-size:11px;color:var(--dsw-alias-label-tertiary);flex-wrap:wrap}
.dco-health-hero{display:flex;align-items:center;gap:20px;padding:18px;border:1px solid var(--dsw-alias-border-l1);border-radius:14px;background:var(--dsw-alias-bg-layer-1);margin-bottom:14px;flex-wrap:wrap}
.dco-health-grade{font-size:19px;font-weight:700;line-height:1.25}
.dco-health-sub{font-size:11.5px;color:var(--dsw-alias-label-tertiary);margin-top:3px}
.dco-cat-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:16px}
.dco-cat-card{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:10px 12px;background:var(--dsw-alias-bg-layer-1)}
.dco-cat-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.dco-cat-head b{color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums;font-size:12.5px}
.dco-cat-summary{font-size:11px;color:var(--dsw-alias-label-tertiary);margin-top:7px;line-height:1.45}
.dco-meter{height:4px;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 10%,transparent);overflow:hidden;margin-top:8px}
.dco-meter>i{display:block;height:100%;border-radius:999px;background:var(--dsw-alias-brand-primary)}
.dco-meter.warn>i{background:var(--dsw-alias-state-warn-primary)}
.dco-meter.bad>i{background:var(--dsw-alias-state-error-primary)}
.dco-find{display:flex;gap:11px;padding:11px 14px;border-top:.5px solid var(--dsw-alias-border-l1);align-items:flex-start}
.dco-find:first-child{border-top:0}
.dco-find-dot{width:7px;height:7px;border-radius:50%;flex:none;margin-top:6px;background:var(--dsw-alias-state-idle-primary)}
.dco-find.critical .dco-find-dot{background:var(--dsw-alias-state-error-primary)}
.dco-find.warn .dco-find-dot{background:var(--dsw-alias-state-warn-primary)}
.dco-find.info .dco-find-dot{background:var(--dsw-alias-brand-primary)}
.dco-find-title{font-size:12.5px;font-weight:600}
.dco-find-detail{font-size:11.5px;color:var(--dsw-alias-label-tertiary);line-height:1.5;margin-top:2px}
.dco-num{font-variant-numeric:tabular-nums;text-align:right;flex:none}
.dco-proc-name{font-weight:600;font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dco-proc-meta{font-size:10.5px;color:var(--dsw-alias-label-tertiary);margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dco-perf-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.dco-perf-card{display:flex;flex-direction:column;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);padding:14px}
.dco-perf-title{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:650;margin-bottom:8px}
.dco-perf-metric{display:flex;justify-content:space-between;gap:10px;font-size:11.5px;padding:4px 0;border-top:1px dashed var(--dsw-alias-border-l1)}
.dco-perf-metric:first-of-type{border-top:0}
.dco-perf-metric span:last-child{font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary);font-weight:600}
.dco-perf-delta{font-size:10.5px;color:var(--dsw-alias-label-tertiary);margin-top:6px}
.dco-proc-head{display:flex;align-items:center;gap:10px;padding:0 14px 6px;font-size:10.5px;color:var(--dsw-alias-label-tertiary)}
.dco-proc-head>span:first-child{flex:1}
.dco-check{margin-top:2px;accent-color:var(--dsw-alias-brand-primary);flex:none}
.dco-nebula{position:relative;height:440px;border-radius:14px;overflow:hidden;border:1px solid #1b2433;background:#04060b;margin-bottom:14px;box-shadow:inset 0 0 80px rgba(70,110,200,.08)}
.dco-nebula canvas{display:block;width:100%;height:440px}
.dco-nebula-top{position:absolute;left:18px;right:18px;top:16px;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;pointer-events:none}
.dco-nebula-top>*{pointer-events:auto}
.dco-nebula-title{font-size:16px;font-weight:700;color:#eaf1ff;letter-spacing:.02em}
.dco-nebula-sub{font-size:11px;color:#8ea0bf;margin-top:3px;max-width:520px;line-height:1.5}
.dco-nebula-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}
.dco-nebula .dco-btn{background:rgba(16,24,38,.78);border-color:rgba(120,150,200,.35);color:#dbe6ff}
.dco-nebula .dco-btn:hover:not(:disabled){background:rgba(26,38,58,.9);border-color:rgba(140,175,230,.55)}
.dco-nebula .dco-btn.primary{background:#ff8a3d;border-color:transparent;color:#140a02;font-weight:700}
.dco-nebula .dco-btn.primary:hover:not(:disabled){background:#ff9a55}
.dco-nebula .dco-btn:disabled{opacity:.4}
.dco-nebula-hint{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);font-size:11px;color:#7f93b5;background:rgba(6,10,18,.7);border:1px solid rgba(90,115,160,.25);padding:6px 12px;border-radius:999px;white-space:nowrap;max-width:calc(100% - 32px);overflow:hidden;text-overflow:ellipsis}
.dco-nebula-legend{position:absolute;left:18px;bottom:16px;display:flex;gap:14px;font-size:10.5px;color:#8ea0bf;flex-wrap:wrap;max-width:60%}
.dco-nebula-legend i{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:5px}
.dco-nebula-tip{position:absolute;z-index:3;pointer-events:none;min-width:150px;max-width:260px;padding:8px 10px;border-radius:9px;background:rgba(9,14,24,.94);border:1px solid rgba(110,140,190,.35);color:#dfe8f8;font-size:11px;line-height:1.5;box-shadow:0 10px 30px rgba(0,0,0,.5);transform:translate(-50%,-118%)}
.dco-nebula-tip b{display:block;font-size:12px;color:#fff;margin-bottom:2px}
.dco-nebula-tip span{color:#93a6c5;display:block;font-size:10.5px}
.dco-nebula-status{position:absolute;right:18px;bottom:16px;font-size:10.5px;color:#8ea0bf}
.dco-nebula-loading{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#9fb4d8;font-size:12px;gap:8px}
.dco-net-label{display:flex;align-items:center;gap:8px;min-width:0}
@media(max-width:1100px){.dco-tabs{flex-wrap:wrap;overflow:visible}}
@media(max-width:980px){.dco-cat-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.dco-perf-grid{grid-template-columns:1fr}.dco-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.dco-grid-3{grid-template-columns:repeat(2,minmax(0,1fr))}.dco-cols{grid-template-columns:minmax(0,1fr)}.dco-kv{grid-template-columns:1fr}}
@media(max-width:620px){.dco-head{padding:14px 16px 10px;padding-left:calc(16px + var(--dsh-frame-leading-clearance,0px))}.dco-body{padding:14px 16px 40px}.dco-tabs{padding:0 12px;flex-wrap:wrap;overflow:visible}.dco-grid,.dco-grid-3,.dco-cat-grid{grid-template-columns:1fr}.dco-size{min-width:0}.dco-row-side{gap:7px}.dco-sub{display:none}.dco-row{padding:10px 12px}.dco-nebula,.dco-nebula canvas{height:360px}.dco-nebula-legend{max-width:75%}}
/* ── Sci-fi console skin ───────────────────────────────────────────── */
.dco{
  --dsw-alias-bg-base:#05080f;
  --dsw-alias-bg-layer-1:rgba(12,20,34,.78);
  --dsw-alias-bg-layer-2:rgba(22,34,54,.86);
  --dsw-alias-bg-overlay:#0a1220;
  --dsw-alias-label-primary:#e9f2ff;
  --dsw-alias-label-secondary:#93a8c6;
  --dsw-alias-label-tertiary:#7d93b3;
  --dsw-alias-label-primary-foreground:#04121c;
  --dsw-alias-border-l1:rgba(96,140,200,.20);
  --dsw-alias-border-l2:rgba(122,176,246,.34);
  --dsw-alias-brand-primary:#35e0d0;
  --dsw-alias-state-success-primary:#3ee08a;
  --dsw-alias-state-warn-primary:#ffb547;
  --dsw-alias-state-error-primary:#ff5f6d;
  --dsw-alias-state-idle-primary:#5d7290;
  position:relative;
  color:#e9f2ff;
  background-color:#05080f;
  background-image:
    radial-gradient(1100px 520px at 8% -8%, rgba(53,224,208,.10), transparent 60%),
    radial-gradient(900px 460px at 100% 0%, rgba(64,118,255,.10), transparent 55%),
    linear-gradient(rgba(92,140,204,.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(92,140,204,.045) 1px, transparent 1px);
  background-size:100% 100%,100% 100%,44px 44px,44px 44px;
  background-attachment:local,local,local,local;
  font-family:"HarmonyOS Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif;
}
.dco-head{position:relative;border-bottom:1px solid rgba(96,150,220,.18);background:linear-gradient(180deg,rgba(10,18,32,.85),rgba(5,9,17,.55));backdrop-filter:blur(10px)}
.dco-head::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:1px;background:linear-gradient(90deg,transparent,rgba(53,224,208,.65),rgba(64,150,255,.45),transparent)}
.dco-mark{background:linear-gradient(145deg,#0e5c56,#22b7a6 55%,#6ff2df);color:#02110f;box-shadow:0 0 0 1px rgba(79,236,216,.35),0 0 24px rgba(53,224,208,.28),inset 0 1px 0 rgba(255,255,255,.35)}
.dco-title{font-weight:700;letter-spacing:.02em;text-shadow:0 0 22px rgba(53,224,208,.18)}
.dco-sub{color:#7f96b8}
.dco-chip{height:25px;background:rgba(12,22,38,.75);border-color:rgba(96,150,220,.28);color:#a9c0dd;box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}
.dco-chip-a{color:#6ff2df;border-color:rgba(53,224,208,.32);background:rgba(8,42,42,.55)}
.dco-chip-w{color:#ffc46b;border-color:rgba(255,181,71,.32);background:rgba(44,32,10,.5)}
.dco-tabs{position:sticky;top:0;z-index:8;border-bottom-color:rgba(96,150,220,.16);background:rgba(6,11,20,.82);backdrop-filter:blur(12px)}
.dco-tab{color:#8298b8;letter-spacing:.01em;transition:color .15s,border-color .15s,background .15s}
.dco-tab:hover{color:#d8e8ff;background:rgba(53,224,208,.05)}
.dco-tab[aria-selected="true"]{color:#eafcff;border-bottom-color:#35e0d0;text-shadow:0 0 16px rgba(53,224,208,.45)}
.dco-body{padding-top:20px}
.dco-body>*{animation:dco-rise .28s cubic-bezier(.22,.61,.36,1) both}
@keyframes dco-rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.dco-h2{letter-spacing:.01em}
.dco-section-head{margin-bottom:10px}
.dco-hint{color:#7f96b8}
.dco-list,.dco-card,.dco-cat-card,.dco-perf-card,.dco-health-hero,.dco-reco{border-color:rgba(96,150,220,.18);background:linear-gradient(180deg,rgba(13,22,38,.92),rgba(8,14,26,.94));box-shadow:inset 0 1px 0 rgba(255,255,255,.035),0 14px 40px -28px rgba(0,0,0,.95)}
.dco-list{overflow:hidden}
.dco-row{border-top-color:rgba(96,150,220,.10)}
.dco-row:hover{background:linear-gradient(90deg,rgba(53,224,208,.07),rgba(53,224,208,.015) 40%,transparent)}
.dco-row-name{color:#e6f1ff}
.dco-row-desc{color:#8298b8}
.dco-btn{background:rgba(13,22,38,.8);border-color:rgba(96,150,220,.26);color:#d6e6ff;transition:background .15s,border-color .15s,box-shadow .15s,transform .15s}
.dco-btn:hover:not(:disabled){background:rgba(22,38,62,.92);border-color:rgba(122,196,255,.5);box-shadow:0 0 18px -6px rgba(64,150,255,.5)}
.dco-btn:active:not(:disabled){transform:translateY(1px)}
.dco-btn.primary{background:linear-gradient(135deg,#5cf2e0,#23b6d8 65%,#2f8df0);color:#03161c;border-color:transparent;font-weight:700;box-shadow:0 0 0 1px rgba(92,242,224,.35),0 10px 26px -12px rgba(35,182,216,.65)}
.dco-btn.primary:hover:not(:disabled){filter:brightness(1.05);box-shadow:0 0 0 1px rgba(92,242,224,.55),0 12px 30px -10px rgba(35,182,216,.8)}
.dco-btn.danger{color:#ff8b95;border-color:rgba(255,95,109,.38);background:rgba(46,14,20,.55)}
.dco-btn.ghost{border-color:transparent;background:transparent;color:#9fb6d6}
.dco-input{background:rgba(6,11,20,.9);border-color:rgba(96,150,220,.26);color:#e6f1ff;box-shadow:inset 0 1px 0 rgba(255,255,255,.03)}
.dco-input:focus{outline:none;border-color:rgba(92,242,224,.55);box-shadow:0 0 0 3px rgba(53,224,208,.12)}
.dco-input::placeholder{color:#5f7494}
.dco-badge.low{color:#7dffd8;background:rgba(20,90,80,.35);border-color:rgba(62,230,212,.3)}
.dco-badge.medium{color:#ffd08a;background:rgba(80,56,14,.4);border-color:rgba(255,181,71,.32)}
.dco-badge.high{color:#ff9aa2;background:rgba(80,20,28,.42);border-color:rgba(255,95,109,.34)}
.dco-badge.muted{color:#9fb6d6;background:rgba(20,32,52,.7);border-color:rgba(96,150,220,.22)}
.dco-meter{background:rgba(96,150,220,.16)}
.dco-meter>i{background:linear-gradient(90deg,#2ed9c8,#4096ff)}
.dco-meter.warn>i{background:linear-gradient(90deg,#ffb547,#ff8b3d)}
.dco-meter.bad>i{background:linear-gradient(90deg,#ff5f6d,#ff2d55)}
.dco-kv-key{color:#7f96b8}
.dco-kv-row{border-bottom-color:rgba(96,150,220,.12)}
.dco-tip{background:rgba(12,22,38,.72);border-color:rgba(96,150,220,.20);color:#a7bcd9}
.dco-tip svg{color:#ffb547}
.dco-tip.ok{background:rgba(8,34,32,.5);border-color:rgba(62,230,212,.22)}
.dco-tip.ok svg{color:#5cf2e0}
.dco-notice{background:rgba(12,22,38,.9);border-color:rgba(96,150,220,.24);box-shadow:0 10px 30px -22px #000}
.dco-notice.error{border-color:rgba(255,95,109,.4);background:rgba(38,12,18,.7)}
.dco-stat-value,.dco-num,.dco-size,.dco-perf-metric span:last-child,.dco-ring-label{font-family:"Cascadia Mono","JetBrains Mono",Consolas,monospace;font-variant-numeric:tabular-nums}
.dco-stat-value{color:#f2fbff;text-shadow:0 0 20px rgba(53,224,208,.16)}
.dco-stat-label{color:#7f96b8;letter-spacing:.06em;text-transform:uppercase;font-size:10px}
.dco-stat-foot{color:#8298b8}
.dco-dialog{background:linear-gradient(180deg,#0b1526,#070d18);border-color:rgba(122,196,255,.35);box-shadow:0 30px 80px -24px #000,0 0 0 1px rgba(53,224,208,.12),0 0 60px -30px rgba(53,224,208,.35)}
.dco-dialog::backdrop{background:rgba(2,5,10,.68);backdrop-filter:blur(4px)}
.dco-dialog-title{color:#eafcff}
.dco-dialog-body{color:#a7bcd9}
.dco-dialog-note{background:rgba(6,12,22,.8);border-color:rgba(96,150,220,.22);color:#a7bcd9}
.dco-dialog-foot{border-top:1px solid rgba(96,150,220,.12)}
.dco-footer{color:#7a8fae}
.dco-empty{color:#7f96b8}
.dco-skeleton{color:#7f96b8}
.dco-spinner{border-color:rgba(96,150,220,.22);border-top-color:#35e0d0}
.dco-nebula{border-color:rgba(96,150,220,.22);box-shadow:inset 0 0 90px rgba(53,224,208,.05),0 20px 60px -40px #000}
.dco-nebula .dco-btn{background:rgba(10,18,32,.8);border-color:rgba(96,150,220,.32);color:#d6e6ff}
.dco-nebula .dco-btn.primary{background:linear-gradient(135deg,#ffb46b,#ff7a3d);color:#1a0b02;border-color:transparent;box-shadow:0 0 0 1px rgba(255,150,80,.4),0 10px 28px -14px rgba(255,122,61,.8)}
.dco-switch{border-color:rgba(96,150,220,.3);background:rgba(30,46,70,.7)}
.dco-switch[aria-checked="true"]{background:linear-gradient(90deg,#23b6d8,#35e0d0);box-shadow:0 0 16px -2px rgba(53,224,208,.55)}
.dco-proc-bar{background:rgba(96,150,220,.14)}
.dco-proc-bar>i{background:linear-gradient(90deg,#2ed9c8,#4096ff)}
.dco::-webkit-scrollbar{width:9px;height:9px}
.dco::-webkit-scrollbar-thumb{background:rgba(96,150,220,.28);border-radius:8px;border:2px solid #05080f}
.dco::-webkit-scrollbar-thumb:hover{background:rgba(96,150,220,.45)}
.dco::-webkit-scrollbar-track{background:transparent}
.dco-tab:focus-visible,.dco-switch:focus-visible,.dco-row input:focus-visible,.dco-btn:focus-visible{outline:2px solid rgba(92,242,224,.7);outline-offset:2px}
.dco-dialog[open]{animation:dco-pop .18s cubic-bezier(.22,.61,.36,1) both}
@keyframes dco-pop{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){.dco-body>*{animation:none}.dco-dialog[open]{animation:none}.dco *{transition:none!important}}
`;

    const POWER_HIGH = '8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c';
    const POWER_BALANCED = '381b4222-f694-41f0-9685-ff5bb260df2e';
    const POWER_SAVER = 'a1841308-3541-4fab-bc81-f71556f20b4a';

    const zh = {
      appName: '电脑优化大师',
      tagline: '垃圾清理 · 启动项 · 软件卸载 · 内存与系统优化',
      admin: '管理员权限', user: '标准用户', refresh: '刷新', refreshPage: '刷新当前页',
      loading: '正在读取…', loadFailed: '读取失败', retry: '重试', unknown: '未知', none: '暂无',
      tabOverview: '概览', tabHealth: '体检', tabAi: 'AI', tabCache: '清理', tabRegistry: '注册表', tabStartup: '启动项',
      tabApps: '卸载', tabProcess: '进程', tabNetwork: '网络', tabTweaks: '优化', tabPerf: '性能', tabBios: 'BIOS',

      ovMemory: '内存占用', ovDisk: '系统盘', ovUptime: '本次开机', ovPower: '电源方案',
      ovDevice: '设备信息', ovFindings: '体检建议', ovQuick: '快速操作',
      ovScanCache: '扫描垃圾', ovCleanMemory: '释放内存', ovCheckStartup: '检查启动项', ovOpenTweaks: '系统优化',
      ovFreeOf: '可用 {free} / {total}', ovDays: '{n} 天', ovHours: '{h} 小时 {m} 分',
      ovHealthy: '状态良好，没有发现明显问题。',
      ovSugUptime: '已经连续运行多天，重启可以释放被占用的内存与句柄。',
      ovSugDisk: '系统盘可用空间偏少，建议清理垃圾或移走大文件。',
      ovSugPower: '当前不是高性能电源方案，需要时可以切换；笔记本会因此更费电。',
      ovSugAdmin: '当前不是管理员，系统级清理与部分优化会弹出 UAC 授权窗口。',
      ovGoClean: '去清理', ovGoTune: '去优化', ovGoStartup: '去管理',
      ovOs: '操作系统', ovCpu: '处理器', ovRam: '内存', ovGpu: '显卡', ovBoard: '主板',
      ovBios: 'BIOS', ovHost: '计算机名', ovBuild: '内部版本', ovInstalled: '安装时间',
      powerHigh: '高性能', powerBalanced: '平衡', powerSaver: '节能', powerCustom: '自定义',

      cacheTitle: '垃圾清理', cacheSubtitle: '只清理下列固定位置，正在使用的文件会自动跳过。',
      cacheScan: '扫描垃圾', cacheRescan: '重新扫描', cacheScanning: '正在扫描磁盘占用…',
      cacheSelectRecommended: '选中推荐项', cacheClearSelection: '取消全选',
      cacheSelected: '已选 {n} 项 · {size}', cacheClean: '清理所选', cacheCleaning: '正在清理…',
      cacheEmpty: '没有可清理的项目', cacheTotal: '共 {size}', cacheNote: '推荐项为可安全删除的缓存；回收站与系统日志默认不勾选。“需管理员”的项目会在清理时请求一次 UAC 授权。',
      cacheRiskLow: '安全', cacheRiskMedium: '请确认', cacheRiskHigh: '高风险',
      cacheNeedAdmin: '需管理员', cacheBlocked: '需先关闭浏览器', cacheBrowserRunning: '正在运行：{names}',
      cacheTruncated: '已达到扫描时间上限', cacheFiles: '{n} 个文件',
      cacheResult: '已释放 {freed}，跳过 {skipped} 个被占用的文件', cacheFailed: '部分项目未完成',
      cacheCleanTitle: '清理所选缓存', cacheCleanConfirm: '清理',

      regTitle: '注册表清理', regSubtitle: '四类低风险无效项。每项删除前都会导出 .reg 备份，可双击还原。',
      regScan: '扫描注册表', regRescan: '重新扫描', regScanning: '正在检查注册表…', regEmpty: '没有发现无效项',
      regSelected: '已选 {n} 项', regSelectAll: '全选', regClear: '取消全选',
      regClean: '清理所选并备份', regRisky: '谨慎', regNeedAdmin: '需管理员',
      regBackup: '备份已导出到 {dir}', regDeleted: '已删除 {n} 项', regFailed: '{n} 项失败',
      regNote: '注册表清理的收益通常很有限；这里的四类项只影响显示与索引，不会删除程序文件。',
      regEmptyCategory: '无', regCleanTitle: '清理注册表项', regCleanConfirm: '删除并备份', regCleaning: '正在删除并备份…',
      close: '关闭', cacheUacNote: '其中 {n} 项需要管理员权限，清理时会请求一次 UAC 授权。',
      biosStateItem: '{label}：{state}',

      stTitle: '启动项', stSubtitle: '禁用不会删除程序，只是把条目移到优化大师的备份位置，随时可以恢复。',
      stScanning: '正在读取启动项…', stEmpty: '没有自启动项',
      stEnabled: '已启用', stDisabled: '已禁用', stNeedAdmin: '需管理员', stBroken: '目标不存在',
      stRegistry: '注册表', stFile: '启动文件夹', stDisabledBy: '由优化大师禁用',
      stNote: '系统级启动项（所有用户）的修改会弹出 UAC。计划任务不在本页范围内。',
      stEnableTitle: '启用启动项', stDisableTitle: '禁用启动项',

      appTitle: '软件卸载', appSubtitle: '打开程序自带的卸载程序，卸载过程由你确认。',
      appSearch: '搜索程序名称或发布者…', appScanning: '正在读取已安装程序…', appEmpty: '没有匹配的程序',
      appCount: '{n} 个程序', appUninstall: '卸载', appSize: '占用', appInstalled: '安装于', appVersion: '版本',
      appDialogTitle: '卸载 {name}', appDialogBody: '将启动该程序自带的卸载程序，请按提示完成卸载。优化大师不会删除任何文件。',
      appCommand: '将执行：', appConfirm: '启动卸载程序',
      appLaunched: '已启动 {name} 的卸载程序，请在它的窗口中完成操作；列表可能需要刷新。',
      appNote: '列表来自系统注册表，Windows 商店应用不在其中；部分程序会自己请求管理员权限。',

      memTitle: '内存加速', memSubtitle: '让系统回收各进程暂时不用的工作集，不会结束进程，也不会伤害数据。',
      memClean: '立即释放内存', memCleaning: '正在回收…', memUsed: '已用', memAvailable: '可用', memTotal: '总计',
      memTrimmed: '已整理 {n} 个进程', memFailed: '{n} 个进程无法访问', memFreed: '本次释放',
      memTop: '内存占用最高的进程', memTopEmpty: '释放后显示进程明细',
      memNote: '工作集回收是临时效果，系统会按需把页面重新载入；长期内存不足应关闭常驻程序或增加内存。',
      memResult: '回收完成：可用内存增加 {freed}，整理 {n} 个进程', memOf: '{used} / {total}',

      twTitle: '系统优化', twSubtitle: '所有开关都可以还原；需要管理员的项会弹出 UAC。',
      twScanning: '正在读取系统设置…', twNeedAdmin: '需管理员', twOn: '已启用', twOff: '未启用',
      twNote: '优化项直接修改系统设置，部分项需要重启资源管理器或重启系统后完全生效。',
      twRiskLow: '安全', twRiskMedium: '请确认',

      biosTitle: 'BIOS 与固件', biosSubtitle: 'Windows 无法写入 BIOS 设置；这里给出检测结果与进入固件前的检查清单。',
      biosScanning: '正在读取固件信息…', biosBoard: '主板', biosVersion: 'BIOS 版本', biosFirmware: '启动模式',
      biosUefi: 'UEFI', biosLegacy: 'Legacy / CSM', biosSecureBoot: '安全启动',
      biosEnabled: '已开启', biosDisabled: '未开启', biosUnknown: '无法确认',
      biosTpm: 'TPM', biosVirtualization: '虚拟化', biosMemory: '内存', biosDisk: '硬盘',
      biosRecommendations: '检测建议', biosChecklist: '进入 BIOS 时值得检查', biosNoReco: '没有发现需要调整的固件设置。',
      biosReboot: '重启进入 BIOS 设置', biosRebootTitle: '重启进入固件设置？',
      biosRebootBody: '将调用 shutdown /r /fw 在 12 秒后重启并直接进入主板固件设置。请先保存所有工作，关闭正在运行的任务。',
      biosRebootWarn: '这会立即中断电脑上的所有工作。', biosRebootConfirm: '重启并进入固件设置',
      biosRebootScheduled: '已安排重启，12 秒后进入固件设置。',
      biosNoWrite: '固件设置无法从操作系统内安全写入，本页只做诊断与引导，不会修改 BIOS。',
      biosSpeed: '{v} MT/s', biosAction: 'BIOS 中查找：{action}', biosNoModules: '未读取到内存条信息',

      dialogCancel: '取消', dialogConfirm: '确认', dialogUnderstand: '我已了解，继续', dialogDanger: '高风险操作',
      ctUserTemp: '用户临时文件', ctUserTempDesc: '应用解压、安装时留下的临时文件，可安全删除。',
      ctWindowsTemp: '系统临时文件', ctWindowsTempDesc: 'Windows 目录下的临时文件；部分文件被占用时会自动跳过。',
      ctPrefetch: '预读取文件', ctPrefetchDesc: '加快程序启动的缓存，删除后系统会按需重建，首次启动会稍慢。',
      ctThumbnails: '缩略图与图标缓存', ctThumbnailsDesc: '资源管理器缓存；被占用的文件会跳过，重启后自动重建。',
      ctInetcache: '系统网络缓存', ctInetcacheDesc: '系统组件与旧版应用的 HTTP 缓存。',
      ctD3d: '显卡着色器缓存', ctD3dDesc: 'DirectX / 显卡驱动的着色器缓存，删除后游戏首次启动会重新编译。',
      ctCrashDumps: '崩溃转储文件', ctCrashDumpsDesc: '程序崩溃时生成的内存转储，常占用数百 MB。',
      ctWer: 'Windows 错误报告', ctWerDesc: '错误报告队列与归档。',
      ctWupdate: 'Windows 更新缓存', ctWupdateDesc: '已下载的更新安装包；删除后需要时会重新下载。',
      ctDelivery: '传递优化缓存', ctDeliveryDesc: 'Windows 更新与商店的 P2P 分发缓存。',
      ctOldLogs: '系统日志归档', ctOldLogsDesc: 'CBS 组件安装日志，仅用于排查问题，可安全删除。',
      ctBrowser: '浏览器缓存', ctBrowserDesc: 'Chrome / Edge / Brave / Firefox 的网页与代码缓存；请先关闭对应浏览器。',
      ctNpm: 'npm 缓存', ctNpmDesc: 'Node.js 包下载缓存，删除后安装依赖会重新下载。',
      ctRecycle: '回收站', ctRecycleDesc: '清空所有磁盘的回收站；删除后无法恢复。',
      regCatUninstall: '无效卸载项', regCatMui: '失效的应用名称缓存', regCatAppPaths: '失效的程序注册路径', regCatShared: '失效的共享组件计数',
      stSrcHkcuRun: '当前用户 Run', stSrcHkcuRunOnce: '当前用户 RunOnce', stSrcHklmRun: '所有用户 Run',
      stSrcHklmRunWow: '所有用户 Run（32 位）', stSrcHklmRunOnce: '所有用户 RunOnce',
      stSrcUserStartup: '用户启动文件夹', stSrcCommonStartup: '公共启动文件夹',
      twPowerHigh: '高性能电源方案', twPowerHighDesc: '切换到“高性能”电源计划，减少处理器降频；笔记本会增加耗电和发热。',
      twHibernate: '关闭休眠', twHibernateDesc: '关闭休眠并删除 hiberfil.sys，通常释放数 GB 空间；“快速启动”也会一并失效。',
      twStartupDelay: '关闭开机启动延迟', twStartupDelayDesc: '让登录后的启动程序立即运行，不再等待约 10 秒。',
      twVisual: '视觉效果性能优先', twVisualDesc: '关闭窗口动画、阴影等视觉效果，界面更朴素但响应更快。',
      twTransparency: '关闭窗口透明效果', twTransparencyDesc: '关闭开始菜单与任务栏的亚克力透明效果，减少 GPU 合成开销。',
      twGameDvr: '关闭游戏录制', twGameDvrDesc: '关闭 Xbox Game Bar 后台录制；游戏帧率更稳定。',
      twTelemetry: '关闭诊断数据上传', twTelemetryDesc: '通过组策略把诊断数据设为“关闭”；需要管理员权限。',
      twBing: '关闭搜索网络建议', twBingDesc: '开始菜单搜索不再向 Bing 发送查询，只搜索本地内容。',
      twLongPaths: '启用长路径支持', twLongPathsDesc: '解除 260 字符路径限制，编译和开发工具更省心；需要管理员权限。',
      twDelivery: '限制更新 P2P 上传', twDeliveryDesc: '把传递优化设为仅 HTTP 下载，不向互联网上的其他电脑分发更新数据。',
      footerNote: '本地运行 · 除 AI 分析外不上传数据 · 备份位于 ~/.dsh/computer-optimizer',
      unsupported: '电脑优化大师仅支持 Windows 系统。', errPrefix: '操作失败：',

      ovHealth: '一键体检',
      healthScanning: '正在体检…', healthRerun: '重新体检', healthChecked: '体检时间 {time}',
      healthDegraded: '部分检查未完成：{list}', healthFindings: '体检问题',
      healthNoFindings: '没有发现需要处理的问题。', healthNote: '体检只读取状态，不会修改系统。',
      healthElapsed: '耗时 {s} 秒', healthGo: '去处理',
      gradeExcellent: '优秀', gradeGood: '良好', gradeFair: '一般', gradePoor: '待改善', gradeBad: '需处理',
      healthCatStorage: '存储', healthCatMemory: '内存', healthCatStartup: '启动', healthCatJunk: '垃圾',
      healthCatRegistry: '注册表', healthCatSystem: '系统', healthCatSecurity: '安全', healthCatHardware: '硬件',

      procTitle: '进程管理', procScanning: '正在读取进程…',
      procSummary: '{total} 个进程 · {threads} 个线程 · {handles} 个句柄',
      procSearch: '搜索名称、PID 或路径', procSort: '排序', procByMemory: '按内存', procByCpu: '按 CPU', procByName: '按名称',
      procShowing: '{n} / {total} 个', procSystem: '系统', procLines: '线程 {threads} · 句柄 {handles} · 启动 {start}',
      procColProcess: '进程', procColMemory: '内存',
      procKill: '结束进程', procKillAria: '结束进程 {name}', procNote: '结束进程会强制终止程序，未保存的数据会丢失；系统关键进程与宿主应用已锁定。',
      procKilled: '已结束 {name}。', procKillTitle: '结束进程',
      procKillBody: '将强制结束 {name}（PID {pid}）。未保存的数据会丢失，确定继续？',

      netTitle: '网络检测', netSubtitle: '网卡状态与连通性', netScanning: '正在读取网卡…',
      netTest: '开始检测', netTesting: '检测中…', netUp: '已连接',
      netFlush: '刷新 DNS 缓存', netFlushed: 'DNS 缓存已刷新。', netFlushTitle: '刷新 DNS 缓存',
      netFlushBody: '将清空本机 DNS 解析缓存。Windows 要求管理员权限，会请求一次 UAC 授权。',
      netHint: '点击“开始检测”会向网关与公共 DNS 发送少量探测包，不上传任何本机数据。',
      netNote: '部分公共地址可能屏蔽 ICMP，ping 不通不代表无法上网；以 DNS 与网页结果为准。',
      netPing: '延迟', netDns: 'DNS 解析', netHttp: '网页访问', netLoss: '丢包 {n}%',
      netOk: '正常', netFail: '失败', netTimeout: '超时', netVerdictOk: '网络状况良好', netVerdictWarn: '发现网络问题', netVerdictBad: '网络存在严重问题',

      perfTitle: '性能评测', perfSubtitle: 'CPU、磁盘与内存的参考跑分', perfStart: '开始测试', perfRerun: '重新测试',
      perfRunning: '测试中…', perfCpu: 'CPU', perfDisk: '磁盘', perfMemTitle: '内存',
      perfCpuDesc: '固定整数循环，数值越高越好。', perfDiskDesc: '256 MB 顺序读写，读取受系统缓存影响。',
      perfMemDesc: '128 MB 块拷贝，反映内存带宽。',
      perfNote: '评测会短时占用 CPU 并写入临时文件（结束后自动删除），结果仅用于纵向对比。',
      perfPrev: '上次：{time}', perfSingle: '单线程', perfMulti: '多线程', perfMemCopy: '内存带宽',
      perfRunAria: '{name}：开始测试', perfDiskWrite: '写入', perfDiskRead: '读取',
      riskLow: '安全', riskMedium: '请确认',
      ovAi: 'AI 优化',
      aiTitle: 'AI 优化模式', aiIntro: '让默认大模型读取本机状态摘要，给出保守、可撤销的优化方案。',
      aiStart: '开始分析', aiRunning: '正在分析系统状态…（通常 10–30 秒）', aiRerun: '重新分析',
      aiPlanTitle: '优化方案', aiModelLine: '{provider} / {model}',
      aiPrivacy: '只会把状态摘要（系统、内存、磁盘、缓存大小、自启项名称、进程名与占用）发送给默认大模型，不发送文件内容。',
      aiSafety: '方案只能包含缓存清理、禁用自启项、切换已收录的优化项、释放内存、刷新 DNS；每一步都要你勾选并确认后才会执行。',
      aiImpact: '预期：{text}', aiApplySelected: '执行所选（{n} 项）', aiApplyTitle: '执行 AI 优化步骤',
      aiApplyNote: '将按顺序执行所选步骤。自启项与优化项可以再改回来；清理缓存会删除对应目录内容。',
      aiApplyConfirm: '执行', aiApplied: '已执行 {ok}/{total} 步。', aiNoSteps: '模型认为当前没有值得自动执行的步骤。',
      aiAdvice: '需要你手动判断的建议', aiResults: '执行结果',
      aiScanStatus: '扫描中 {i}/{n} · {label}',
      aiMapLoading: '正在扫描可优化项…', aiMapEmpty: '没有可显示的项目',
      aiMapHint: '星点即优化项：点击选择，悬停查看详情；分析时球体加速旋转，光束依次点亮正在检查的项。',
      aiMapAria: '优化项星图',
      nebulaClusterCache: '缓存', nebulaClusterStartup: '启动项', nebulaClusterTweak: '优化项', nebulaClusterSystem: '系统',
      aiLegendRecommended: 'AI 推荐', aiLegendSelected: '已选', aiLegendBlocked: '不可用', aiLegendCache: '缓存项',
      aiNodeReady: '可执行', aiNodeOn: '已启用', aiNodeOff: '已关闭', aiNodeBlocked: '不可用',
      aiRunningShort: '分析中…',
      aiDisableStartup: '禁用自启：', aiEnableStartup: '启用自启：', aiTurnOn: '开启：', aiTurnOff: '关闭：',
      aiMemoryStep: '释放内存', aiDnsStep: '刷新 DNS 缓存', aiManualPick: '在星图中手动选择',
      aiCacheStep: '清理 {n} 项缓存', aiTooMany: '一次最多执行 12 个步骤。',
    };

    const en = {
      appName: 'Computer Optimizer',
      tagline: 'Junk files · startup · uninstall · memory and tuning',
      admin: 'Administrator', user: 'Standard user', refresh: 'Refresh', refreshPage: 'Refresh this page',
      loading: 'Loading…', loadFailed: 'Could not load', retry: 'Retry', unknown: 'Unknown', none: 'None',
      tabOverview: 'Overview', tabHealth: 'Checkup', tabAi: 'AI', tabCache: 'Junk', tabRegistry: 'Registry', tabStartup: 'Startup',
      tabApps: 'Apps', tabProcess: 'Processes', tabNetwork: 'Network', tabTweaks: 'Tuning', tabPerf: 'Benchmark', tabBios: 'BIOS',

      ovMemory: 'Memory used', ovDisk: 'System disk', ovUptime: 'Uptime', ovPower: 'Power plan',
      ovDevice: 'Device', ovFindings: 'Findings', ovQuick: 'Quick actions',
      ovScanCache: 'Scan junk', ovCleanMemory: 'Free memory', ovCheckStartup: 'Review startup', ovOpenTweaks: 'Tuning',
      ovFreeOf: '{free} free / {total}', ovDays: '{n} days', ovHours: '{h} h {m} min',
      ovHealthy: 'No obvious problems found.',
      ovSugUptime: 'This machine has been running for days; a restart frees memory and handles.',
      ovSugDisk: 'The system disk is getting full; clean junk or move large files away.',
      ovSugPower: 'The power plan is not High performance; switch when you need throughput.',
      ovSugAdmin: 'Not elevated. System-wide cleanup and some tweaks will ask for UAC approval.',
      ovGoClean: 'Clean', ovGoTune: 'Tune', ovGoStartup: 'Manage',
      ovOs: 'OS', ovCpu: 'CPU', ovRam: 'Memory', ovGpu: 'GPU', ovBoard: 'Board',
      ovBios: 'BIOS', ovHost: 'Computer', ovBuild: 'Build', ovInstalled: 'Installed',
      powerHigh: 'High performance', powerBalanced: 'Balanced', powerSaver: 'Power saver', powerCustom: 'Custom',

      cacheTitle: 'Junk files', cacheSubtitle: 'Only the fixed locations below are touched; files in use are skipped.',
      cacheScan: 'Scan junk', cacheRescan: 'Scan again', cacheScanning: 'Measuring folder sizes…',
      cacheSelectRecommended: 'Select recommended', cacheClearSelection: 'Clear selection',
      cacheSelected: '{n} selected · {size}', cacheClean: 'Clean selected', cacheCleaning: 'Cleaning…',
      cacheEmpty: 'Nothing to clean', cacheTotal: '{size} total',
      cacheNote: 'Recommended items are safe caches; Recycle Bin and system logs stay unchecked. Items marked Admin ask for one UAC approval when cleaned.',
      cacheRiskLow: 'Safe', cacheRiskMedium: 'Check', cacheRiskHigh: 'High risk',
      cacheNeedAdmin: 'Admin', cacheBlocked: 'Close the browser first', cacheBrowserRunning: 'Running: {names}',
      cacheTruncated: 'Scan time limit reached', cacheFiles: '{n} files',
      cacheResult: 'Freed {freed}; skipped {skipped} files that were in use', cacheFailed: 'Some items did not finish',
      cacheCleanTitle: 'Clean selected caches', cacheCleanConfirm: 'Clean',

      regTitle: 'Registry review', regSubtitle: 'Four low-risk categories. Every key is exported to a .reg backup before deletion.',
      regScan: 'Scan registry', regRescan: 'Scan again', regScanning: 'Checking the registry…', regEmpty: 'No invalid entries found',
      regSelected: '{n} selected', regSelectAll: 'Select all', regClear: 'Clear selection',
      regClean: 'Clean and back up', regRisky: 'Careful', regNeedAdmin: 'Admin',
      regBackup: 'Backup written to {dir}', regDeleted: '{n} deleted', regFailed: '{n} failed',
      regNote: 'Registry cleaning has limited benefit; these categories only affect names and indexes, never program files.',
      regEmptyCategory: 'None', regCleanTitle: 'Delete registry entries', regCleanConfirm: 'Delete and back up', regCleaning: 'Deleting and backing up…',
      close: 'Close', cacheUacNote: '{n} of them need administrator rights and will ask for one UAC approval.',
      biosStateItem: '{label}: {state}',

      stTitle: 'Startup items', stSubtitle: 'Disabling never deletes a program; entries move to the plugin backup store and can be restored.',
      stScanning: 'Reading startup items…', stEmpty: 'No startup items',
      stEnabled: 'Enabled', stDisabled: 'Disabled', stNeedAdmin: 'Admin', stBroken: 'Target missing',
      stRegistry: 'Registry', stFile: 'Startup folder', stDisabledBy: 'Disabled by Computer Optimizer',
      stNote: 'Changing machine-wide entries asks for UAC. Scheduled tasks are out of scope.',
      stEnableTitle: 'Enable startup item', stDisableTitle: 'Disable startup item',

      appTitle: 'Apps', appSubtitle: 'Launches the vendor uninstaller; you stay in control of the process.',
      appSearch: 'Search by name or publisher…', appScanning: 'Reading installed programs…', appEmpty: 'No matching programs',
      appCount: '{n} programs', appUninstall: 'Uninstall', appSize: 'Size', appInstalled: 'Installed', appVersion: 'Version',
      appDialogTitle: 'Uninstall {name}', appDialogBody: "This launches the program's own uninstaller; follow its prompts. Computer Optimizer deletes no files itself.",
      appCommand: 'Will run: ', appConfirm: 'Launch uninstaller',
      appLaunched: 'Started the uninstaller for {name}; finish in its window. The list may need a refresh.',
      appNote: 'The list comes from the registry; Microsoft Store apps are not included. Some uninstallers request administrator rights themselves.',

      memTitle: 'Memory', memSubtitle: 'Asks Windows to trim working sets. No process is ended and no data is lost.',
      memClean: 'Free memory now', memCleaning: 'Trimming…', memUsed: 'Used', memAvailable: 'Available', memTotal: 'Total',
      memTrimmed: '{n} processes trimmed', memFailed: '{n} inaccessible', memFreed: 'Freed',
      memTop: 'Top processes by memory', memTopEmpty: 'Process details appear after a trim',
      memNote: 'Trimming is temporary; pages return on demand. For sustained pressure close background apps or add memory.',
      memResult: 'Done: {freed} more memory available, {n} processes trimmed', memOf: '{used} / {total}',

      twTitle: 'Tuning', twSubtitle: 'Every switch can be reverted; items marked Admin ask for UAC.',
      twScanning: 'Reading system settings…', twNeedAdmin: 'Admin', twOn: 'On', twOff: 'Off',
      twNote: 'Tweaks change system settings directly; some need an Explorer or system restart to fully apply.',
      twRiskLow: 'Safe', twRiskMedium: 'Check',

      biosTitle: 'BIOS & firmware', biosSubtitle: 'Windows cannot write BIOS settings; this page reports what it sees and prepares a checklist.',
      biosScanning: 'Reading firmware information…', biosBoard: 'Board', biosVersion: 'BIOS version', biosFirmware: 'Boot mode',
      biosUefi: 'UEFI', biosLegacy: 'Legacy / CSM', biosSecureBoot: 'Secure Boot',
      biosEnabled: 'On', biosDisabled: 'Off', biosUnknown: 'Unavailable',
      biosTpm: 'TPM', biosVirtualization: 'Virtualization', biosMemory: 'Memory', biosDisk: 'Disks',
      biosRecommendations: 'Findings', biosChecklist: 'Worth checking in BIOS', biosNoReco: 'No firmware change looks necessary.',
      biosReboot: 'Reboot into BIOS', biosRebootTitle: 'Reboot into firmware setup?',
      biosRebootBody: 'Runs shutdown /r /fw and reboots into the board firmware setup after 12 seconds. Save all work and close running tasks first.',
      biosRebootWarn: 'This interrupts everything running on this PC.', biosRebootConfirm: 'Reboot into firmware',
      biosRebootScheduled: 'Reboot scheduled; firmware setup in 12 seconds.',
      biosNoWrite: 'Firmware settings cannot be written safely from the OS. This page only diagnoses and guides; it never changes the BIOS.',
      biosSpeed: '{v} MT/s', biosAction: 'Look for: {action}', biosNoModules: 'No memory module details',

      dialogCancel: 'Cancel', dialogConfirm: 'Confirm', dialogUnderstand: 'I understand, continue', dialogDanger: 'High-risk action',
      ctUserTemp: 'User temp files', ctUserTempDesc: 'Temp files left by installers and unzippers; safe to delete.',
      ctWindowsTemp: 'Windows temp files', ctWindowsTempDesc: 'Temp files under Windows; files in use are skipped.',
      ctPrefetch: 'Prefetch data', ctPrefetchDesc: 'Startup cache; Windows rebuilds it, so the first launch is slower.',
      ctThumbnails: 'Thumbnail and icon cache', ctThumbnailsDesc: 'Explorer cache; locked files are skipped and rebuilt after a restart.',
      ctInetcache: 'System web cache', ctInetcacheDesc: 'HTTP cache for system components and legacy apps.',
      ctD3d: 'GPU shader cache', ctD3dDesc: 'DirectX and GPU driver shader cache; games recompile on first launch.',
      ctCrashDumps: 'Crash dumps', ctCrashDumpsDesc: 'Memory dumps from crashed apps, often hundreds of MB.',
      ctWer: 'Windows Error Reporting', ctWerDesc: 'Error report queues and archives.',
      ctWupdate: 'Windows Update cache', ctWupdateDesc: 'Downloaded update packages; re-downloaded when needed.',
      ctDelivery: 'Delivery Optimization cache', ctDeliveryDesc: 'Peer-to-peer cache for Windows Update and Store.',
      ctOldLogs: 'System log archive', ctOldLogsDesc: 'CBS component logs, only useful for troubleshooting.',
      ctBrowser: 'Browser caches', ctBrowserDesc: 'Web and code caches for Chrome, Edge, Brave and Firefox; close them first.',
      ctNpm: 'npm cache', ctNpmDesc: 'Node.js package cache; dependencies re-download.',
      ctRecycle: 'Recycle Bin', ctRecycleDesc: 'Empties the Recycle Bin on every drive; deleted items cannot be recovered.',
      regCatUninstall: 'Orphaned uninstall entries', regCatMui: 'Stale app name cache', regCatAppPaths: 'Missing App Paths', regCatShared: 'Stale shared-DLL counters',
      stSrcHkcuRun: 'Current user Run', stSrcHkcuRunOnce: 'Current user RunOnce', stSrcHklmRun: 'All users Run',
      stSrcHklmRunWow: 'All users Run (32-bit)', stSrcHklmRunOnce: 'All users RunOnce',
      stSrcUserStartup: 'User startup folder', stSrcCommonStartup: 'Common startup folder',
      twPowerHigh: 'High-performance power plan', twPowerHighDesc: 'Switches to High performance to avoid CPU downclocking; laptops use more power.',
      twHibernate: 'Disable hibernation', twHibernateDesc: 'Removes hiberfil.sys (often several GB); Fast Startup stops working too.',
      twStartupDelay: 'Remove startup delay', twStartupDelayDesc: 'Runs startup apps immediately instead of after the usual delay.',
      twVisual: 'Prefer performance effects', twVisualDesc: 'Turns off window animations and shadows for a snappier UI.',
      twTransparency: 'Disable transparency', twTransparencyDesc: 'Removes acrylic transparency to cut GPU compositing.',
      twGameDvr: 'Disable game recording', twGameDvrDesc: 'Stops background Xbox Game Bar recording for steadier frame rates.',
      twTelemetry: 'Limit diagnostic data', twTelemetryDesc: 'Sets diagnostic data to off through policy; needs admin.',
      twBing: 'Disable search suggestions', twBingDesc: 'Start search stays local instead of querying Bing.',
      twLongPaths: 'Enable long paths', twLongPathsDesc: 'Removes the 260-character path limit; needs admin.',
      twDelivery: 'Limit update peer uploads', twDeliveryDesc: 'Keeps Delivery Optimization to HTTP download instead of uploading to peers.',
      footerNote: 'Runs locally · nothing uploaded except AI analysis · backups in ~/.dsh/computer-optimizer',
      unsupported: 'Computer Optimizer supports Windows only.', errPrefix: 'Failed: ',

      ovHealth: 'One-click checkup',
      healthScanning: 'Running checkup…', healthRerun: 'Run again', healthChecked: 'Checked {time}',
      healthDegraded: 'Some checks did not finish: {list}', healthFindings: 'Findings',
      healthNoFindings: 'Nothing needs attention.', healthNote: 'The checkup only reads status; it changes nothing.',
      healthElapsed: 'Took {s}s', healthGo: 'Open',
      gradeExcellent: 'Excellent', gradeGood: 'Good', gradeFair: 'Fair', gradePoor: 'Needs work', gradeBad: 'Needs attention',
      healthCatStorage: 'Storage', healthCatMemory: 'Memory', healthCatStartup: 'Startup', healthCatJunk: 'Junk',
      healthCatRegistry: 'Registry', healthCatSystem: 'System', healthCatSecurity: 'Security', healthCatHardware: 'Hardware',

      procTitle: 'Processes', procScanning: 'Reading processes…',
      procSummary: '{total} processes · {threads} threads · {handles} handles',
      procSearch: 'Search name, PID or path', procSort: 'Sort', procByMemory: 'By memory', procByCpu: 'By CPU', procByName: 'By name',
      procShowing: '{n} of {total}', procSystem: 'System', procLines: 'Threads {threads} · Handles {handles} · Started {start}',
      procColProcess: 'Process', procColMemory: 'Memory',
      procKill: 'End', procKillAria: 'End {name}', procNote: 'Ending a process is forced; unsaved data is lost. System processes and this app are locked.',
      procKilled: 'Ended {name}.', procKillTitle: 'End process',
      procKillBody: 'Force-end {name} (PID {pid})? Unsaved data will be lost.',

      netTitle: 'Network', netSubtitle: 'Adapters and connectivity', netScanning: 'Reading adapters…',
      netTest: 'Run tests', netTesting: 'Testing…', netUp: 'Up',
      netFlush: 'Flush DNS', netFlushed: 'DNS cache flushed.', netFlushTitle: 'Flush DNS cache',
      netFlushBody: 'Clears the local DNS resolver cache. Windows requires administrator rights, so one UAC prompt appears.',
      netHint: 'Tests send a few probes to the gateway and public DNS; no local data is uploaded.',
      netNote: 'Some networks block ICMP; a failed ping does not mean the internet is down. DNS and web results are authoritative.',
      netPing: 'Latency', netDns: 'DNS', netHttp: 'Web', netLoss: '{n}% loss',
      netOk: 'OK', netFail: 'Failed', netTimeout: 'Timeout', netVerdictOk: 'Network looks healthy', netVerdictWarn: 'Network issues found', netVerdictBad: 'Serious network problems',

      perfTitle: 'Benchmark', perfSubtitle: 'Reference scores for CPU, disk and memory', perfStart: 'Run test', perfRerun: 'Run again',
      perfRunning: 'Testing…', perfCpu: 'CPU', perfDisk: 'Disk', perfMemTitle: 'Memory',
      perfCpuDesc: 'Fixed integer loop; higher is better.', perfDiskDesc: '256 MB sequential; reads are affected by the file cache.',
      perfMemDesc: '128 MB block copy, a memory-bandwidth proxy.',
      perfNote: 'Runs briefly load the CPU and write a temp file (removed afterwards). Use results for comparison over time.',
      perfPrev: 'Last run {time}', perfSingle: 'Single-thread', perfMulti: 'Multi-thread', perfMemCopy: 'Bandwidth',
      perfRunAria: '{name}: run test', perfDiskWrite: 'Write', perfDiskRead: 'Read',
      riskLow: 'Safe', riskMedium: 'Check',
      ovAi: 'AI tune-up',
      aiTitle: 'AI optimization', aiIntro: 'Let the default model read a status summary and propose conservative, reversible steps.',
      aiStart: 'Analyze now', aiRunning: 'Analyzing system state… (usually 10–30 s)', aiRerun: 'Analyze again',
      aiPlanTitle: 'Plan', aiModelLine: '{provider} / {model}',
      aiPrivacy: 'Only a status summary (system, memory, disk, cache sizes, startup names, process names and usage) is sent to the default model; no file contents.',
      aiSafety: 'Steps are limited to cache cleanup, disabling startup entries, toggling catalogued tweaks, releasing memory and flushing DNS. Each step runs only after you tick it and confirm.',
      aiImpact: 'Expected: {text}', aiApplySelected: 'Run selected ({n})', aiApplyTitle: 'Run AI steps',
      aiApplyNote: 'Selected steps run in order. Startup and tweak changes can be reverted; cache cleanup deletes the selected locations.',
      aiApplyConfirm: 'Run', aiApplied: 'Applied {ok}/{total} steps.', aiNoSteps: 'The model found nothing worth running automatically.',
      aiAdvice: 'Needs your judgement', aiResults: 'Results',
      aiScanStatus: 'Scanning {i}/{n} · {label}',
      aiMapLoading: 'Scanning optimization items…', aiMapEmpty: 'Nothing to show',
      aiMapHint: 'Every star is an optimization item: click to select, hover for details. During analysis the globe spins faster and a beam lights up the items being checked.',
      aiMapAria: 'Optimization star map',
      nebulaClusterCache: 'Cache', nebulaClusterStartup: 'Startup', nebulaClusterTweak: 'Tuning', nebulaClusterSystem: 'System',
      aiLegendRecommended: 'AI pick', aiLegendSelected: 'Selected', aiLegendBlocked: 'Unavailable', aiLegendCache: 'Cache',
      aiNodeReady: 'Ready', aiNodeOn: 'Enabled', aiNodeOff: 'Disabled', aiNodeBlocked: 'Unavailable',
      aiRunningShort: 'Analyzing…',
      aiDisableStartup: 'Disable startup: ', aiEnableStartup: 'Enable startup: ', aiTurnOn: 'Turn on: ', aiTurnOff: 'Turn off: ',
      aiMemoryStep: 'Release memory', aiDnsStep: 'Flush DNS cache', aiManualPick: 'Picked in the star map',
      aiCacheStep: 'Clean {n} cache targets', aiTooMany: 'At most 12 steps per run.',
    };

    const fmtBytes = (value) => {
      const size = Number(value) || 0;
      if (size <= 0) return '0 B';
      if (size < 1024) return `${size} B`;
      const units = ['KB', 'MB', 'GB', 'TB'];
      let next = size / 1024;
      let index = 0;
      while (next >= 1024 && index < units.length - 1) {
        next /= 1024;
        index += 1;
      }
      return `${next >= 100 ? next.toFixed(0) : next.toFixed(1)} ${units[index]}`;
    };

    const fmtTime = iso => {
      if (!iso) return '—';
      const date = new Date(iso);
      if (Number.isNaN(date.getTime())) return '—';
      const pad = n => String(n).padStart(2, '0');
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
    };

    const fmtDate = iso => {
      if (!iso) return '—';
      const date = new Date(iso);
      if (Number.isNaN(date.getTime())) return '—';
      const pad = n => String(n).padStart(2, '0');
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    };

    const NEBULA_CLUSTERS = {
      cache: { dir: [-1, 0.10, 0.05], color: '#8ab4ff' },
      startup: { dir: [0.85, 0.45, -0.25], color: '#7ee2c0' },
      tweak: { dir: [0.45, -0.75, 0.35], color: '#c7a6ff' },
      system: { dir: [0.05, 0.90, 0.45], color: '#ffd28a' },
    };

    const nebulaHash = value => {
      let hash = 2166136261 >>> 0;
      const text = String(value);
      for (let index = 0; index < text.length; index += 1) {
        hash ^= text.charCodeAt(index);
        hash = Math.imul(hash, 16777619) >>> 0;
      }
      return hash / 4294967296;
    };

    const nebulaRadius = node => {
      const scale = node.cluster === 'cache' ? Math.log2((Number(node.weight) || 0) + 1) : 0;
      return Math.max(2.8, Math.min(8.5, 2.8 + scale * 1.05));
    };

    const rgba = (hex, alpha) => {
      const clean = String(hex).replace('#', '');
      const r = parseInt(clean.slice(0, 2), 16);
      const g = parseInt(clean.slice(2, 4), 16);
      const b = parseInt(clean.slice(4, 6), 16);
      return `rgba(${r},${g},${b},${alpha})`;
    };

    const stepKeysFor = step => {
      if (!step || typeof step !== 'object') return [];
      if (step.action === 'cache.clean') return (step.params?.targets || []).map(id => `cache:${id}`);
      if (step.action === 'startup.set') return [`startup:${step.params?.id}`];
      if (step.action === 'tweaks.set') return [`tweak:${step.params?.id}`];
      if (step.action === 'memory.clean') return ['memory'];
      if (step.action === 'network.flush') return ['network'];
      return [];
    };

    const vecNormalize = vector => {
      const length = Math.hypot(vector[0], vector[1], vector[2]) || 1;
      return [vector[0] / length, vector[1] / length, vector[2] / length];
    };

    const vecCross = (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];

    /**
     * Draw the optimization items as a rotating sphere of stars and return the
     * projected nodes so the component can hit-test them.
     */
    function drawNebula(ctx, width, height, layout, state, elapsed, scanning, clusterLabels) {
      ctx.clearRect(0, 0, width, height);
      const bg = ctx.createRadialGradient(width * 0.5, height * 0.46, 40, width * 0.5, height * 0.5, Math.max(width, height) * 0.72);
      bg.addColorStop(0, '#081120');
      bg.addColorStop(0.55, '#050a14');
      bg.addColorStop(1, '#02040a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      for (const star of layout.stars || []) {
        const twinkle = 0.55 + 0.45 * Math.sin(elapsed * 0.0008 + star.phase);
        const alpha = star.alpha * twinkle;
        ctx.beginPath();
        ctx.fillStyle = `rgba(198,218,255,${alpha})`;
        ctx.arc(star.x * width, star.y * height, star.size, 0, Math.PI * 2);
        ctx.fill();
      }

      const rotation = elapsed * (scanning ? 0.0017 : 0.00022) + 0.5;
      const tilt = 0.34 + Math.sin(elapsed * 0.00009) * 0.05;
      const cosY = Math.cos(rotation);
      const sinY = Math.sin(rotation);
      const cosX = Math.cos(tilt);
      const sinX = Math.sin(tilt);
      const radius = Math.min(width, height) * 0.42;
      const fov = 2.5;
      const cx = width * 0.5;
      const cy = height * 0.50;

      const project = (x, y, z) => {
        const x1 = x * cosY + z * sinY;
        const z1 = -x * sinY + z * cosY;
        const y1 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;
        const scale = fov / (fov + z2);
        return { sx: cx + x1 * radius * scale, sy: cy + y1 * radius * scale, z: z2, scale };
      };

      const coreGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 1.55);
      coreGlow.addColorStop(0, 'rgba(90,130,230,0.055)');
      coreGlow.addColorStop(1, 'rgba(40,70,140,0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.55, 0, Math.PI * 2);
      ctx.fill();

      const atmosphere = ctx.createRadialGradient(cx, cy, radius * 0.55, cx, cy, radius * 1.45);
      atmosphere.addColorStop(0, 'rgba(80,120,210,0.10)');
      atmosphere.addColorStop(0.65, 'rgba(60,90,170,0.035)');
      atmosphere.addColorStop(1, 'rgba(30,50,100,0)');
      ctx.fillStyle = atmosphere;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.005, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(120,160,235,0.10)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Wireframe globe: latitude and longitude circles make the sphere read as a sphere.
      const drawCircle = points => {
        ctx.beginPath();
        for (let index = 0; index < points.length; index += 1) {
          const p = project(points[index][0], points[index][1], points[index][2]);
          if (index === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle = 'rgba(110,150,225,0.022)';
        ctx.lineWidth = 0.55;
        ctx.stroke();
      };
      for (const latitude of [-0.62, -0.31, 0, 0.31, 0.62]) {
        const ring = [];
        const ringRadius = Math.sqrt(Math.max(0, 1 - latitude * latitude));
        for (let step = 0; step < 72; step += 1) {
          const angle = (step / 72) * Math.PI * 2;
          ring.push([Math.cos(angle) * ringRadius, latitude, Math.sin(angle) * ringRadius]);
        }
        drawCircle(ring);
      }
      for (const longitude of [0, 0.785, 1.571, 2.356]) {
        const ring = [];
        for (let step = 0; step < 72; step += 1) {
          const angle = (step / 72) * Math.PI * 2;
          ring.push([Math.cos(angle) * Math.cos(longitude), Math.sin(angle), Math.cos(angle) * Math.sin(longitude)]);
        }
        drawCircle(ring);
      }

      if (scanning) {
        const beamAngle = (elapsed * 0.0018) % (Math.PI * 2);
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 1.01, beamAngle, beamAngle + 0.55);
        ctx.strokeStyle = 'rgba(150,200,255,0.30)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 1.09, beamAngle, beamAngle + 0.55);
        ctx.strokeStyle = 'rgba(150,200,255,0.10)';
        ctx.lineWidth = 6;
        ctx.stroke();
      }

      for (const mote of layout.dust || []) {
        const p = project(mote.x, mote.y, mote.z);
        const depth = 1 - (p.z + 1) / 2;
        const twinkle = 0.65 + 0.35 * Math.sin(elapsed * 0.0014 + mote.phase);
        const alpha = mote.alpha * (0.25 + depth * 0.75) * twinkle;
        ctx.fillStyle = `rgba(188,208,255,${alpha})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, mote.size, 0, Math.PI * 2);
        ctx.fill();
      }

      const total = layout.nodes.length;
      const scanIndex = scanning && total ? Math.floor(elapsed / 210) % total : -1;
      const beam = scanning ? (elapsed * 0.0018) % (Math.PI * 2) : null;
      const projected = layout.nodes.map(node => {
        const p = project(node.x, node.y, node.z);
        let beamLit = false;
        if (beam !== null) {
          const lon = Math.atan2(node.z, node.x);
          const diff = Math.abs((((lon - beam) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
          beamLit = diff < 0.30 && p.z < 0.55;
        }
        const current = scanning && node.index === scanIndex;
        const checked = scanning && scanIndex >= 0 && node.index < scanIndex;
        return { ...node, ...p, front: p.z < 0.2, current, checked, beamLit };
      });
      const byKey = new Map(projected.map(node => [node.key, node]));

      ctx.lineWidth = 0.55;
      for (const link of layout.links) {
        const a = byKey.get(link.a);
        const b = byKey.get(link.b);
        if (!a || !b) continue;
        const depth = (a.z + b.z) / 2;
        const alpha = Math.max(0.01, 0.075 - depth * 0.028);
        if (alpha <= 0.012) continue;
        ctx.strokeStyle = `rgba(120,155,215,${alpha})`;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }

      const labels = [];
      for (const node of projected) {
        const selected = state.selected?.has(node.key);
        const recommended = state.recommended?.has(node.key);
        const hovered = state.hoverKey === node.key;
        const blocked = node.state === 'blocked';
        const current = node.current;
        const checked = node.checked;
        const fading = scanning && !current && !checked;
        const depth = 1 - (node.z + 1) / 2;
        const color = blocked ? '#5c6675'
          : current ? '#ffffff'
            : checked ? '#cfe3ff'
              : recommended ? '#ff8a3d'
                : selected ? '#ffffff'
                  : node.color;
        const pulse = recommended ? 0.65 + 0.35 * Math.sin(elapsed * 0.005 + node.index)
          : current ? 0.72 + 0.28 * Math.sin(elapsed * 0.012) : 1;
        const r = Math.max(1.2, node.r * node.scale * (current ? 1.55 : checked ? 1.12 : 0.95));
        if (current || node.beamLit) {
          const halo = ctx.createRadialGradient(node.sx, node.sy, 0, node.sx, node.sy, r * 7);
          halo.addColorStop(0, current ? 'rgba(200,232,255,0.42)' : 'rgba(150,200,255,0.22)');
          halo.addColorStop(1, 'rgba(110,170,255,0)');
          ctx.save();
          ctx.globalAlpha = 1;
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(node.sx, node.sy, r * 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.save();
        ctx.globalAlpha = blocked ? 0.35 : fading ? (0.24 + depth * 0.5) : 0.3 + depth * 0.7;
        ctx.shadowColor = color;
        ctx.shadowBlur = current ? 32 : checked ? 18 : recommended ? 20 : selected ? 18 : 10;
        ctx.beginPath();
        ctx.fillStyle = rgba(color, Math.min(1, 0.9 * pulse + (current ? 0.1 : 0)));
        ctx.arc(node.sx, node.sy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (current) {
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(255,255,255,.95)';
          ctx.lineWidth = 1.5;
          ctx.arc(node.sx, node.sy, r + 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(150,200,255,.55)';
          ctx.lineWidth = 1;
          ctx.arc(node.sx, node.sy, r + 9, 0, Math.PI * 2);
          ctx.stroke();
        } else if (selected || checked) {
          ctx.beginPath();
          ctx.strokeStyle = checked ? 'rgba(175,210,255,.55)' : 'rgba(255,255,255,.85)';
          ctx.lineWidth = 1.1;
          ctx.arc(node.sx, node.sy, r + 3.4, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (hovered) {
          ctx.beginPath();
          ctx.strokeStyle = rgba(color, 0.9);
          ctx.lineWidth = 1;
          ctx.arc(node.sx, node.sy, r + 6, 0, Math.PI * 2);
          ctx.stroke();
        }

        const priority = hovered ? 0 : current ? 1 : recommended ? 2 : selected ? 3 : node.labelWeight ? 4 : node.cluster === 'system' ? 5 : 9;
        if (node.front && priority <= 5) labels.push({ node, priority });
      }

      labels.sort((a, b) => a.priority - b.priority);
      ctx.font = '10px "Cascadia Mono","JetBrains Mono",Consolas,monospace';
      const occupied = [];
      for (const item of labels) {
        const node = item.node;
        const text = `${String(node.index + 1).padStart(2, '0')} ${node.label}`;
        const textWidth = ctx.measureText(text).width;
        const x = node.sx + node.r * node.scale + 6;
        const y = node.sy - 6;
        const rect = { x: x - 4, y: y - 12, w: textWidth + 8, h: 17 };
        const collides = occupied.some(other => !(
          rect.x > other.x + other.w || rect.x + rect.w < other.x
          || rect.y > other.y + other.h || rect.y + rect.h < other.y
        ));
        if (collides && item.priority !== 0) continue;
        occupied.push(rect);
        ctx.fillStyle = node.current ? 'rgba(255,255,255,.98)'
          : node.checked ? 'rgba(200,225,255,.9)'
          : state.recommended?.has(node.key) ? 'rgba(255,178,120,.95)'
            : state.selected?.has(node.key) ? 'rgba(255,255,255,.95)'
              : 'rgba(210,225,250,.72)';
        ctx.fillText(text, x, y);
      }

      ctx.font = '600 10px "Cascadia Mono",Consolas,monospace';
      const clusterRects = [];
      const hits = (rect, other) => !(
        rect.x > other.x + other.w || rect.x + rect.w < other.x
        || rect.y > other.y + other.h || rect.y + rect.h < other.y
      );
      for (const [id, center] of Object.entries(NEBULA_CLUSTERS)) {
        const p = project(center.dir[0], center.dir[1], center.dir[2]);
        if (p.z > 0.25) continue;
        const label = `${clusterLabels[id] || id} ${layout.nodes.filter(node => node.cluster === id).length}`;
        const textWidth = ctx.measureText(label).width;
        const rect = { x: p.sx + 4, y: p.sy - 17, w: textWidth + 8, h: 14 };
        if (occupied.some(other => hits(rect, other)) || clusterRects.some(other => hits(rect, other))) continue;
        clusterRects.push(rect);
        ctx.fillStyle = rgba(center.color, 0.22 + Math.max(0, 0.25 - p.z) * 1.1);
        ctx.fillText(label, p.sx + 8, p.sy - 6);
      }

      return projected;
    }

    const ICONS = {
      overview: 'M4 5h7v6H4z M13 5h7v10h-7z M4 13h7v6H4z',
      health: 'M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.5A4 4 0 0 1 19 11c0 4.6-7 9-7 9z',
      ai: 'M12 3l1.6 4.9L18.5 9.5l-4.9 1.6L12 16l-1.6-4.9L5.5 9.5l4.9-1.6z M18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z',
      cache: 'M4 6h16v4H4z M4 12h16v6H4z',
      registry: 'M4 5h16v6H4z M4 13h10v6H4z',
      startup: 'M6 20V6h9l3 3v11z M9 3h6',
      apps: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
      process: 'M4 7h16 M4 12h16 M4 17h16',
      network: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M2 12h20 M12 4c2.5 2.4 2.5 13.6 0 16',
      tweaks: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v3 M12 19v3 M2 12h3 M19 12h3',
      perf: 'M4 18a8 8 0 1 1 16 0 M12 18l4-5',
      bios: 'M5 4h14v16H5z M8 8h8 M8 12h8 M8 16h5',
      bolt: 'M13 2L4 14h6l-1 8 9-12h-6z',
      refresh: 'M20 11a8 8 0 1 0-2.3 6.7 M20 5v6h-6',
      arrow: 'M5 12h14 M13 6l6 6-6 6',
      check: 'M5 13l4 4L19 7',
      alert: 'M12 3l9 16H3z M12 9v5 M12 17h.01',
      info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 11v6 M12 7h.01',
      close: 'M6 6l12 12 M18 6L6 18',
      shield: 'M12 3l7 3v5.5c0 4.3-2.9 7.9-7 9.2-4.1-1.3-7-4.9-7-9.2V6z',
      memory: 'M7 4h10v16H7z M4 9h3 M4 15h3 M17 9h3 M17 15h3',
      main: 'M4 5h16v14H4z M8 9h8 M8 13h5',
    };

    function BrandMark() {
      return h('svg', {
        width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true,
      },
        h('path', { d: 'M12 3l7 3v5.5c0 4.3-2.9 7.9-7 9.2-4.1-1.3-7-4.9-7-9.2V6z' }),
        h('path', { d: 'M8.7 12.1l2.2 2.2 4.4-4.5' }));
    }

    function Icon({ name, size = 16 }) {
      const path = ICONS[name];
      if (!path) return null;
      const edge = Number(size) || 16;
      return h('svg', {
        width: edge, height: edge, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true, style: { flex: 'none' },
      }, h('path', { d: path }));
    }

    function Badge({ tone = 'muted', children }) {
      const klass = tone === 'warn' ? 'medium' : tone === 'bad' ? 'high' : tone === 'info' ? 'muted' : tone || 'muted';
      return h('span', { className: `dco-badge ${klass}` }, children);
    }

    function Spinner({ text }) {
      return h('div', { className: 'dco-skeleton', role: 'status', 'aria-live': 'polite' },
        h('span', { className: 'dco-spinner' }), text || '');
    }

    function Empty({ text }) {
      return h('div', { className: 'dco-empty' },
        h(Icon, { name: 'info', size: 22 }),
        h('div', null, text));
    }

    function Ring({ percent = 0, label, tone = '', size = 58, labelSize = 11.5 }) {
      const edge = Number(size) || 58;
      const radius = (edge - 8) / 2;
      const circumference = 2 * Math.PI * radius;
      const value = Math.max(0, Math.min(100, Number(percent) || 0));
      const color = tone === 'bad'
        ? 'var(--dsw-alias-state-error-primary)'
        : tone === 'warn'
          ? 'var(--dsw-alias-state-warn-primary)'
          : 'var(--dsw-alias-brand-primary)';
      return h('div', { className: 'dco-ring', style: { width: edge, height: edge } },
        h('svg', { width: edge, height: edge, viewBox: `0 0 ${edge} ${edge}`, 'aria-hidden': true },
          h('circle', {
            cx: edge / 2, cy: edge / 2, r: radius, fill: 'none', strokeWidth: 5,
            stroke: 'color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent)',
          }),
          h('circle', {
            cx: edge / 2, cy: edge / 2, r: radius, fill: 'none', stroke: color, strokeWidth: 5,
            strokeLinecap: 'round', strokeDasharray: `${(value / 100) * circumference} ${circumference}`,
            transform: `rotate(-90 ${edge / 2} ${edge / 2})`,
          })),
        h('div', { className: 'dco-ring-label', style: { fontSize: labelSize } }, label));
    }

    function Switch({ checked = false, disabled = false, label, onChange }) {
      return h('button', {
        type: 'button', role: 'switch', 'aria-checked': checked ? 'true' : 'false',
        'aria-label': label, className: 'dco-switch', disabled: Boolean(disabled),
        onClick: () => onChange(!checked),
      });
    }

    function Dialog({ dialog, onClose }) {
      const ref = React.useRef(null);
      const [busy, setBusy] = React.useState(false);
      React.useEffect(() => {
        const node = ref.current;
        if (!node) return undefined;
        if (typeof node.showModal === 'function' && !node.open) node.showModal();
        return () => {
          if (node.open) node.close();
        };
      }, []);
      const confirm = async () => {
        if (busy) return;
        setBusy(true);
        try {
          await dialog.run?.();
          onClose();
        } catch {
          setBusy(false);
        }
      };
      return h('dialog', {
        ref, className: 'dco-dialog',
        onCancel: event => { event.preventDefault(); onClose(); },
        onClick: event => { if (event.target === ref.current) onClose(); },
      },
        h('div', { className: 'dco-dialog-form' },
          h('div', { className: 'dco-dialog-head' },
            h('h3', { className: 'dco-dialog-title' }, dialog.title),
            dialog.riskLabel ? h(Badge, { tone: dialog.danger ? 'high' : 'medium' }, dialog.riskLabel) : null),
          h('div', { className: 'dco-dialog-body' }, dialog.body),
          dialog.detail ? h('div', { className: 'dco-dialog-note' }, dialog.detail) : null,
          dialog.warn ? h('div', { className: 'dco-tip', style: { margin: '10px 20px 0' } },
            h(Icon, { name: 'alert', size: 14 }), dialog.warn) : null,
          h('div', { className: 'dco-dialog-foot' },
            h('button', { type: 'button', className: 'dco-btn', onClick: onClose, disabled: busy },
              dialog.cancelLabel || '取消'),
            h('button', {
              type: 'button', className: `dco-btn ${dialog.danger ? 'danger' : 'primary'}`,
              onClick: confirm, disabled: busy,
            },
              busy ? h('span', { className: 'dco-spinner' }) : null,
              dialog.confirmLabel || '确定'))));
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, 'zh', zh), 'computer-optimizer: locale zh');
        ctx.effect(() => ctx.locale.register(NS, 'en', en), 'computer-optimizer: locale en');

        const t = ctx.locale.bind(NS);
        const tr = (key, vars) => {
          let text = t(key);
          for (const [name, value] of Object.entries(vars || {})) {
            text = text.split(`{${name}}`).join(String(value));
          }
          return text;
        };
        const localized = (zhText, enText) => (ctx.locale.getSnapshot().active === 'en' ? enText : zhText);
        const request = async payload => {
          const response = await fetch('/api/computer-optimizer', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(payload),
          });
          const body = await response.json().catch(() => ({}));
          if (!response.ok || body.ok === false) {
            throw new Error(body.error || `请求失败（${response.status}）`);
          }
          return body.data;
        };

        const CACHE_KEYS = {
          'user-temp': ['ctUserTemp', 'ctUserTempDesc'],
          'windows-temp': ['ctWindowsTemp', 'ctWindowsTempDesc'],
          prefetch: ['ctPrefetch', 'ctPrefetchDesc'],
          thumbnails: ['ctThumbnails', 'ctThumbnailsDesc'],
          inetcache: ['ctInetcache', 'ctInetcacheDesc'],
          'd3d-cache': ['ctD3d', 'ctD3dDesc'],
          'crash-dumps': ['ctCrashDumps', 'ctCrashDumpsDesc'],
          wer: ['ctWer', 'ctWerDesc'],
          wupdate: ['ctWupdate', 'ctWupdateDesc'],
          'delivery-optimization': ['ctDelivery', 'ctDeliveryDesc'],
          'old-logs': ['ctOldLogs', 'ctOldLogsDesc'],
          'browser-cache': ['ctBrowser', 'ctBrowserDesc'],
          'npm-cache': ['ctNpm', 'ctNpmDesc'],
          'recycle-bin': ['ctRecycle', 'ctRecycleDesc'],
        };
        const TWEAK_KEYS = {
          'power-high': ['twPowerHigh', 'twPowerHighDesc'],
          'hibernate-off': ['twHibernate', 'twHibernateDesc'],
          'startup-delay-off': ['twStartupDelay', 'twStartupDelayDesc'],
          'visual-effects': ['twVisual', 'twVisualDesc'],
          'transparency-off': ['twTransparency', 'twTransparencyDesc'],
          'game-dvr-off': ['twGameDvr', 'twGameDvrDesc'],
          'telemetry-off': ['twTelemetry', 'twTelemetryDesc'],
          'bing-search-off': ['twBing', 'twBingDesc'],
          'long-paths': ['twLongPaths', 'twLongPathsDesc'],
          'delivery-download': ['twDelivery', 'twDeliveryDesc'],
        };
        const REG_KEYS = { uninstall: 'regCatUninstall', mui: 'regCatMui', appPaths: 'regCatAppPaths', shared: 'regCatShared' };
        const STARTUP_KEYS = {
          'hkcu-run': 'stSrcHkcuRun',
          'hkcu-runonce': 'stSrcHkcuRunOnce',
          'hklm-run': 'stSrcHklmRun',
          'hklm-runonce': 'stSrcHklmRunOnce',
          'hklm-run-wow': 'stSrcHklmRunWow',
          'user-startup': 'stSrcUserStartup',
          'common-startup': 'stSrcCommonStartup',
        };
        const cacheName = item => { const keys = CACHE_KEYS[item?.id]; return keys ? t(keys[0]) : (item?.name || ''); };
        const cacheDesc = item => { const keys = CACHE_KEYS[item?.id]; return keys ? t(keys[1]) : (item?.description || ''); };
        const tweakName = item => { const keys = TWEAK_KEYS[item?.id]; return keys ? t(keys[0]) : (item?.name || ''); };
        const tweakDesc = item => { const keys = TWEAK_KEYS[item?.id]; return keys ? t(keys[1]) : (item?.description || ''); };
        const regCategoryName = category => { const key = REG_KEYS[category?.id]; return key ? t(key) : (category?.name || category?.id || ''); };
        const startupSource = item => { const key = STARTUP_KEYS[item?.source]; return key ? t(key) : (item?.sourceLabel || item?.source || ''); };

    function Nebula({ nodes, recommended, selected, scanning, onToggle, onScan }) {
      const hostRef = React.useRef(null);
      const canvasRef = React.useRef(null);
      const [hover, setHover] = React.useState(null);
      const [size, setSize] = React.useState({ w: 900, h: 440 });
      const layoutRef = React.useRef({ nodes: [], links: [] });
      const screenRef = React.useRef([]);
      const stateRef = React.useRef({ selected, recommended, hoverKey: null });
      const labelsRef = React.useRef({});
      const scanSentRef = React.useRef(-1);
      const onScanRef = React.useRef(onScan);
      onScanRef.current = onScan;
      stateRef.current = { selected, recommended, hoverKey: hover?.key || null };
      labelsRef.current = {
        cache: t('nebulaClusterCache'),
        startup: t('nebulaClusterStartup'),
        tweak: t('nebulaClusterTweak'),
        system: t('nebulaClusterSystem'),
      };

      React.useEffect(() => {
        const host = hostRef.current;
        if (!host) return undefined;
        const observe = () => {
          const width = Math.max(320, Math.round(host.clientWidth || 900));
          setSize(prev => (prev.w === width ? prev : { ...prev, w: width }));
        };
        observe();
        if (typeof ResizeObserver === 'undefined') {
          window.addEventListener('resize', observe);
          return () => window.removeEventListener('resize', observe);
        }
        const observer = new ResizeObserver(observe);
        observer.observe(host);
        return () => observer.disconnect();
      }, []);

      React.useEffect(() => {
        const placed = [];
        const byCluster = new Map();
        for (const node of nodes) {
          if (!byCluster.has(node.cluster)) byCluster.set(node.cluster, []);
          byCluster.get(node.cluster).push(node);
        }
        const heavy = new Set([...nodes]
          .sort((a, b) => (b.weight || 0) - (a.weight || 0))
          .slice(0, 10)
          .map(node => node.key));
        for (const [id, list] of byCluster) {
          const base = vecNormalize(NEBULA_CLUSTERS[id]?.dir || [0, 0, 1]);
          const up = Math.abs(base[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
          const tangent1 = vecNormalize(vecCross(up, base));
          const tangent2 = vecCross(base, tangent1);
          for (const node of list) {
            const angle = nebulaHash(`${node.key}:a`) * Math.PI * 2;
            const spread = Math.sqrt(nebulaHash(`${node.key}:r`)) * 0.62;
            const point = vecNormalize([
              base[0] + tangent1[0] * Math.cos(angle) * spread + tangent2[0] * Math.sin(angle) * spread,
              base[1] + tangent1[1] * Math.cos(angle) * spread + tangent2[1] * Math.sin(angle) * spread,
              base[2] + tangent1[2] * Math.cos(angle) * spread + tangent2[2] * Math.sin(angle) * spread,
            ]);
            const shell = 0.88 + nebulaHash(`${node.key}:d`) * 0.24;
            placed.push({
              ...node,
              x: point[0] * shell, y: point[1] * shell, z: point[2] * shell,
              r: nebulaRadius(node),
              color: NEBULA_CLUSTERS[id]?.color || '#9fb4d8',
              labelWeight: heavy.has(node.key),
              index: placed.length,
            });
          }
        }
        const links = [];
        for (let i = 0; i < placed.length; i += 1) {
          const nearest = [];
          for (let j = 0; j < placed.length; j += 1) {
            if (i === j) continue;
            const distance = Math.hypot(placed[j].x - placed[i].x, placed[j].y - placed[i].y, placed[j].z - placed[i].z);
            nearest.push({ j, distance });
          }
          nearest.sort((a, b) => a.distance - b.distance);
          for (const item of nearest.slice(0, 2)) {
            if (i < item.j) links.push({ a: placed[i].key, b: placed[item.j].key });
          }
        }
        const stars = [];
        for (let index = 0; index < 150; index += 1) {
          stars.push({
            x: nebulaHash(`sx${index}`),
            y: nebulaHash(`sy${index}`),
            size: 0.4 + nebulaHash(`sr${index}`),
            alpha: 0.05 + nebulaHash(`sa${index}`) * 0.28,
            phase: index * 1.7,
          });
        }
        const dust = [];
        for (let index = 0; index < 1000; index += 1) {
          const theta = nebulaHash(`dtheta${index}`) * Math.PI * 2;
          const phi = Math.acos(1 - 2 * nebulaHash(`dphi${index}`));
          dust.push({
            x: Math.sin(phi) * Math.cos(theta),
            y: Math.cos(phi),
            z: Math.sin(phi) * Math.sin(theta),
            size: 0.4 + nebulaHash(`ds${index}`) * 1.2,
            alpha: 0.07 + nebulaHash(`dv${index}`) * 0.24,
            phase: index,
          });
        }
        layoutRef.current = { nodes: placed, links, stars, dust };
      }, [nodes]);

      React.useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return undefined;
        const ratio = window.devicePixelRatio || 1;
        canvas.width = Math.round(size.w * ratio);
        canvas.height = Math.round(size.h * ratio);
        canvas.style.width = `${size.w}px`;
        canvas.style.height = `${size.h}px`;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        let frame = 0;
        const started = performance.now();
        const paint = now => {
          const elapsed = now - started;
          screenRef.current = drawNebula(ctx, size.w, size.h, layoutRef.current, stateRef.current, elapsed, scanning, labelsRef.current);
          if (scanning) {
            const total = layoutRef.current.nodes.length;
            const index = total ? Math.floor(elapsed / 210) % total : -1;
            if (index !== scanSentRef.current) {
              scanSentRef.current = index;
              const node = layoutRef.current.nodes[index];
              onScanRef.current?.({ index, total, label: node ? node.label : '' });
            }
          } else if (scanSentRef.current !== -1) {
            scanSentRef.current = -1;
          }
          frame = requestAnimationFrame(paint);
        };
        frame = requestAnimationFrame(paint);
        return () => cancelAnimationFrame(frame);
      }, [size, scanning]);

      const pick = event => {
        const canvas = canvasRef.current;
        if (!canvas) return null;
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        let found = null;
        let distance = 16;
        for (const node of screenRef.current) {
          if (!node.front) continue;
          const next = Math.hypot(node.sx - x, node.sy - y);
          if (next < distance) {
            distance = next;
            found = node;
          }
        }
        return found;
      };

      return h('div', { className: 'dco-nebula', ref: hostRef },
        h('canvas', {
          ref: canvasRef,
          role: 'img',
          'aria-label': t('aiMapAria'),
          onMouseMove: event => {
            const node = pick(event);
            setHover(node || null);
            if (canvasRef.current) canvasRef.current.style.cursor = node && node.state !== 'blocked' ? 'pointer' : 'default';
          },
          onMouseLeave: () => setHover(null),
          onClick: event => {
            const node = pick(event);
            if (node && node.state !== 'blocked') onToggle(node);
          },
        }),
        hover ? h('div', {
          className: 'dco-nebula-tip',
          style: { left: Math.max(90, Math.min(size.w - 90, hover.sx)), top: Math.max(70, hover.sy) },
        },
          h('b', null, hover.label),
          h('span', null, hover.hint),
          h('span', null,
            hover.state === 'blocked' ? t('aiNodeBlocked')
              : hover.state === 'on' ? t('aiNodeOn')
                : hover.state === 'off' ? t('aiNodeOff')
                  : t('aiNodeReady')),
        ) : null);
    }
    function App() {
          React.useSyncExternalStore(
            listener => ctx.locale.subscribe(listener),
            () => ctx.locale.getSnapshot(),
          );

          const [tab, setTab] = React.useState('overview');
          const [busy, setBusy] = React.useState('');
          const [error, setError] = React.useState('');
          const [notice, setNotice] = React.useState('');
          const [dialog, setDialog] = React.useState(null);

          const [overview, setOverview] = React.useState(null);
          const [cache, setCache] = React.useState(null);
          const [selectedCache, setSelectedCache] = React.useState(() => new Set());
          const [registry, setRegistry] = React.useState(null);
          const [lastBackup, setLastBackup] = React.useState('');
          const [selectedReg, setSelectedReg] = React.useState(() => new Set());
          const [startup, setStartup] = React.useState(null);
          const [apps, setApps] = React.useState(null);
          const [appQuery, setAppQuery] = React.useState('');
          const [tweaks, setTweaks] = React.useState(null);
          const [bios, setBios] = React.useState(null);
          const [ai, setAi] = React.useState(null);
          const [universe, setUniverse] = React.useState(null);
          const [aiScan, setAiScan] = React.useState(null);
          const [aiSelected, setAiSelected] = React.useState(() => new Set());
          const [health, setHealth] = React.useState(null);
          const [processes, setProcesses] = React.useState(null);
          const [procQuery, setProcQuery] = React.useState('');
          const [procSort, setProcSort] = React.useState('memory');
          const [network, setNetwork] = React.useState(null);
          const [netTest, setNetTest] = React.useState(null);
          const [perf, setPerf] = React.useState(null);

          React.useEffect(() => {
            if (!notice) return undefined;
            const timer = setTimeout(() => setNotice(''), 9000);
            return () => clearTimeout(timer);
          }, [notice]);

          const fail = exception => {
            const message = exception?.message || t('loadFailed');
            setError(/仅支持 Windows|supports Windows only/i.test(message) ? t('unsupported') : message);
          };

          // One owner per operation: a late `finally` never clears a newer operation's busy state.
          const run = async (key, operation) => {
            setBusy(key);
            setError('');
            try {
              return await operation();
            } catch (exception) {
              fail(exception);
              return null;
            } finally {
              setBusy(prev => (prev === key ? '' : prev));
            }
          };

          const loadOverview = () => run('overview', async () => {
            const data = await request({ action: 'overview' });
            setOverview(data);
          });

          const loadCache = () => run('cache', async () => {
            const data = await request({ action: 'cache.scan' });
            setCache(data);
            setSelectedCache(new Set(data.targets.filter(item => item.defaultOn && item.available && !item.blocked).map(item => item.id)));
          });

          const loadRegistry = () => run('registry', async () => {
            setRegistry(await request({ action: 'registry.scan' }));
            setSelectedReg(new Set());
          });

          const loadStartup = () => run('startup', async () => {
            setStartup(await request({ action: 'startup.list' }));
          });

          const loadApps = (force) => run('apps', async () => {
            setApps(await request({ action: 'apps.list', force: Boolean(force) }));
          });

          const loadTweaks = () => run('tweaks', async () => {
            setTweaks(await request({ action: 'tweaks.list' }));
          });

          const loadBios = () => run('bios', async () => {
            setBios(await request({ action: 'bios.report' }));
          });

          const loadHealth = () => run('health', async () => {
            setHealth(await request({ action: 'health.check' }));
          });

          const loadProcesses = () => run('process', async () => {
            setProcesses(await request({ action: 'process.list' }));
          });

          const loadNetwork = () => run('network', async () => {
            setNetwork(await request({ action: 'network.adapters' }));
          });

          const loadPerf = () => run('perf', async () => {
            setPerf(await request({ action: 'perf.history' }));
          });

          const loadAi = () => run('ai', async () => {
            const result = await request({ action: 'ai.plan' });
            setAi(result);
            const keys = new Set();
            for (const step of result.steps || []) {
              if (step.risk !== 'low') continue;
              for (const key of stepKeysFor(step)) keys.add(key);
            }
            setAiSelected(keys);
          });

          const loadMap = () => run('ai-map', async () => {
            setUniverse(await request({ action: 'ai.map' }));
          });

          const loaders = {
            overview: loadOverview, cache: loadCache, registry: loadRegistry, startup: loadStartup,
            apps: () => loadApps(false), tweaks: loadTweaks, bios: loadBios,
            health: loadHealth, process: loadProcesses, network: loadNetwork, perf: loadPerf,
            ai: loadMap,
          };

          React.useEffect(() => {
            const stateForTab = {
              overview, cache, registry, startup, apps, tweaks, bios,
              health, process: processes, network, perf, ai: universe,
            };
            if (!stateForTab[tab]) loaders[tab]();
          }, [tab]);

          const refresh = () => {
            if (tab === 'apps') loadApps(true);
            else if (tab === 'ai') loadMap();
            else loaders[tab]();
          };

          const switchTab = next => {
            setTab(next);
            setNotice('');
            setError('');
          };

          const powerName = (() => {
            const id = overview?.powerScheme;
            if (id === POWER_HIGH) return t('powerHigh');
            if (id === POWER_BALANCED) return t('powerBalanced');
            if (id === POWER_SAVER) return t('powerSaver');
            return id ? t('powerCustom') : '—';
          })();

          const cleanCache = () => {
            const ids = [...selectedCache];
            if (!ids.length) return;
            const chosen = (cache?.targets || []).filter(item => ids.includes(item.id));
            const total = chosen.reduce((sum, item) => sum + (Number(item.bytes) || 0), 0);
            const adminCount = chosen.filter(item => item.admin).length;
            setDialog({
              title: t('cacheCleanTitle'),
              body: h('div', null,
                h('div', { style: { color: 'var(--dsw-alias-label-primary)', marginBottom: 8 } }, tr('cacheSelected', { n: ids.length, size: fmtBytes(total) })),
                chosen.map(item => h('div', { key: item.id, style: { display: 'flex', justifyContent: 'space-between', gap: 12, padding: '3px 0' } },
                  h('span', null, cacheName(item)),
                  h('span', { className: 'dco-mono' }, fmtBytes(item.bytes))))),
              detail: adminCount && !cache?.admin ? `${t('cacheNote')} ${tr('cacheUacNote', { n: adminCount })}` : t('cacheNote'),
              confirmLabel: t('cacheCleanConfirm'),
              cancelLabel: t('dialogCancel'),
              run: () => run('cache-clean', async () => {
                const result = await request({ action: 'cache.clean', targets: ids, confirm: true });
                const failed = result.failed || [];
                const failureText = failed.length ? ` · ${t('cacheFailed')}: ${failed.map(row => cacheName(row)).join(' / ')}` : '';
                setNotice(`${tr('cacheResult', { freed: fmtBytes(result.freed), skipped: result.skipped })}${failureText}`);
                await loadCache();
              }),
            });
          };

          const cleanRegistry = () => {
            const ids = [...selectedReg];
            if (!ids.length) return;
            const chosen = (registry?.entries || []).filter(item => ids.includes(item.id));
            setDialog({
              title: t('regCleanTitle'),
              body: h('div', null,
                h('div', { style: { color: 'var(--dsw-alias-label-primary)', marginBottom: 8 } }, tr('regSelected', { n: ids.length })),
                chosen.slice(0, 8).map(item => h('div', { key: item.id, className: 'dco-mono', style: { whiteSpace: 'normal', margin: '2px 0' } }, item.label)),
                chosen.length > 8 ? h('div', { style: { marginTop: 4 } }, `+ ${chosen.length - 8}`) : null),
              detail: t('regNote'),
              confirmLabel: t('regCleanConfirm'),
              cancelLabel: t('dialogCancel'),
              run: () => run('registry-clean', async () => {
                const result = await request({ action: 'registry.clean', ids, confirm: true });
                const failed = result.failed ? ` · ${tr('regFailed', { n: result.failed })}` : '';
                setLastBackup(result.backupDir || '');
                setNotice(`${tr('regDeleted', { n: result.deleted })}${failed} · ${tr('regBackup', { dir: result.backupDir })}`);
                await loadRegistry();
              }),
            });
          };

          const toggleStartup = (item, enabled) => {
            const apply = () => run(`startup-${item.id}`, async () => {
              await request({ action: 'startup.set', id: item.id, enabled, confirm: true });
              setStartup(await request({ action: 'startup.list' }));
            });
            if (item.requiresAdmin && startup && !startup.admin) {
              setDialog({
                title: enabled ? t('stEnableTitle') : t('stDisableTitle'),
                body: h('div', null, item.name),
                detail: t('stNote'),
                confirmLabel: t('dialogUnderstand'),
                cancelLabel: t('dialogCancel'),
                run: apply,
              });
            } else {
              apply();
            }
          };

          const applyTweak = (item, enabled) => {
            const apply = () => run(`tweak-${item.id}`, async () => {
              await request({ action: 'tweaks.set', id: item.id, enabled, confirm: true });
              setTweaks(await request({ action: 'tweaks.list' }));
            });
            if (item.risk === 'medium') {
              setDialog({
                title: tweakName(item),
                body: tweakDesc(item),
                detail: t('twNote'),
                confirmLabel: t('dialogUnderstand'),
                cancelLabel: t('dialogCancel'),
                run: apply,
              });
            } else {
              apply();
            }
          };

          const runMemory = () => run('memory-clean', async () => {
            const result = await request({ action: 'memory.clean' });
            const fresh = await request({ action: 'overview' });
            setOverview(fresh);
            setNotice(tr('memResult', { freed: fmtBytes(result.freed), n: result.trimmed }));
          });

          const startUninstall = app => {
            setDialog({
              title: tr('appDialogTitle', { name: app.name }),
              body: h('div', null,
                h('div', { style: { color: 'var(--dsw-alias-label-primary)', marginBottom: 6 } }, `${app.publisher || t('unknown')} · ${app.version || '—'}`),
                h('div', null, t('appDialogBody')),
                h('div', { className: 'dco-dialog-note' },
                  h('div', { style: { marginBottom: 4 } }, t('appCommand')),
                  h('code', { className: 'dco-mono dco-mono-wrap' }, app.uninstallString || app.quietUninstallString || '—'))),
              confirmLabel: t('appConfirm'),
              cancelLabel: t('dialogCancel'),
              run: () => run('apps-uninstall', async () => {
                const result = await request({ action: 'apps.uninstall', id: app.id, mode: 'interactive', confirm: true });
                setNotice(tr('appLaunched', { name: result.name }));
                loadApps(true);
              }),
            });
          };

          const rebootBios = () => {
            setDialog({
              title: t('biosRebootTitle'),
              danger: true,
              riskLabel: t('dialogDanger'),
              body: t('biosRebootBody'),
              warn: t('biosRebootWarn'),
              confirmLabel: t('biosRebootConfirm'),
              cancelLabel: t('dialogCancel'),
              run: () => run('bios-reboot', async () => {
                await request({ action: 'bios.reboot', confirm: true });
                setNotice(t('biosRebootScheduled'));
              }),
            });
          };

          const killProcess = item => {
            setDialog({
              title: t('procKillTitle'),
              danger: true,
              riskLabel: t('dialogDanger'),
              body: tr('procKillBody', { name: item.name, pid: item.pid }),
              detail: t('procNote'),
              confirmLabel: t('procKill'),
              cancelLabel: t('dialogCancel'),
              run: () => run('process-kill', async () => {
                await request({ action: 'process.kill', pid: item.pid, confirm: true });
                setNotice(tr('procKilled', { name: item.name }));
                await loadProcesses();
              }),
            });
          };

          const runNetTest = () => run('network-test', async () => {
            setNetTest(await request({ action: 'network.test' }));
          });

          const flushDnsClick = () => {
            setDialog({
              title: t('netFlushTitle'),
              body: t('netFlushBody'),
              confirmLabel: t('netFlush'),
              cancelLabel: t('dialogCancel'),
              run: () => run('network-flush', async () => {
                await request({ action: 'network.flush', confirm: true });
                setNotice(t('netFlushed'));
              }),
            });
          };

          const runPerf = kind => run(`perf-${kind}`, async () => {
            const action = kind === 'cpu' ? 'perf.cpu' : kind === 'disk' ? 'perf.disk' : 'perf.memory';
            const result = await request({ action });
            setPerf(prev => ({ ...(prev || {}), [kind]: result }));
          });

          const scoreTone = value => (value >= 80 ? 'low' : value >= 60 ? 'medium' : 'high');

          const toggleNode = node => {
            if (!node || node.state === 'blocked') return;
            setAiSelected(prev => {
              const next = new Set(prev);
              if (next.has(node.key)) next.delete(node.key);
              else next.add(node.key);
              return next;
            });
          };

          const toggleStep = step => {
            const keys = stepKeysFor(step);
            if (!keys.length) return;
            setAiSelected(prev => {
              const all = keys.every(key => prev.has(key));
              const next = new Set(prev);
              for (const key of keys) {
                if (all) next.delete(key);
                else next.add(key);
              }
              return next;
            });
          };

          const buildSelectedSteps = () => {
            const byKey = new Map((universe?.nodes || []).map(node => [node.key, node]));
            const planByKey = new Map();
            for (const step of ai?.steps || []) {
              for (const key of stepKeysFor(step)) planByKey.set(key, step);
            }
            const cacheTargets = new Set();
            const steps = [];
            const seen = new Set();
            for (const key of aiSelected) {
              const planned = planByKey.get(key);
              if (planned) {
                if (planned.action === 'cache.clean') {
                  cacheTargets.add(key.slice(6));
                  continue;
                }
                const signature = `${planned.action}:${JSON.stringify(planned.params || {})}`;
                if (seen.has(signature)) continue;
                seen.add(signature);
                steps.push({
                  action: planned.action, params: planned.params, title: planned.title,
                  reason: planned.reason, impact: planned.impact, risk: planned.risk,
                });
                continue;
              }
              const node = byKey.get(key);
              if (!node || node.state === 'blocked') continue;
              if (key.startsWith('cache:')) {
                cacheTargets.add(key.slice(6));
              } else if (key.startsWith('startup:')) {
                const on = node.state === 'on';
                steps.push({
                  action: 'startup.set',
                  params: { id: key.slice(8), enabled: !on },
                  title: `${on ? t('aiDisableStartup') : t('aiEnableStartup')}${node.label}`,
                  reason: t('aiManualPick'), impact: '', risk: 'low',
                });
              } else if (key.startsWith('tweak:')) {
                const on = node.state === 'on';
                steps.push({
                  action: 'tweaks.set',
                  params: { id: key.slice(6), enabled: !on },
                  title: `${on ? t('aiTurnOff') : t('aiTurnOn')}${node.label}`,
                  reason: t('aiManualPick'), impact: '', risk: node.risk || 'low',
                });
              } else if (key === 'memory') {
                steps.push({ action: 'memory.clean', params: {}, title: t('aiMemoryStep'), reason: t('aiManualPick'), impact: '', risk: 'low' });
              } else if (key === 'network') {
                steps.push({ action: 'network.flush', params: {}, title: t('aiDnsStep'), reason: t('aiManualPick'), impact: '', risk: 'low' });
              }
            }
            if (cacheTargets.size) {
              steps.unshift({
                action: 'cache.clean',
                params: { targets: [...cacheTargets] },
                title: tr('aiCacheStep', { n: cacheTargets.size }),
                reason: t('aiManualPick'), impact: '', risk: 'low',
              });
            }
            return steps;
          };

          const applySelection = () => {
            const steps = buildSelectedSteps();
            if (!steps.length) return;
            if (steps.length > 12) {
              setNotice(t('aiTooMany'));
              return;
            }
            setDialog({
              title: t('aiApplyTitle'),
              body: h('div', null, steps.map((step, index) => h('div', {
                key: index,
                style: { padding: '8px 0', borderTop: index ? '1px solid var(--dsw-alias-border-l1)' : '0' },
              },
                h('div', { className: 'dco-row-title' },
                  h('span', { className: 'dco-row-name' }, step.title),
                  h(Badge, { tone: step.risk === 'medium' ? 'medium' : 'low' }, step.risk === 'medium' ? t('riskMedium') : t('riskLow'))),
                h('div', { className: 'dco-row-desc' }, step.reason || t('aiManualPick'))))),
              detail: t('aiApplyNote'),
              confirmLabel: t('aiApplyConfirm'),
              cancelLabel: t('dialogCancel'),
              run: () => run('ai-apply', async () => {
                const result = await request({
                  action: 'ai.apply',
                  steps: steps.map(step => ({ action: step.action, params: step.params })),
                  confirm: true,
                });
                setAi(prev => (prev ? { ...prev, results: result.results } : prev));
                setAiSelected(new Set());
                setNotice(tr('aiApplied', { ok: result.applied || 0, total: result.results.length }));
                loadOverview();
              }),
            });
          };

          const header = () => h('header', { className: 'dco-head' },
            h('div', { className: 'dco-brand' },
              h('div', { className: 'dco-mark' }, h(BrandMark)),
              h('div', null,
                h('div', { className: 'dco-title' }, t('appName')),
                h('div', { className: 'dco-sub' }, t('tagline')))),
            h('div', { className: 'dco-head-right' },
              overview ? h('span', { className: `dco-chip ${overview.admin ? 'dco-chip-a' : 'dco-chip-w'}` },
                h(Icon, { name: 'shield', size: 12 }), overview.admin ? t('admin') : t('user')) : null,
              h('button', { type: 'button', className: 'dco-btn sm', onClick: refresh, disabled: Boolean(busy) },
                h(Icon, { name: 'arrow', size: 13 }), t('refresh'))));

          const tabs = () => h('nav', { className: 'dco-tabs', role: 'tablist', 'aria-label': t('appName') },
            ['overview', 'health', 'ai', 'cache', 'registry', 'startup', 'apps', 'process', 'network', 'tweaks', 'perf', 'bios'].map(key => h('button', {
              key, type: 'button', role: 'tab', className: 'dco-tab',
              id: `dco-tab-${key}`, 'aria-controls': `dco-panel-${key}`,
              tabIndex: tab === key ? 0 : -1,
              'aria-selected': tab === key ? 'true' : 'false',
              onClick: () => switchTab(key),
            }, h(Icon, { name: key, size: 14 }), t(`tab${key.charAt(0).toUpperCase()}${key.slice(1)}`))));

          const banner = () => (error || notice)
            ? h('div', { className: `dco-notice ${error ? 'error' : 'ok'}`, role: error ? 'alert' : 'status' },
                h(Icon, { name: error ? 'alert' : 'check', size: 15 }),
                h('div', { className: 'dco-grow' }, error ? `${t('errPrefix')}${error}` : notice),
                h('button', {
                  type: 'button', className: 'dco-btn ghost sm', 'aria-label': t('close'),
                  onClick: () => { setError(''); setNotice(''); },
                }, h(Icon, { name: 'close', size: 12 })))
            : null;

          const loadingRow = text => h('div', { className: 'dco-list' }, h(Spinner, { text: text || t('loading') }));

          const errorBox = () => h('div', { className: 'dco-list' },
            h(Empty, { text: t('loadFailed') }),
            h('div', { style: { textAlign: 'center', paddingBottom: 16 } },
              h('button', { type: 'button', className: 'dco-btn', onClick: refresh }, t('retry'))));

          const kv = (key, value) => h('div', { className: 'dco-kv-row', key },
            h('span', { className: 'dco-kv-key' }, key), h('span', { className: 'dco-kv-val' }, value || '—'));

          const overviewPanel = () => {
            if (!overview) return error ? errorBox() : loadingRow(t('loading'));
            const mem = overview.memory || { used: 0, free: 0, total: 1, percent: 0 };
            const systemDisk = (overview.disks || []).find(disk => String(disk.name || '').toUpperCase().startsWith('C:')) || (overview.disks || [])[0];
            const uptime = Number(overview.uptimeSeconds) || 0;
            const days = Math.floor(uptime / 86400);
            const hours = Math.floor((uptime % 86400) / 3600);
            const minutes = Math.floor((uptime % 3600) / 60);
            const uptimeText = days > 0 ? tr('ovDays', { n: days }) : tr('ovHours', { h: hours, m: minutes });
            const diskTone = systemDisk && systemDisk.percent >= 90 ? 'bad' : systemDisk && systemDisk.percent >= 80 ? 'warn' : '';
            const memTone = mem.percent >= 90 ? 'bad' : mem.percent >= 80 ? 'warn' : '';

            return h(React.Fragment, null,
              h('div', { className: 'dco-grid' },
                h('div', { className: 'dco-card' }, h('div', { className: 'dco-stat' },
                  h(Ring, { percent: mem.percent, label: `${mem.percent}%`, tone: memTone }),
                  h('div', { className: 'dco-stat-main' },
                    h('div', { className: 'dco-stat-label' }, t('ovMemory')),
                    h('div', { className: 'dco-stat-value' }, fmtBytes(mem.used)),
                    h('div', { className: 'dco-stat-foot' }, tr('ovFreeOf', { free: fmtBytes(mem.free), total: fmtBytes(mem.total) }))))),
                h('div', { className: 'dco-card' }, h('div', { className: 'dco-stat' },
                  h(Ring, { percent: systemDisk?.percent || 0, label: `${systemDisk?.percent || 0}%`, tone: diskTone }),
                  h('div', { className: 'dco-stat-main' },
                    h('div', { className: 'dco-stat-label' }, t('ovDisk')),
                    h('div', { className: 'dco-stat-value' }, fmtBytes(systemDisk?.free || 0)),
                    h('div', { className: 'dco-stat-foot' }, systemDisk ? tr('ovFreeOf', { free: fmtBytes(systemDisk.free), total: fmtBytes(systemDisk.total) }) : t('none'))))),
                h('div', { className: 'dco-card' },
                  h('div', { className: 'dco-stat-label' }, t('ovUptime')),
                  h('div', { className: 'dco-stat-value' }, uptimeText),
                  h('div', { className: 'dco-stat-foot' }, overview.hostname || '')),
                h('div', { className: 'dco-card' },
                  h('div', { className: 'dco-stat-label' }, t('ovPower')),
                  h('div', { className: 'dco-stat-value' }, powerName),
                  h('div', { className: 'dco-stat-foot' }, overview.admin ? t('admin') : t('user')),
                  h('div', { style: { marginTop: 10 } },
                    h('button', { type: 'button', className: 'dco-btn sm', onClick: () => switchTab('tweaks') }, t('ovOpenTweaks'))))),
              h('div', { className: 'dco-section' },
                h('div', { className: 'dco-section-head' }, h('h2', { className: 'dco-h2' }, t('ovQuick'))),
                h('div', { className: 'dco-toolbar' },
                  h('button', { type: 'button', className: 'dco-btn primary', disabled: Boolean(busy), onClick: () => switchTab('health') },
                    h(Icon, { name: 'health', size: 14 }), t('ovHealth')),
                  h('button', { type: 'button', className: 'dco-btn', disabled: Boolean(busy), onClick: () => switchTab('ai') },
                    h(Icon, { name: 'ai', size: 14 }), t('ovAi')),
                  h('button', { type: 'button', className: 'dco-btn', disabled: Boolean(busy), onClick: () => switchTab('cache') },
                    h(Icon, { name: 'cache', size: 14 }), t('ovScanCache')),
                  h('button', { type: 'button', className: 'dco-btn', disabled: Boolean(busy), onClick: runMemory },
                    h(Icon, { name: 'memory', size: 14 }), t('ovCleanMemory')),
                  h('button', { type: 'button', className: 'dco-btn', disabled: Boolean(busy), onClick: () => switchTab('startup') },
                    h(Icon, { name: 'startup', size: 14 }), t('ovCheckStartup')))),
              h('div', { className: 'dco-section' },
                h('div', { className: 'dco-section-head' }, h('h2', { className: 'dco-h2' }, t('ovDevice'))),
                h('div', { className: 'dco-card' }, h('div', { className: 'dco-kv' },
                  kv(t('ovHost'), overview.hostname),
                  kv(t('ovOs'), `${overview.osCaption || ''} ${overview.osBuild ? `(${overview.osBuild})` : ''}`.trim()),
                  kv(t('ovCpu'), `${overview.cpuName || '—'} · ${overview.cpuCores || 0}C/${overview.cpuThreads || 0}T`),
                  kv(t('ovRam'), fmtBytes(overview.memTotal || 0)),
                  kv(t('ovGpu'), (overview.gpus || []).join(' / ') || '—'),
                  kv(t('ovBoard'), `${overview.boardVendor || ''} ${overview.boardProduct || ''}`.trim()),
                  kv(t('ovBios'), `${overview.biosVendor || ''} ${overview.biosVersion || ''}`.trim()),
                  kv(t('ovInstalled'), overview.installDate ? String(overview.installDate).slice(0, 10) : '—')))),
              h('div', { className: 'dco-footer' }, h('span', null, t('footerNote')), h('span', null, `${overview.osVersion || ''} · ${overview.arch || ''}`)));
          };

          const cachePanel = () => {
            if (!cache) return error ? errorBox() : loadingRow(t('cacheScanning'));
            const targets = cache.targets || [];
            const selectedSize = targets.filter(item => selectedCache.has(item.id)).reduce((sum, item) => sum + (Number(item.bytes) || 0), 0);
            return h(React.Fragment, null,
              h('div', { className: 'dco-section-head' },
                h('div', null, h('h2', { className: 'dco-h2' }, t('cacheTitle')), h('div', { className: 'dco-hint' }, t('cacheSubtitle'))),
                h('div', { className: 'dco-hint' }, tr('cacheTotal', { size: fmtBytes(cache.total) }))),
              h('div', { className: 'dco-toolbar' },
                h('button', { type: 'button', className: 'dco-btn', onClick: loadCache, disabled: Boolean(busy) },
                  h(Icon, { name: 'cache', size: 14 }), cache ? t('cacheRescan') : t('cacheScan')),
                h('button', { type: 'button', className: 'dco-btn ghost', disabled: Boolean(busy),
                  onClick: () => setSelectedCache(new Set(targets.filter(item => item.defaultOn && item.available && !item.blocked).map(item => item.id))) }, t('cacheSelectRecommended')),
                h('button', { type: 'button', className: 'dco-btn ghost', disabled: Boolean(busy), onClick: () => setSelectedCache(new Set()) }, t('cacheClearSelection')),
                h('div', { className: 'dco-grow' }),
                h('span', { className: 'dco-hint' }, tr('cacheSelected', { n: selectedCache.size, size: fmtBytes(selectedSize) })),
                h('button', { type: 'button', className: 'dco-btn primary', disabled: Boolean(busy) || !selectedCache.size, onClick: cleanCache },
                  h(Icon, { name: 'cache', size: 14 }), busy === 'cache-clean' ? t('cacheCleaning') : t('cacheClean'))),
              h('div', { className: 'dco-list' },
                targets.length
                  ? targets.map(item => {
                      const disabled = !item.available || item.blocked;
                      return h('label', { className: 'dco-row', key: item.id, style: { cursor: disabled ? 'default' : 'pointer' } },
                        h('input', {
                          type: 'checkbox', className: 'dco-check', checked: selectedCache.has(item.id), disabled,
                          onChange: event => {
                            const next = new Set(selectedCache);
                            if (event.target.checked) next.add(item.id); else next.delete(item.id);
                            setSelectedCache(next);
                          },
                        }),
                        h('div', { className: 'dco-row-main' },
                          h('div', { className: 'dco-row-title' },
                            h('span', { className: 'dco-row-name' }, cacheName(item)),
                            item.risk !== 'low' ? h(Badge, { tone: item.risk === 'high' ? 'high' : 'medium' },
                              item.risk === 'high' ? t('cacheRiskHigh') : t('cacheRiskMedium')) : null,
                            item.admin ? h(Badge, { tone: 'muted' }, t('cacheNeedAdmin')) : null,
                            item.blocked ? h(Badge, { tone: 'medium' }, tr('cacheBrowserRunning', { names: item.blockedReason || '' })) : null,
                            item.truncated ? h(Badge, { tone: 'muted' }, t('cacheTruncated')) : null),
                          h('div', { className: 'dco-row-desc' }, cacheDesc(item)),
                          item.paths?.length ? h('div', { className: 'dco-mono', title: item.paths.join('\n') }, item.paths[0]) : null),
                        h('div', { className: 'dco-row-side' },
                          h('span', { className: 'dco-size' }, item.available ? fmtBytes(item.bytes) : '—'),
                          h('span', { className: 'dco-hint dco-count' },
                            item.available ? tr('cacheFiles', { n: item.files }) : t('none'))));
                    })
                  : h(Empty, { text: t('cacheEmpty') })),
              h('div', { className: 'dco-tip', style: { marginTop: 12 } }, h(Icon, { name: 'info', size: 15 }), t('cacheNote')));
          };

          const registryPanel = () => {
            if (!registry) return error ? errorBox() : loadingRow(t('regScanning'));
            const entries = (registry.entries || []).slice().sort((a, b) => a.category.localeCompare(b.category) || a.label.localeCompare(b.label));
            const grouped = [];
            for (const entry of entries) {
              let group = grouped.find(item => item.id === entry.category);
              if (!group) { group = { id: entry.category, items: [] }; grouped.push(group); }
              group.items.push(entry);
            }
            const meta = Object.fromEntries((registry.categories || []).map(category => [category.id, category]));
            return h(React.Fragment, null,
              h('div', { className: 'dco-section-head' },
                h('div', null, h('h2', { className: 'dco-h2' }, t('regTitle')), h('div', { className: 'dco-hint' }, t('regSubtitle'))),
                h('div', { className: 'dco-hint' }, registry.admin ? t('admin') : t('user'))),
              h('div', { className: 'dco-toolbar' },
                h('button', { type: 'button', className: 'dco-btn', onClick: loadRegistry, disabled: Boolean(busy) },
                  h(Icon, { name: 'registry', size: 14 }), registry ? t('regRescan') : t('regScan')),
                h('button', { type: 'button', className: 'dco-btn ghost', disabled: Boolean(busy),
                  onClick: () => setSelectedReg(new Set(entries.map(entry => entry.id))) }, t('regSelectAll')),
                h('button', { type: 'button', className: 'dco-btn ghost', disabled: Boolean(busy), onClick: () => setSelectedReg(new Set()) }, t('regClear')),
                h('div', { className: 'dco-grow' }),
                h('span', { className: 'dco-hint' }, tr('regSelected', { n: selectedReg.size })),
                h('button', { type: 'button', className: 'dco-btn primary', disabled: Boolean(busy) || !selectedReg.size, onClick: cleanRegistry },
                  h(Icon, { name: 'shield', size: 14 }), busy === 'registry-clean' ? t('regCleaning') : t('regClean'))),
              h('div', { className: 'dco-cat-group' },
                (registry.categories || []).map(category => h('div', { className: 'dco-cat', key: category.id },
                  h(Icon, { name: 'registry', size: 13 }),
                  h('span', null, regCategoryName(category)),
                  h('b', null, category.count),
                  category.risky ? h(Badge, { tone: 'medium' }, t('regRisky')) : null))),
              lastBackup ? h('div', { className: 'dco-tip ok', style: { marginBottom: 12 } },
                h(Icon, { name: 'check', size: 15 }), tr('regBackup', { dir: lastBackup })) : null,
              entries.length
                ? h('div', { className: 'dco-list' }, grouped.map(group =>
                    h('div', { key: group.id },
                      h('div', { className: 'dco-group-head' },
                        h('span', null, regCategoryName(meta[group.id] || { id: group.id })),
                        h('span', { className: 'dco-hint' }, String(group.items.length))),
                      group.items.map(entry => h('label', { className: 'dco-row', key: entry.id, style: { cursor: 'pointer' } },
                        h('input', {
                          type: 'checkbox', className: 'dco-check', checked: selectedReg.has(entry.id),
                          onChange: event => {
                            const next = new Set(selectedReg);
                            if (event.target.checked) next.add(entry.id); else next.delete(entry.id);
                            setSelectedReg(next);
                          },
                        }),
                        h('div', { className: 'dco-row-main' },
                          h('div', { className: 'dco-row-title' },
                            h('span', { className: 'dco-row-name' }, entry.label || '—'),
                            entry.requiresAdmin ? h(Badge, { tone: 'muted' }, t('regNeedAdmin')) : null),
                          h('div', { className: 'dco-row-desc' }, entry.reason),
                          h('div', { className: 'dco-mono dco-mono-wrap', title: entry.regKey },
                            `${entry.regKey}${entry.valueName ? `\\${entry.valueName}` : ''}`)),
                        h('div', { className: 'dco-row-side' }, h('span', { className: 'dco-mono' }, entry.hive)))))))
                : h('div', { className: 'dco-list' }, h(Empty, { text: t('regEmpty') })),
              h('div', { className: 'dco-tip', style: { marginTop: 12 } }, h(Icon, { name: 'info', size: 15 }), t('regNote')));
          };

          const startupPanel = () => {
            if (!startup) return error ? errorBox() : loadingRow(t('stScanning'));
            const items = startup.items || [];
            const enabled = items.filter(item => item.enabled);
            const disabled = items.filter(item => !item.enabled);
            const row = item => h('div', { className: 'dco-row', key: item.id },
              h('div', { className: 'dco-row-main' },
                h('div', { className: 'dco-row-title' },
                  h('span', { className: 'dco-row-name' }, item.name),
                  h(Badge, { tone: 'muted' }, item.kind === 'file' ? t('stFile') : t('stRegistry')),
                  item.requiresAdmin ? h(Badge, { tone: 'muted' }, t('stNeedAdmin')) : null,
                  item.broken ? h(Badge, { tone: 'medium' }, t('stBroken')) : null,
                  item.enabled ? null : h(Badge, { tone: 'muted' }, t('stDisabledBy'))),
                item.command ? h('div', { className: 'dco-mono dco-mono-wrap', title: item.command }, item.command) : null,
                h('div', { className: 'dco-hint' }, startupSource(item))),
              h('div', { className: 'dco-row-side' },
                h('span', { className: 'dco-hint' }, item.enabled ? t('stEnabled') : t('stDisabled')),
                h(Switch, {
                  checked: item.enabled, disabled: Boolean(busy), label: item.name,
                  onChange: value => toggleStartup(item, value),
                })));
            const body = enabled.map(row);
            if (disabled.length) {
              body.push(h('div', { key: 'sep', className: 'dco-group-head' },
                h('span', null, t('stDisabled')), h('span', { className: 'dco-hint' }, String(disabled.length))));
              body.push(...disabled.map(row));
            }
            return h(React.Fragment, null,
              h('div', { className: 'dco-section-head' },
                h('div', null, h('h2', { className: 'dco-h2' }, t('stTitle')), h('div', { className: 'dco-hint' }, t('stSubtitle'))),
                h('div', { className: 'dco-hint' }, `${enabled.length} / ${items.length}`)),
              h('div', { className: 'dco-toolbar' },
                h('button', { type: 'button', className: 'dco-btn', onClick: loadStartup, disabled: Boolean(busy) },
                  h(Icon, { name: 'startup', size: 14 }), t('refresh'))),
              items.length ? h('div', { className: 'dco-list' }, body) : h('div', { className: 'dco-list' }, h(Empty, { text: t('stEmpty') })),
              h('div', { className: 'dco-tip', style: { marginTop: 12 } }, h(Icon, { name: 'info', size: 15 }), t('stNote')));
          };

          const appsPanel = () => {
            if (!apps) return error ? errorBox() : loadingRow(t('appScanning'));
            const query = appQuery.trim().toLowerCase();
            const items = (apps.apps || []).filter(app => !query || `${app.name} ${app.publisher}`.toLowerCase().includes(query));
            const totalKb = (apps.apps || []).reduce((sum, app) => sum + (Number(app.sizeKb) || 0), 0);
            return h(React.Fragment, null,
              h('div', { className: 'dco-section-head' },
                h('div', null, h('h2', { className: 'dco-h2' }, t('appTitle')), h('div', { className: 'dco-hint' }, t('appSubtitle'))),
                h('div', { className: 'dco-hint' }, `${tr('appCount', { n: (apps.apps || []).length })} · ${fmtBytes(totalKb * 1024)}`)),
              h('div', { className: 'dco-toolbar' },
                h('input', {
                  className: 'dco-input dco-search', type: 'search', value: appQuery,
                  placeholder: t('appSearch'), onChange: event => setAppQuery(event.target.value),
                }),
                h('button', { type: 'button', className: 'dco-btn', onClick: () => loadApps(true), disabled: Boolean(busy) }, t('refresh'))),
              items.length
                ? h('div', { className: 'dco-list' }, items.map(app => h('div', { className: 'dco-row', key: app.id },
                    h('div', { className: 'dco-row-main' },
                      h('div', { className: 'dco-row-title' }, h('span', { className: 'dco-row-name' }, app.name)),
                      h('div', { className: 'dco-row-desc' },
                        `${app.publisher || '—'} · ${t('appVersion')} ${app.version || '—'}${app.installDate ? ` · ${t('appInstalled')} ${app.installDate}` : ''}`)),
                    h('div', { className: 'dco-row-side' },
                      h('span', { className: 'dco-size' }, app.sizeKb ? fmtBytes(app.sizeKb * 1024) : '—'),
                      h('button', { type: 'button', className: 'dco-btn sm danger', disabled: Boolean(busy), onClick: () => startUninstall(app) }, t('appUninstall'))))))
                : h('div', { className: 'dco-list' }, h(Empty, { text: t('appEmpty') })),
              h('div', { className: 'dco-tip', style: { marginTop: 12 } }, h(Icon, { name: 'info', size: 15 }), t('appNote')));
          };

          const tweaksPanel = () => {
            if (!tweaks) return error ? errorBox() : loadingRow(t('twScanning'));
            return h(React.Fragment, null,
              h('div', { className: 'dco-section-head' },
                h('div', null, h('h2', { className: 'dco-h2' }, t('twTitle')), h('div', { className: 'dco-hint' }, t('twSubtitle'))),
                h('div', { className: 'dco-hint' }, tweaks.admin ? t('admin') : t('user'))),
              h('div', { className: 'dco-toolbar' },
                h('button', { type: 'button', className: 'dco-btn', onClick: loadTweaks, disabled: Boolean(busy) }, t('refresh'))),
              h('div', { className: 'dco-list' }, (tweaks.tweaks || []).map(item => h('div', { className: 'dco-row', key: item.id },
                h('div', { className: 'dco-row-main' },
                  h('div', { className: 'dco-row-title' },
                    h('span', { className: 'dco-row-name' }, tweakName(item)),
                    item.requiresAdmin ? h(Badge, { tone: 'muted' }, t('twNeedAdmin')) : null,
                    h(Badge, { tone: item.risk === 'medium' ? 'medium' : 'low' }, item.risk === 'medium' ? t('twRiskMedium') : t('twRiskLow'))),
                  h('div', { className: 'dco-row-desc' }, tweakDesc(item))),
                h('div', { className: 'dco-row-side' },
                  h('span', { className: 'dco-hint' }, item.enabled ? t('twOn') : t('twOff')),
                  h(Switch, {
                    checked: item.enabled, disabled: Boolean(busy), label: tweakName(item),
                    onChange: value => applyTweak(item, value),
                  }))))),
              h('div', { className: 'dco-tip', style: { marginTop: 12 } }, h(Icon, { name: 'info', size: 15 }), t('twNote')));
          };

          const biosPanel = () => {
            if (!bios) return error ? errorBox() : loadingRow(t('biosScanning'));
            const info = bios.info || {};
            const modules = info.memory || [];
            return h(React.Fragment, null,
              h('div', { className: 'dco-section-head' },
                h('div', null, h('h2', { className: 'dco-h2' }, t('biosTitle')), h('div', { className: 'dco-hint' }, t('biosSubtitle'))),
                h('button', { type: 'button', className: 'dco-btn danger', onClick: rebootBios },
                  h(Icon, { name: 'bolt', size: 14 }), t('biosReboot'))),
              h('div', { className: 'dco-grid dco-grid-3' },
                h('div', { className: 'dco-card' },
                  h('div', { className: 'dco-stat-label' }, t('biosBoard')),
                  h('div', { className: 'dco-stat-value', style: { fontSize: 14 } }, info.boardProduct || '—'),
                  h('div', { className: 'dco-stat-foot' }, info.boardVendor || '—')),
                h('div', { className: 'dco-card' },
                  h('div', { className: 'dco-stat-label' }, t('biosVersion')),
                  h('div', { className: 'dco-stat-value', style: { fontSize: 14 } }, `${info.biosVendor || ''} ${info.biosVersion || ''}`.trim() || '—'),
                  h('div', { className: 'dco-stat-foot' }, info.biosDate || '—')),
                h('div', { className: 'dco-card' },
                  h('div', { className: 'dco-stat-label' }, t('biosFirmware')),
                  h('div', { className: 'dco-stat-value', style: { fontSize: 14 } }, info.uefi ? t('biosUefi') : t('biosLegacy')),
                  h('div', { className: 'dco-stat-foot' },
                    tr('biosStateItem', {
                      label: t('biosSecureBoot'),
                      state: info.secureBoot === 1 ? t('biosEnabled') : info.secureBoot === 0 ? t('biosDisabled') : t('biosUnknown'),
                    })))),
              h('div', { className: 'dco-cols dco-section' },
                h('section', null,
                  h('div', { className: 'dco-section-head' }, h('h2', { className: 'dco-h2' }, t('biosRecommendations'))),
                  h('div', { className: 'dco-list' },
                    (bios.recommendations || []).length
                      ? bios.recommendations.map(item => h('div', { className: `dco-reco ${item.severity}`, key: item.id },
                          h('span', { className: 'dco-reco-dot' }),
                          h('div', { style: { flex: 1, minWidth: 0 } },
                            h('div', { className: 'dco-reco-title' }, item.title),
                            h('div', { className: 'dco-reco-body' }, item.detail),
                            item.action ? h('span', { className: 'dco-reco-action' }, tr('biosAction', { action: item.action })) : null)))
                      : h('div', { style: { padding: '14px 16px' }, className: 'dco-tip ok' }, h(Icon, { name: 'check', size: 15 }), t('biosNoReco')))),
                h('section', null,
                  h('div', { className: 'dco-section-head' }, h('h2', { className: 'dco-h2' }, t('biosChecklist'))),
                  h('div', { className: 'dco-list' },
                    (bios.checklist || []).map(item => h('div', { className: 'dco-row', key: item.id },
                      h('div', { style: { color: 'var(--dsw-alias-brand-primary)', display: 'flex' } }, h(Icon, { name: 'check', size: 15 })),
                      h('div', { className: 'dco-row-main' },
                        h('div', { className: 'dco-row-name' }, item.title),
                        h('div', { className: 'dco-row-desc' }, item.detail))))))),
              h('div', { className: 'dco-cols dco-section' },
                h('section', null,
                  h('div', { className: 'dco-section-head' },
                    h('h2', { className: 'dco-h2' }, t('biosMemory')),
                    h('div', { className: 'dco-hint' },
                      `${tr('biosStateItem', { label: t('biosTpm'), state: info.tpm?.present ? t('biosEnabled') : info.tpm?.unknown ? t('biosUnknown') : t('biosDisabled') })} · `
                      + tr('biosStateItem', { label: t('biosVirtualization'), state: info.virtualization || info.hypervisorPresent ? t('biosEnabled') : t('biosDisabled') }))),
                  h('div', { className: 'dco-list' },
                    modules.length
                      ? modules.map((mod, index) => h('div', { className: 'dco-row', key: index },
                          h('div', { className: 'dco-row-main' },
                            h('div', { className: 'dco-row-title' },
                              h('span', { className: 'dco-row-name' }, `${mod.sizeGB} GB`),
                              h(Badge, { tone: 'muted' }, tr('biosSpeed', { v: mod.configured || mod.speed }))),
                            h('div', { className: 'dco-row-desc' }, `${mod.manufacturer || '—'} ${mod.part || ''}`.trim()))))
                      : h(Empty, { text: t('biosNoModules') }))),
                h('section', null,
                  h('div', { className: 'dco-section-head' }, h('h2', { className: 'dco-h2' }, t('biosDisk'))),
                  h('div', { className: 'dco-list' },
                    (info.disks || []).length
                      ? info.disks.map((disk, index) => h('div', { className: 'dco-row', key: index },
                          h('div', { className: 'dco-row-main' },
                            h('div', { className: 'dco-row-title' }, h('span', { className: 'dco-row-name' }, disk.model || '—')),
                            h('div', { className: 'dco-row-desc' }, `${disk.sizeGB} GB · ${disk.interface || ''}`.trim()))))
                      : h(Empty, { text: t('none') })))),
              h('div', { className: 'dco-tip', style: { marginTop: 12 } }, h(Icon, { name: 'alert', size: 15 }), t('biosNoWrite')));
          };

          const healthPanel = () => {
            if (!health) return error ? errorBox() : loadingRow(t('healthScanning'));
            const gradeKey = `grade${health.grade.charAt(0).toUpperCase()}${health.grade.slice(1)}`;
            return h(React.Fragment, null,
              h('div', { className: 'dco-health-hero' },
                h(Ring, {
                  percent: health.score, label: String(health.score), size: 96, labelSize: 24,
                  tone: health.score >= 80 ? '' : health.score >= 60 ? 'warn' : 'bad',
                }),
                h('div', { style: { flex: 1, minWidth: 160 } },
                  h('div', { className: 'dco-health-grade' }, t(gradeKey)),
                  h('div', { className: 'dco-health-sub' }, tr('healthChecked', { time: fmtTime(health.checkedAt) })),
                  health.degraded?.length
                    ? h('div', { className: 'dco-health-sub' }, tr('healthDegraded', { list: health.degraded.join(' / ') }))
                    : null),
                h('button', { type: 'button', className: 'dco-btn', onClick: loadHealth, disabled: Boolean(busy) },
                  h(Icon, { name: 'refresh', size: 13 }), t('healthRerun'))),
              h('div', { className: 'dco-cat-grid' },
                (health.categories || []).map(category => h('div', { className: 'dco-cat-card', key: category.id },
                  h('div', { className: 'dco-cat-head' },
                    h('span', null, t(`healthCat${category.id.charAt(0).toUpperCase()}${category.id.slice(1)}`)),
                    h('b', null, String(category.score))),
                  h('div', { className: `dco-meter ${category.status}` }, h('i', { style: { width: `${category.score}%` } })),
                  h('div', { className: 'dco-cat-summary' }, category.summary)))),
              h('div', { className: 'dco-section-head' }, h('h2', { className: 'dco-h2' }, t('healthFindings'))),
              (health.findings || []).length
                ? h('div', { className: 'dco-list' }, health.findings.map(finding => h('div', { className: `dco-find ${finding.severity}`, key: finding.id },
                    h('span', { className: 'dco-find-dot' }),
                    h('div', { style: { flex: 1, minWidth: 0 } },
                      h('div', { className: 'dco-find-title' }, finding.title),
                      h('div', { className: 'dco-find-detail' }, finding.detail)),
                    finding.tab ? h('button', { type: 'button', className: 'dco-btn sm', onClick: () => switchTab(finding.tab) }, finding.action || t('healthGo')) : null)))
                : h('div', { className: 'dco-list' }, h(Empty, { text: t('healthNoFindings') })),
              h('div', { className: 'dco-footer' },
                h('span', null, t('healthNote')),
                h('span', null, tr('healthElapsed', { s: (health.elapsedMs / 1000).toFixed(1) }))));
          };

          const processPanel = () => {
            if (!processes) return error ? errorBox() : loadingRow(t('procScanning'));
            const query = procQuery.trim().toLowerCase();
            const matched = processes.items.filter(item => !query
              || item.name.toLowerCase().includes(query)
              || String(item.pid).includes(query)
              || item.path.toLowerCase().includes(query));
            const sorted = [...matched].sort((a, b) => {
              if (procSort === 'cpu') return b.cpu - a.cpu;
              if (procSort === 'name') return a.name.localeCompare(b.name);
              return b.memory - a.memory;
            });
            const shown = sorted.slice(0, 120);
            return h(React.Fragment, null,
              h('div', { className: 'dco-section-head' },
                h('div', null,
                  h('h2', { className: 'dco-h2' }, t('procTitle')),
                  h('div', { className: 'dco-hint' }, tr('procSummary', { total: processes.total, threads: processes.threads, handles: processes.handles }))),
                h('button', { type: 'button', className: 'dco-btn', onClick: loadProcesses, disabled: Boolean(busy) },
                  h(Icon, { name: 'refresh', size: 13 }), t('refresh'))),
              overview?.memory ? h('div', { className: 'dco-card', style: { padding: '12px 14px', marginBottom: 12 } },
                h('div', { className: 'dco-row-title' },
                  h('span', { className: 'dco-row-name' }, t('ovMemory')),
                  h('span', { className: 'dco-hint' }, tr('ovFreeOf', { free: fmtBytes(overview.memory.free), total: fmtBytes(overview.memory.total) })),
                  h('span', { className: 'dco-grow' }),
                  h('button', { type: 'button', className: 'dco-btn sm', disabled: Boolean(busy), onClick: runMemory },
                    h(Icon, { name: 'bolt', size: 12 }), busy === 'memory-clean' ? t('memCleaning') : t('ovCleanMemory'))),
                h('div', { className: `dco-meter ${overview.memory.percent >= 90 ? 'bad' : overview.memory.percent >= 80 ? 'warn' : ''}` },
                  h('i', { style: { width: `${overview.memory.percent || 0}%` } }))) : null,
              h('div', { className: 'dco-toolbar' },
                h('input', {
                  className: 'dco-input', type: 'search', placeholder: t('procSearch'),
                  value: procQuery, onChange: event => setProcQuery(event.target.value),
                  style: { maxWidth: 260 }, 'aria-label': t('procSearch'),
                }),
                h('select', {
                  className: 'dco-input', value: procSort, 'aria-label': t('procSort'),
                  onChange: event => setProcSort(event.target.value), style: { maxWidth: 150 },
                },
                  h('option', { value: 'memory' }, t('procByMemory')),
                  h('option', { value: 'cpu' }, t('procByCpu')),
                  h('option', { value: 'name' }, t('procByName'))),
                h('span', { className: 'dco-grow' }),
                h('span', { className: 'dco-hint' }, tr('procShowing', { n: shown.length, total: sorted.length }))),
              h('div', { className: 'dco-list' },
                shown.map(item => h('div', { className: 'dco-row', key: item.pid },
                  h('div', { className: 'dco-row-main' },
                    h('div', { className: 'dco-row-title' },
                      h('span', { className: 'dco-proc-name' }, item.name),
                      item.system ? h(Badge, { tone: 'muted' }, t('procSystem')) : null,
                      h('span', { className: 'dco-mono' }, `PID ${item.pid}`)),
                    h('div', { className: 'dco-proc-meta' }, item.path || '—'),
                    h('div', { className: 'dco-proc-meta' }, tr('procLines', { threads: item.threads, handles: item.handles, start: item.startTime ? fmtTime(item.startTime) : '—' }))),
                  h('div', { className: 'dco-row-side' },
                    h('span', { className: 'dco-num', style: { width: 64 } }, item.cpu ? `${item.cpu.toFixed(1)}%` : '—'),
                    h('span', { className: 'dco-num', style: { width: 76 } }, fmtBytes(item.memory)),
                    h('button', {
                      type: 'button', className: 'dco-btn sm danger', disabled: Boolean(busy) || item.protected,
                      'aria-label': tr('procKillAria', { name: item.name }),
                      onClick: () => killProcess(item),
                    }, t('procKill')))))),
              h('div', { className: 'dco-tip' }, h(Icon, { name: 'info', size: 15 }), t('procNote')));
          };

          const networkPanel = () => {
            if (!network) return error ? errorBox() : loadingRow(t('netScanning'));
            const test = netTest;
            const verdict = test ? (test.level === 'ok' ? t('netVerdictOk') : test.level === 'warn' ? t('netVerdictWarn') : t('netVerdictBad')) : '';
            return h(React.Fragment, null,
              h('div', { className: 'dco-section-head' },
                h('div', null,
                  h('h2', { className: 'dco-h2' }, t('netTitle')),
                  h('div', { className: 'dco-hint' }, t('netSubtitle'))),
                h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
                  h('button', { type: 'button', className: 'dco-btn', onClick: loadNetwork, disabled: Boolean(busy) },
                    h(Icon, { name: 'refresh', size: 13 }), t('refresh')),
                  h('button', { type: 'button', className: 'dco-btn primary', onClick: runNetTest, disabled: Boolean(busy) },
                    h(Icon, { name: 'network', size: 13 }), busy === 'network-test' ? t('netTesting') : t('netTest')))),
              h('div', { className: 'dco-list' }, network.adapters.map(adapter => h('div', { className: 'dco-row', key: adapter.ifIndex || adapter.name },
                h('div', { className: 'dco-row-main' },
                  h('div', { className: 'dco-row-title' },
                    h('span', { className: 'dco-row-name' }, adapter.name),
                    h(Badge, { tone: adapter.status === 'Up' ? 'low' : 'muted' }, adapter.status === 'Up' ? t('netUp') : adapter.status)),
                  h('div', { className: 'dco-row-desc' }, adapter.description || '—'),
                  h('div', { className: 'dco-proc-meta' }, `IPv4 ${adapter.ipv4.join(', ') || '—'} · 网关 ${adapter.gateway.join(', ') || '—'} · DNS ${adapter.dns.join(', ') || '—'}`)),
                h('div', { className: 'dco-row-side' }, h('span', { className: 'dco-hint' }, adapter.linkSpeed || '—'))))),
              test ? h(React.Fragment, null,
                h('div', { className: `dco-tip ${test.level === 'ok' ? 'ok' : ''}`, style: { marginTop: 14 } },
                  h(Icon, { name: test.level === 'ok' ? 'check' : 'alert', size: 15 }), verdict),
                (test.issues || []).length
                  ? h('div', { className: 'dco-list', style: { marginTop: 10 } }, test.issues.map(issue => h('div', { className: `dco-find ${issue.severity}`, key: issue.code },
                      h('span', { className: 'dco-find-dot' }),
                      h('div', { style: { flex: 1, minWidth: 0 } },
                        h('div', { className: 'dco-find-title' }, issue.title),
                        h('div', { className: 'dco-find-detail' }, issue.detail)))))
                  : null,
                h('div', { className: 'dco-section-head', style: { marginTop: 14 } }, h('h2', { className: 'dco-h2' }, t('netPing'))),
                h('div', { className: 'dco-list' }, test.pings.map(ping => h('div', { className: 'dco-row', key: ping.target },
                  h('div', { className: 'dco-row-main' }, h('div', { className: 'dco-row-name' }, ping.target)),
                  h('div', { className: 'dco-row-side' },
                    h('span', { className: 'dco-num', style: { width: 70 } }, ping.avg === null ? t('netTimeout') : `${ping.avg} ms`),
                    h(Badge, { tone: ping.loss >= 50 ? 'high' : ping.loss > 0 ? 'medium' : 'low' }, tr('netLoss', { n: ping.loss })))))),
                h('div', { className: 'dco-section-head', style: { marginTop: 14 } }, h('h2', { className: 'dco-h2' }, t('netDns'))),
                h('div', { className: 'dco-list' }, test.dns.map(item => h('div', { className: 'dco-row', key: item.name },
                  h('div', { className: 'dco-row-main' },
                    h('div', { className: 'dco-row-name' }, item.name),
                    h('div', { className: 'dco-proc-meta' }, item.addresses.join(', ') || '—')),
                  h('div', { className: 'dco-row-side' },
                    h('span', { className: 'dco-num', style: { width: 70 } }, `${item.ms} ms`),
                    h(Badge, { tone: item.ok ? 'low' : 'high' }, item.ok ? t('netOk') : t('netFail')))))),
                h('div', { className: 'dco-section-head', style: { marginTop: 14 } }, h('h2', { className: 'dco-h2' }, t('netHttp'))),
                h('div', { className: 'dco-list' }, test.http.map(item => h('div', { className: 'dco-row', key: item.url },
                  h('div', { className: 'dco-row-main' },
                    h('div', { className: 'dco-row-name' }, item.url),
                    h('div', { className: 'dco-proc-meta' }, `HTTP ${item.status || '—'}`)),
                  h('div', { className: 'dco-row-side' },
                    h('span', { className: 'dco-num', style: { width: 70 } }, `${item.ms} ms`),
                    h(Badge, { tone: item.ok ? 'low' : 'high' }, item.ok ? t('netOk') : t('netFail')))))))
                : h('div', { className: 'dco-tip', style: { marginTop: 14 } }, h(Icon, { name: 'info', size: 15 }), t('netHint')),
              h('div', { className: 'dco-toolbar', style: { marginTop: 14 } },
                h('button', { type: 'button', className: 'dco-btn', onClick: flushDnsClick, disabled: Boolean(busy) },
                  h(Icon, { name: 'bolt', size: 13 }), t('netFlush'))),
              h('div', { className: 'dco-tip' }, h(Icon, { name: 'alert', size: 15 }), t('netNote')));
          };

          const perfPanel = () => {
            const data = perf || {};
            const cards = [
              {
                kind: 'cpu', icon: 'process', title: t('perfCpu'), desc: t('perfCpuDesc'),
                score: data.cpu ? Math.round((data.cpu.singleScore + data.cpu.multiScore + data.cpu.memoryScore) / 3) : null,
                rows: data.cpu ? [
                  [t('perfSingle'), `${(data.cpu.singleOps / 1e6).toFixed(0)} M ops/s`],
                  [t('perfMulti'), `${(data.cpu.multiOps / 1e6).toFixed(0)} M ops/s`],
                  [t('perfMemCopy'), `${Number(data.cpu.memoryGBs).toFixed(1)} GB/s`],
                ] : [],
                previous: data.cpu?.previous || null,
              },
              {
                kind: 'disk', icon: 'cache', title: t('perfDisk'), desc: t('perfDiskDesc'),
                score: data.disk ? Math.round((data.disk.writeScore + data.disk.readScore) / 2) : null,
                rows: data.disk ? [
                  [t('perfDiskWrite'), `${data.disk.writeMBs} MB/s`],
                  [t('perfDiskRead'), `${data.disk.readMBs} MB/s`],
                ] : [],
                previous: data.disk?.previous || null,
              },
              {
                kind: 'memory', icon: 'memory', title: t('perfMemTitle'), desc: t('perfMemDesc'),
                score: data.memory ? data.memory.memoryScore : null,
                rows: data.memory ? [[t('perfMemCopy'), `${Number(data.memory.memoryGBs).toFixed(1)} GB/s`]] : [],
                previous: data.memory?.previous || null,
              },
            ];
            return h(React.Fragment, null,
              h('div', { className: 'dco-section-head' },
                h('div', null,
                  h('h2', { className: 'dco-h2' }, t('perfTitle')),
                  h('div', { className: 'dco-hint' }, t('perfSubtitle'))),
                h('button', { type: 'button', className: 'dco-btn', onClick: loadPerf, disabled: Boolean(busy) },
                  h(Icon, { name: 'refresh', size: 13 }), t('refresh'))),
              h('div', { className: 'dco-perf-grid' }, cards.map(card => h('div', { className: 'dco-perf-card', key: card.kind },
                h('div', { className: 'dco-perf-title' },
                  h(Icon, { name: card.icon, size: 14 }), card.title,
                  card.score === null ? null : h('span', { style: { marginLeft: 'auto' } }, h(Badge, { tone: scoreTone(card.score) }, String(card.score)))),
                h('div', { className: 'dco-hint', style: { marginBottom: 8 } }, card.desc),
                card.rows.map(([key, value]) => h('div', { className: 'dco-perf-metric', key },
                  h('span', null, key), h('span', null, value))),
                card.previous ? h('div', { className: 'dco-perf-delta' }, tr('perfPrev', { time: fmtTime(card.previous.at) })) : null,
                h('div', { style: { marginTop: 'auto', paddingTop: 10 } },
                  h('button', {
                    type: 'button', className: 'dco-btn primary sm', disabled: Boolean(busy),
                    'aria-label': tr('perfRunAria', { name: card.title }),
                    onClick: () => runPerf(card.kind),
                  }, busy === `perf-${card.kind}` ? t('perfRunning') : card.score === null ? t('perfStart') : t('perfRerun')))))),
              h('div', { className: 'dco-tip' }, h(Icon, { name: 'info', size: 15 }), t('perfNote')));
          };

          const aiPanel = () => {
            const plan = ai;
            const nodes = universe?.nodes || [];
            const recommended = new Set();
            for (const step of plan?.steps || []) {
              for (const key of stepKeysFor(step)) recommended.add(key);
            }
            const busyPlan = busy === 'ai';
            const busyMap = busy === 'ai-map';
            return h(React.Fragment, null,
              h('div', { className: 'dco-nebula' },
                nodes.length
                  ? h(Nebula, {
                      nodes, recommended, selected: aiSelected, scanning: busyPlan, onToggle: toggleNode,
                      onScan: info => setAiScan(info),
                    })
                  : h('div', { className: 'dco-nebula-loading' },
                      h('span', { className: 'dco-spinner' }),
                      busyMap ? t('aiMapLoading') : t('aiMapEmpty')),
                h('div', { className: 'dco-nebula-top' },
                  h('div', null,
                    h('div', { className: 'dco-nebula-title' }, t('aiTitle')),
                    h('div', { className: 'dco-nebula-sub' }, plan ? `${plan.provider} / ${plan.model} · ${fmtTime(plan.at)}` : t('aiIntro'))),
                  h('div', { className: 'dco-nebula-actions' },
                    h('button', {
                      type: 'button', className: 'dco-btn sm', disabled: busyPlan || !nodes.length, onClick: loadAi,
                    },
                      h(Icon, { name: 'ai', size: 12 }),
                      busyPlan ? t('aiRunningShort') : plan ? t('aiRerun') : t('aiStart')),
                    aiSelected.size
                      ? h('button', {
                          type: 'button', className: 'dco-btn primary sm', disabled: Boolean(busy), onClick: applySelection,
                        },
                          h(Icon, { name: 'bolt', size: 12 }),
                          tr('aiApplySelected', { n: aiSelected.size }))
                      : null)),
                !plan && !busyPlan ? h('div', { className: 'dco-nebula-hint' }, t('aiMapHint')) : null,
                h('div', { className: 'dco-nebula-legend' },
                  h('span', null, h('i', { style: { background: '#ff8a3d' } }), t('aiLegendRecommended')),
                  h('span', null, h('i', { style: { background: '#ffffff' } }), t('aiLegendSelected')),
                  h('span', null, h('i', { style: { background: '#5b6472' } }), t('aiLegendBlocked')),
                  h('span', null, h('i', { style: { background: '#8ab4ff' } }), t('aiLegendCache'))),
                busyPlan ? h('div', { className: 'dco-nebula-status' },
                  aiScan ? tr('aiScanStatus', { i: aiScan.index + 1, n: aiScan.total, label: aiScan.label }) : t('aiRunning')) : null),
              plan ? h('div', { className: 'dco-tip ok' }, h(Icon, { name: 'check', size: 15 }), plan.summary) : null,
              plan && (plan.steps || []).length
                ? h('div', { className: 'dco-list', style: { marginTop: 10 } }, plan.steps.map((step, index) => {
                    const keys = stepKeysFor(step);
                    const checked = keys.length > 0 && keys.every(key => aiSelected.has(key));
                    return h('div', { className: 'dco-row', key: index },
                      h('input', {
                        type: 'checkbox', className: 'dco-check', checked,
                        'aria-label': step.title, onChange: () => toggleStep(step),
                      }),
                      h('div', { className: 'dco-row-main' },
                        h('div', { className: 'dco-row-title' },
                          h('span', { className: 'dco-row-name' }, step.title),
                          h(Badge, { tone: step.risk === 'medium' ? 'medium' : 'low' }, step.risk === 'medium' ? t('riskMedium') : t('riskLow')),
                          step.requiresAdmin ? h(Badge, { tone: 'muted' }, t('admin')) : null),
                        h('div', { className: 'dco-row-desc' }, step.reason),
                        step.impact ? h('div', { className: 'dco-proc-meta' }, tr('aiImpact', { text: step.impact })) : null,
                        h('div', { className: 'dco-mono dco-mono-wrap', style: { marginTop: 4 } }, `${step.action} ${JSON.stringify(step.params || {})}`)));
                  }))
                : null,
              plan && !(plan.steps || []).length
                ? h('div', { className: 'dco-tip ok', style: { marginTop: 10 } }, h(Icon, { name: 'check', size: 15 }), t('aiNoSteps'))
                : null,
              plan && (plan.advice || []).length
                ? h(React.Fragment, null,
                    h('div', { className: 'dco-section-head', style: { marginTop: 16 } }, h('h2', { className: 'dco-h2' }, t('aiAdvice'))),
                    h('div', { className: 'dco-list' }, plan.advice.map((text, index) => h('div', { className: 'dco-find info', key: index },
                      h('span', { className: 'dco-find-dot' }),
                      h('div', { className: 'dco-find-detail', style: { marginTop: 0 } }, text)))))
                : null,
              plan && (plan.results || []).length
                ? h(React.Fragment, null,
                    h('div', { className: 'dco-section-head', style: { marginTop: 16 } }, h('h2', { className: 'dco-h2' }, t('aiResults'))),
                    h('div', { className: 'dco-list' }, plan.results.map((item, index) => h('div', { className: `dco-find ${item.ok ? 'info' : 'critical'}`, key: index },
                      h('span', { className: 'dco-find-dot' }),
                      h('div', { className: 'dco-find-detail', style: { marginTop: 0 } }, item.message)))))
                : null,
              h('div', { className: 'dco-tip', style: { marginTop: 14 } }, h(Icon, { name: 'info', size: 15 }), t('aiPrivacy')),
              h('div', { className: 'dco-tip' }, h(Icon, { name: 'alert', size: 15 }), t('aiSafety')));
          };

          const panels = {
            overview: overviewPanel, cache: cachePanel, registry: registryPanel, startup: startupPanel,
            apps: appsPanel, tweaks: tweaksPanel, bios: biosPanel,
            health: healthPanel, process: processPanel, network: networkPanel, perf: perfPanel, ai: aiPanel,
          };

          return h('main', { className: 'dco' },
            h('style', null, CSS),
            header(),
            tabs(),
            h('div', {
              className: 'dco-body', role: 'tabpanel',
              id: `dco-panel-${tab}`, 'aria-labelledby': `dco-tab-${tab}`,
            }, banner(), panels[tab]()),
            dialog ? h(Dialog, { dialog, onClose: () => setDialog(null) }) : null);
        }

        ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: 'computer-optimizer' }, App));
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: 'computer-optimizer', order: -18,
          label: () => t('appName'),
        }, function SidebarIcon({ size = 20, active = false }) {
          const edge = Number(size) || 20;
          return h('svg', {
            width: edge, height: edge, viewBox: '0 0 24 24', fill: 'none',
            stroke: 'currentColor', strokeWidth: active ? 1.9 : 1.7, strokeLinecap: 'round', strokeLinejoin: 'round',
            'aria-hidden': true,
          },
            h('path', { d: 'M12 3l7 3v5.5c0 4.3-2.9 7.9-7 9.2-4.1-1.3-7-4.9-7-9.2V6z' }),
            h('path', { d: 'M8.7 12.1l2.2 2.2 4.4-4.5' }));
        }));
      },
    };
  },
});
