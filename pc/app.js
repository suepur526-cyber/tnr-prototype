/* ============================================================
   TNR 档案管理系统 · 后台管理端（PC）原型
   原生 JS + hash 路由，无构建、无框架，直接双击可跑
   ============================================================ */
(function () {
  const D = window.TNR.D;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const view = $("#view"), topbar = $("#topbar");

  const NAV = [
    ["dashboard", "01", "工作台"], ["animals", "02", "档案"], ["new", "03", "新建建档"],
    ["colonies", "04", "群护点"], ["traps", "05", "抓捕"], ["medical", "06", "医疗"],
    ["release", "07", "放归"], ["followups", "08", "回访"], ["adoption", "09", "领养"],
    ["funds", "10", "资金"], ["reports", "11", "报表"], ["messages", "12", "消息"],
    ["ai", "13", "AI 中心"], ["system", "14", "系统"]
  ];

  const money = (fen) => "¥" + (fen / 100).toFixed(2);
  const animal = (id) => D.animals.find((a) => a.id === id) || D.animals[0];
  const stampCls = (s) => (/(逾期|未达标|待审核|需审批)/.test(s) ? "stamp" : "chip");

  /* ---------------- 通用块 ---------------- */
  function mapBlock(pins, h) {
    const pinHtml = pins.map((p, i) => `
      <div class="pin ${p.big ? "big" : ""}" data-pin="${i}" style="left:${p.x}%;top:${p.y}%" title="${p.label || ""}"></div>
      ${p.tip ? `<div class="maptip" style="left:${p.x}%;top:${p.y}%">${p.tip}</div>` : ""}`).join("");
    return `<div class="mapbox" style="height:${h}px">
      <svg viewBox="0 0 400 240" preserveAspectRatio="none">
        <rect width="400" height="240" fill="#EDEEE4"/>
        <g stroke="#DADCCB" stroke-width=".6">
          ${Array.from({ length: 13 }, (_, i) => `<line x1="${i * 32}" y1="0" x2="${i * 32}" y2="240"/>`).join("")}
          ${Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${i * 30}" x2="400" y2="${i * 30}"/>`).join("")}
        </g>
        <path d="M-10,150 C70,132 130,176 210,158 S330,128 410,168" stroke="#E5E0CE" stroke-width="16" fill="none"/>
        <path d="M-10,60 C80,74 150,40 240,62 S340,84 410,52" stroke="#E9E4D4" stroke-width="9" fill="none"/>
        <path d="M300,-10 C296,60 330,110 306,250" stroke="#CFE0DC" stroke-width="22" fill="none" opacity=".9"/>
        <circle cx="120" cy="96" r="18" fill="#DDE3D2" opacity=".8"/>
        <circle cx="238" cy="188" r="26" fill="#DDE3D2" opacity=".7"/>
      </svg>${pinHtml}</div>`;
  }

  function trendChart(w, h) {
    const v = D.stats.trend, max = Math.max.apply(null, v);
    const pts = v.map((n, i) => [(i / (v.length - 1)) * (w - 20) + 10, h - 18 - (n / max) * (h - 34)]);
    const line = pts.map((p) => p.join(",")).join(" ");
    const area = `10,${h - 18} ` + line + ` ${w - 10},${h - 18}`;
    return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:${h}px">
      <rect x="0" y="0" width="${w}" height="${h}" fill="#FBF8F2"/>
      <g stroke="#E6DFD0" stroke-width="1">
        ${[0, 1, 2, 3].map((i) => `<line x1="10" y1="${h - 18 - i * (h - 34) / 3}" x2="${w - 10}" y2="${h - 18 - i * (h - 34) / 3}"/>`).join("")}
      </g>
      <polygon points="${area}" fill="#D8F23C" opacity=".55"/>
      <polyline points="${line}" fill="none" stroke="#FF5A1F" stroke-width="2"/>
      ${pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="#FF5A1F"/>`).join("")}
      <text x="12" y="${h - 4}" font-size="9" fill="#8A8378" font-family="monospace">10月</text>
      <text x="${w - 30}" y="${h - 4}" font-size="9" fill="#8A8378" font-family="monospace">11月</text>
    </svg>`;
  }

  function bars(data, h) {
    const max = Math.max.apply(null, data.map((d) => d.v));
    return `<svg viewBox="0 0 320 ${h}" style="width:100%;height:${h}px">
      <rect width="320" height="${h}" fill="#FBF8F2"/>
      ${data.map((d, i) => {
        const bh = (d.v / max) * (h - 26), x = 14 + i * 48;
        return `<rect x="${x}" y="${h - 20 - bh}" width="26" height="${bh}" fill="${d.hot ? "#FF5A1F" : "#1B2E25"}"/>
        <text x="${x + 13}" y="${h - 6}" font-size="9" text-anchor="middle" fill="#8A8378" font-family="monospace">${d.k}</text>`;
      }).join("")}
    </svg>`;
  }

  /* ---------------- 1 工作台 ---------------- */
  function dashboard() {
    return `
    <div class="page-title">
      <div><h1>工作台</h1><div class="sub">TODAY · 2026-11-05 · 西湖区</div></div>
      <div class="row no-print">
        <button class="btn ghost sm" data-go="reports">下载周报</button>
        <button class="btn solid" data-go="new">＋ 新建建档</button>
      </div>
    </div>
    <div class="dash">
      <div class="dash-left">
        <div class="kpi-band">
          ${[["新建档", D.stats.dashboard.created, "较昨日 +2"], ["绝育", D.stats.dashboard.fixed, "较昨日 +1"],
            ["放归", D.stats.dashboard.released, "较昨日 +0"], ["闭环率", D.stats.dashboard.closure + "%", "目标 70%"]]
            .map((k, i) => `<div class="kpi"><div class="k">${k[0]}</div>
              <div class="v ${i === 3 ? "hl" : ""}">${k[1]}</div><div class="d">${k[2]}</div></div>`).join("")}
        </div>
        <div class="card">
          <div class="card-head"><h3>今日待办</h3><span class="mono" style="font-size:11px;opacity:.8">4 项</span></div>
          <div class="todo" id="todo">
            ${[["19:00", "西湖公园流浪猫抓捕", "逾期"], ["19:40", "天竺路群护点回访", "待确认"],
               ["20:15", "浙大周边巡查", "待确认"], ["21:00", "龙井村放归点检查", "待确认"]]
              .map((t, i) => `<div class="row-item" data-todo="${i}">
                <span class="t">${t[0]}</span><span class="task">${t[1]}</span>
                ${t[2] === "逾期" ? '<span class="stamp">逾期</span>' : '<span class="chip lime">待确认</span>'}
              </div>`).join("")}
          </div>
        </div>
      </div>
      <div class="dash-left">
        <div class="card">
          <div class="card-head"><h3>群护点分布</h3><span class="mono" style="font-size:11px;opacity:.8">12 个点位</span></div>
          <div style="padding:0">
            ${mapBlock([
              { x: 22, y: 30 }, { x: 51, y: 26, big: true, tip: "3 号点位 · 待回访 2" },
              { x: 74, y: 34 }, { x: 62, y: 62 }, { x: 39, y: 70 }, { x: 84, y: 76 }
            ], 250)}
          </div>
          <div style="padding:12px 16px 6px">
            <div class="between" style="margin-bottom:6px">
              <span style="font-size:12px;font-weight:700">本月抓捕 · 绝育 · 放归</span>
              <span class="mono" style="font-size:11px;color:var(--ash)">目标 30 / 月</span>
            </div>
            ${trendChart(460, 132)}
          </div>
        </div>
        <div class="aicard">
          <div class="tag">AI</div>
          <div class="body">
            <b>3 号点位连续两周无回访记录</b>，且该点位未绝育个体 2 只、逾期回访 2 条；建议今晚 19:40 派单，并顺带补录建档。
            <div class="row" style="margin-top:10px">
              <button class="btn sm solid" data-ai-adopt>采纳建议</button>
              <button class="btn sm ghost" data-ai-ignore>忽略</button>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h3>最近更新</h3><span class="mono" style="font-size:11px">3 条</span></div>
          <div style="padding:0">
            ${D.animals.slice(0, 3).map((a) => `<div class="between" style="padding:10px 16px;border-bottom:1px solid var(--line-soft)">
              <div class="row" style="gap:10px">
                <img src="${a.photo}" alt="" style="width:34px;height:34px;object-fit:cover;border:1px solid var(--line)">
                <div><div class="mono" style="font-size:12px">${a.id}</div>
                  <div style="font-size:12px;color:#5b544a">${a.coat} · ${a.sex} · ${a.colony.split(" · ")[0]}</div></div>
              </div>
              <span class="chip" style="font-size:11px">${a.status}</span>
            </div>`).join("")}
          </div>
        </div>
      </div>
    </div>`;
  }

  /* ---------------- 2 档案列表 ---------------- */
  let filter = { tab: "全部", q: "" };
  let selected = D.animals[0].id;

  function animalRows() {
    return D.animals.filter((a) => {
      const okTab = filter.tab === "全部" || a.status === filter.tab;
      const okQ = !filter.q || (a.id + a.coat + a.colony).toLowerCase().includes(filter.q.toLowerCase());
      return okTab && okQ;
    });
  }

  function animals() {
    const rows = animalRows();
    const a = animal(selected);
    return `
    <div class="page-title">
      <div><h1>动物档案</h1><div class="sub">ARCHIVE · 共 ${D.animals.length} 条 · 当前筛选 ${rows.length} 条</div></div>
      <div class="row no-print"><button class="btn ghost sm" onclick="window.print()">打印档案卡</button>
        <button class="btn solid" data-go="new">＋ 新建建档</button></div>
    </div>
    <div class="between" style="margin-bottom:12px">
      <div class="tabs" id="tabs">
        ${["全部", "待抓捕", "在院", "待放归", "已放归", "已领养"].map((t) =>
          `<div class="tab ${filter.tab === t ? "on" : ""}" data-tab="${t}">${t}</div>`).join("")}
      </div>
      <div class="searchbox" style="width:240px">
        <span class="mono" style="font-size:11px;color:var(--ash)">⌕</span>
        <input id="q" placeholder="TNR-2026-" value="${filter.q}">
        <button class="btn sm ghost" data-clear style="height:24px">清除</button>
      </div>
    </div>
    <div class="split" style="grid-template-columns:minmax(0,1fr) 330px">
      <div class="card" style="overflow:hidden">
        <table class="tbl" id="tbl">
          <thead><tr><th>编号</th><th>照片</th><th>物种·毛色</th><th>点位</th><th>状态</th><th>最近事件</th><th>操作</th></tr></thead>
          <tbody>
          ${rows.map((r) => `
            <tr data-id="${r.id}" class="${r.id === selected ? "sel" : ""}">
              <td class="id">${r.id}</td>
              <td><img class="thumb" src="${r.photo}" alt=""></td>
              <td>${r.species} · ${r.coat} · ${r.sex}</td>
              <td>${r.colony.split(" · ")[0]}</td>
              <td>${r.status === "已放归" || r.status === "已领养" ? `<span class="chip">${r.status}</span>` : `<span class="chip lime">${r.status}</span>`}</td>
              <td>${/逾期/.test(r.last) ? r.last.replace(/ · 逾期.*/, "") + ' <span class="stamp">逾期</span>' : r.last}</td>
              <td><span class="link" data-open="${r.id}">打开</span> / <span class="link" data-print="${r.id}">打印</span></td>
            </tr>`).join("")}
          ${rows.length === 0 ? '<tr><td colspan="7" style="padding:26px;text-align:center;color:#8A8378">没有匹配的档案，换个筛选条件试试</td></tr>' : ""}
          </tbody>
        </table>
        <div class="between" style="padding:12px 16px;border-top:1px solid var(--line)">
          <span class="mono" style="font-size:12px">1—${rows.length} / ${D.animals.length}</span>
          <div class="row"><button class="btn ghost sm" disabled>上一页</button>
            <button class="btn ghost sm" disabled>下一页</button></div>
        </div>
      </div>
      <div class="drawer">
        <div class="card-head"><h3>档案详情</h3><span class="mono" style="font-size:11px">${a.id.slice(-4)}</span></div>
        <div style="padding:14px">
          <img src="${a.photo}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border:1px solid var(--line)">
          <div style="margin-top:12px">
            <div class="fact"><span class="k">编号</span><span class="v">${a.id}</span></div>
            <div class="fact"><span class="k">性别</span><span class="v">${a.sex}</span></div>
            <div class="fact"><span class="k">估龄</span><span class="v">${a.age}</span></div>
            <div class="fact"><span class="k">体重</span><span class="v">${a.weight}</span></div>
            <div class="fact"><span class="k">剪耳</span><span class="v">${a.ear}</span></div>
            <div class="fact" style="border:0"><span class="k">状态</span><span class="v">${a.status}</span></div>
          </div>
          <div class="tl" style="margin:14px 0 16px">
            ${a.timeline.slice(-3).map((t) => `<div class="tl-item ${t.st === "done" ? "done" : "todo"}">
              <div class="tl-date">${t.d}</div><div class="tl-txt" style="font-size:13px">${t.t}</div></div>`).join("")}
          </div>
          <button class="btn solid block" data-open="${a.id}">打开档案</button>
          <button class="btn ghost block" style="margin-top:8px" onclick="window.print()">打印档案卡</button>
        </div>
      </div>
    </div>`;
  }

  /* ---------------- 3 新建建档（AI） ---------------- */
  function newRecord() {
    return `
    <div class="page-title">
      <div><h1>新建建档</h1><div class="sub">STEP 01 / 03 · 先记线索，AI 出草稿，你确认</div></div>
      <div class="row no-print"><button class="btn ghost sm" data-go="animals">取消</button></div>
    </div>
    <div class="split">
      <div class="card">
        <div class="card-head"><h3>线索信息</h3><span class="mono" style="font-size:11px">未提交</span></div>
        <div class="card-body">
          <div class="grid2">
            <div class="field"><label>物种</label>
              <select id="f-species"><option>猫</option><option>犬</option></select></div>
            <div class="field"><label>大致位置</label>
              <select id="f-colony">${D.colonies.map((c) => `<option>${c.name}</option>`).join("")}</select></div>
          </div>
          <div class="field" style="margin-top:12px"><label>现场描述（大白话就行）</label>
            <textarea id="f-desc" rows="3">橘白，左耳好像缺了一角，挺瘦，一靠近就跑，晚上七点多在南门垃圾桶旁边</textarea>
          </div>
          <div class="grid2" style="margin-top:12px">
            <div class="field"><label>发现时间</label><input id="f-time" value="2026-11-05 19:12"></div>
            <div class="field"><label>上报人</label><input id="f-by" value="志愿者 · 王芳"></div>
          </div>
          <div class="row" style="margin-top:16px">
            <button class="btn dark" id="ai-parse">AI 拆字段</button>
            <span class="mono" style="font-size:11px;color:var(--ash)">deepseek-chat · 约 1.2 秒</span>
          </div>
          <div id="ai-out" style="margin-top:14px"></div>
        </div>
      </div>
      <div>
        <div class="aicard">
          <div class="tag">AI</div>
          <div class="body">
            AI 只出草稿，<b>必须你点“确认建档”才写库</b>。低置信度字段会标黄，改完再提交。
          </div>
        </div>
        <div class="card" style="margin-top:14px">
          <div class="card-head"><h3>字段来源</h3></div>
          <div class="card-body" style="font-size:13px;line-height:1.9">
            <div class="between"><span>物种</span><span class="mono">人工</span></div>
            <div class="between"><span>毛色</span><span class="mono">AI · 92%</span></div>
            <div class="between"><span>剪耳</span><span class="mono">AI · 64% ⚠</span></div>
            <div class="between"><span>体重</span><span class="mono">缺失</span></div>
          </div>
        </div>
      </div>
    </div>`;
  }

  /* ---------------- 4 档案详情 ---------------- */
  function animalDetail(id) {
    const a = animal(id || D.animals[0].id);
    return `
    <div class="page-title">
      <div><h1>${a.id}</h1><div class="sub">${a.species} · ${a.coat} · ${a.sex} · ${a.colony}</div></div>
      <div class="row no-print">
        <button class="btn ghost sm" data-go="animals">返回列表</button>
        <button class="btn dark sm" data-advance="${a.id}">推进状态</button>
        <button class="btn solid sm" data-go="release">去放归核验</button>
      </div>
    </div>
    <div class="grid2" style="grid-template-columns:340px minmax(0,1fr)">
      <div class="card tape" style="padding:16px">
        <img src="${a.photo}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border:1px solid var(--line)">
        <div style="margin-top:12px">
          <div class="fact"><span class="k">性别</span><span class="v">${a.sex}</span></div>
          <div class="fact"><span class="k">估龄</span><span class="v">${a.age}</span></div>
          <div class="fact"><span class="k">体重</span><span class="v">${a.weight}</span></div>
          <div class="fact"><span class="k">剪耳</span><span class="v">${a.ear}</span></div>
          <div class="fact"><span class="k">疫苗</span><span class="v">${a.vaccine}</span></div>
          <div class="fact" style="border:0"><span class="k">状态</span><span class="v">${a.status}</span></div>
        </div>
      </div>
      <div>
        <div class="card">
          <div class="card-head"><h3>处理时间线</h3><span class="mono" style="font-size:11px">${a.timeline.length} 条</span></div>
          <div class="card-body">
            <div class="tl" id="tl">
              ${a.timeline.map((t) => `<div class="tl-item ${t.st === "done" ? "done" : "todo"}">
                <div class="tl-date">${t.d}</div>
                <div class="tl-txt">${t.t}</div>
                <div class="tl-sub">${t.s}</div></div>`).join("")}
            </div>
          </div>
        </div>
        <div class="aicard" style="margin-top:14px">
          <div class="tag">AI</div>
          <div class="body">
            <b>该个体当前缺 1 项前置条件</b>：术后观察尚未登记“康复达标”，因此放归核验会拦截。
            建议今天 21:00 前补录观察记录（体温、进食、伤口），预计可放归 06-18。
            <div class="row" style="margin-top:10px">
              <button class="btn sm solid" data-go="release">去补录</button>
              <button class="btn sm ghost" data-ai-ignore>忽略</button>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  }

  /* ---------------- 5 群护点 ---------------- */
  function colonies() {
    return `
    <div class="page-title">
      <div><h1>群护点与地图</h1><div class="sub">COLONY · 12 个点位 / 覆盖率 68%</div></div>
      <div class="row no-print"><button class="btn solid sm" data-toast="已打开点位新建表单（原型）">＋ 新建点位</button></div>
    </div>
    <div class="split">
      <div class="card">
        <div class="card-head"><h3>点位分布</h3><span class="mono" style="font-size:11px">按绝育覆盖率着色</span></div>
        <div class="card-body" style="padding:0">
          ${mapBlock([
            { x: 24, y: 32, tip: "1 号 · 86%" }, { x: 52, y: 24, big: true, tip: "3 号 · 69%" },
            { x: 74, y: 40, tip: "2 号 · 56%" }, { x: 40, y: 68, tip: "4 号 · 80%" }, { x: 82, y: 74, tip: "5 号 · 58%" }
          ], 330)}
        </div>
      </div>
      <div class="card" style="align-self:start">
        <div class="card-head"><h3>点位清单</h3><span class="mono" style="font-size:11px">5 个</span></div>
        <div class="card-body" style="padding:0">
          ${D.colonies.map((c) => {
            const pct = Math.round(c.fixed / c.pop * 100);
            return `<div style="padding:12px 16px;border-bottom:1px solid var(--line-soft)">
              <div class="between"><b>${c.name}</b><span class="mono" style="font-size:12px">${pct}%</span></div>
              <div class="mono" style="font-size:11px;color:var(--ash);margin:4px 0 8px">${c.area} · 负责人 ${c.keeper}</div>
              <div class="bar ${pct >= 70 ? "green" : pct >= 60 ? "" : "lime"}"><i style="width:${pct}%"></i></div>
              <div class="row" style="margin-top:8px;font-size:12px;gap:14px">
                <span>估算 ${c.pop}</span><span>已绝育 ${c.fixed}</span>
                <span>待抓捕 <b class="mono">${c.pending}</b></span>
                ${c.follow ? `<span class="stamp" style="font-size:10px">待回访 ${c.follow}</span>` : ""}
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>
    </div>`;
  }

  /* ---------------- 6 抓捕 ---------------- */
  function traps() {
    return `
    <div class="page-title">
      <div><h1>抓捕任务与器材</h1><div class="sub">TRAP · 今日 2 个任务 · 器材在借 2 件</div></div>
      <div class="row no-print"><button class="btn solid sm" data-toast="任务已派发（原型）">＋ 派任务</button></div>
    </div>
    <div class="grid2">
      <div class="card">
        <div class="card-head"><h3>任务清单</h3><span class="mono" style="font-size:11px">4 条</span></div>
        <div class="card-body" style="padding:0">
          ${D.tasks.map((t) => `<div style="padding:12px 16px;border-bottom:1px solid var(--line-soft)">
            <div class="between"><b>${t.target}</b>
              ${t.st === "已完成" ? '<span class="chip">已完成</span>' : t.st === "进行中" ? '<span class="chip lime">进行中</span>' : '<span class="chip">待开始</span>'}</div>
            <div class="mono" style="font-size:11px;color:var(--ash);margin-top:5px">${t.id} · ${t.time} · ${t.who}</div>
            <div class="row" style="margin-top:8px;font-size:12px">
              <span>器材：${t.gear}</span><span>尝试 <b class="mono">${t.tries}</b> 次</span>
              <button class="btn sm ghost" data-toast="已打开任务详情（原型）">详情</button>
            </div>
          </div>`).join("")}
        </div>
      </div>
      <div>
        <div class="card">
          <div class="card-head"><h3>诱捕笼台账</h3><span class="mono" style="font-size:11px">在借 2 / 共 6</span></div>
          <div class="card-body" style="padding:0">
            ${[["笼 01", "在库"], ["笼 02", "在借 · 张队"], ["笼 03", "在借 · 王芳"], ["笼 04", "在库"]].map((g) => `
              <div class="between" style="padding:11px 16px;border-bottom:1px solid var(--line-soft)">
                <span class="mono">${g[0]}</span>
                <span style="font-size:12px">${g[1]}</span>
                <button class="btn sm ghost" data-toast="${g[1] === "在库" ? "已借出（原型）" : "已归还（原型）"}">${g[1] === "在库" ? "借出" : "归还"}</button>
              </div>`).join("")}
          </div>
        </div>
        <div class="aicard" style="margin-top:14px">
          <div class="tag">AI</div>
          <div class="body"><b>今晚建议：</b>19:00—20:30 在 5 号点位投放笼 2、笼 3，诱饵用湿粮；
            该点位连续 2 次放空，主因是投喂时间被居民打乱。预计成功率 62%。
            <div class="row" style="margin-top:10px"><button class="btn sm solid" data-toast="建议已采纳，已写入任务备注">采纳</button>
            <button class="btn sm ghost" data-ai-ignore>忽略</button></div>
          </div>
        </div>
      </div>
    </div>`;
  }

  /* ---------------- 7 医疗 ---------------- */
  function medical() {
    return `
    <div class="page-title">
      <div><h1>绝育与医疗</h1><div class="sub">MEDICAL · 本月手术 19 台 · 并发症 0</div></div>
      <div class="row no-print"><button class="btn solid sm" data-toast="已打开手术登记（原型）">＋ 登记手术</button></div>
    </div>
    <div class="card">
      <div class="card-head"><h3>手术与疫苗记录</h3><span class="mono" style="font-size:11px">4 条</span></div>
      <table class="tbl">
        <thead><tr><th>手术号</th><th>动物</th><th>术式</th><th>医院 / 医生</th><th>日期</th><th>剪耳</th><th>疫苗</th><th>费用</th><th>状态</th></tr></thead>
        <tbody>
        ${D.surgeries.map((s) => `<tr>
          <td class="id">${s.id}</td><td class="id">${s.animal}</td><td>${s.kind}</td>
          <td>${s.hosp}<div class="mono" style="font-size:11px;color:var(--ash)">${s.doctor}</div></td>
          <td class="mono">${s.date}</td>
          <td>${s.ear === "—" ? "—" : `<span class="chip lime">${s.ear}</span>`}</td>
          <td>${s.vaccine}</td><td class="mono">¥${s.cost}</td>
          <td>${s.st === "已放归" ? '<span class="chip">已放归</span>' : '<span class="chip lime">术后观察</span>'}</td>
        </tr>`).join("")}
        </tbody>
      </table>
    </div>
    <div class="grid2" style="margin-top:16px">
      <div class="card">
        <div class="card-head"><h3>疫苗到期提醒</h3><span class="mono" style="font-size:11px">3 条</span></div>
        <div class="card-body" style="padding:0">
          ${[["TNR-2026-0132", "猫三联 2 剂", "11-12", "5 天后"], ["TNR-2026-0130", "狂犬加强", "11-20", "15 天后"], ["TNR-2026-0135", "猫三联 2 剂", "11-28", "23 天后"]]
            .map((v) => `<div class="between" style="padding:11px 16px;border-bottom:1px solid var(--line-soft)">
              <span class="mono">${v[0]}</span><span style="font-size:12px">${v[1]}</span>
              <span class="mono" style="font-size:12px">${v[2]}</span><span class="chip">${v[3]}</span></div>`).join("")}
        </div>
      </div>
      <div class="card">
        <div class="card-head"><h3>并发症与异常</h3><span class="mono" style="font-size:11px">0 条</span></div>
        <div class="card-body" style="color:var(--ash);font-size:13px;line-height:1.8">
          本月无术后并发症记录。<br>若出现伤口裂开、感染、出血，需在 24 小时内登记，系统会自动标记为“再救助”。
        </div>
      </div>
    </div>`;
  }

  /* ---------------- 8 放归校验 ---------------- */
  let releaseChecks = { fixed: true, ear: true, vac: true, heal: false };

  function release() {
    const a = animal("TNR-2026-0137");
    const miss = 4 - Object.values(releaseChecks).filter(Boolean).length;
    return `
    <div class="page-title">
      <div><h1>放归核验 · ${a.id}</h1><div class="sub">RELEASE · 四项硬校验，缺一项不给放</div></div>
      <div class="row no-print"><button class="btn ghost sm" data-go="animals">返回</button></div>
    </div>
    <div class="three">
      <div class="card tape" style="padding:14px">
        <div class="card-head" style="margin:-14px -14px 12px;padding:10px 14px"><h3>档案摘要</h3></div>
        <img src="${a.photo}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border:1px solid var(--line)">
        <div style="margin-top:10px">
          <div class="fact"><span class="k">编号</span><span class="v">${a.id}</span></div>
          <div class="fact"><span class="k">物种</span><span class="v">${a.coat} · ${a.sex}</span></div>
          <div class="fact"><span class="k">估龄</span><span class="v">${a.age}</span></div>
          <div class="fact"><span class="k">体重</span><span class="v">${a.weight}</span></div>
          <div class="fact" style="border:0"><span class="k">点位</span><span class="v">3 号 · 阳光里</span></div>
        </div>
      </div>
      <div class="card">
        <div class="card-head"><h3>处理时间线</h3><span class="mono" style="font-size:11px">第 3 天</span></div>
        <div class="card-body">
          <div class="tl">
            ${a.timeline.map((t) => `<div class="tl-item ${t.st === "done" ? "done" : "todo"}">
              <div class="tl-date">${t.d}</div><div class="tl-txt">${t.t}</div>
              <div class="tl-sub">${t.s}</div></div>`).join("")}
          </div>
        </div>
      </div>
      <div>
        <div class="card">
          <div class="card-head"><h3>放归核验</h3><span class="mono" style="font-size:11px">4 项</span></div>
          <div class="card-body">
            ${[["fixed", "已绝育"], ["ear", "已剪耳"], ["vac", "疫苗完成"], ["heal", "康复观察达标"]].map(([k, label]) => `
              <div class="checkrow">
                <span>${label}</span>
                <div class="cb ${releaseChecks[k] ? "on" : "off"}" data-check="${k}">${releaseChecks[k] ? "✓" : ""}</div>
                ${k === "heal" && !releaseChecks.heal ? '<span class="stamp">未达标</span>' : ""}
              </div>`).join("")}
            <button class="btn block" style="margin-top:14px" ${miss ? "disabled" : "data-submit-release"}>
              ${miss ? `缺 ${miss} 项 · 不可放归` : "确认放归 · 生成 5 期回访"}
            </button>
            <button class="btn ghost block" style="margin-top:8px" data-remote>异地放归（需审批）</button>
          </div>
        </div>
        <div class="aicard" style="margin-top:14px">
          <div class="tag">AI</div>
          <div class="body">
            ${miss
              ? "<b>未完成：康复观察达标。</b>该猫术后第 3 天进食正常、伤口干燥，建议再观察 3 天后评估；若出现食欲下降需提前复查。规则校验由系统执行，AI 只做解释，不改变放归判断。"
              : "<b>四项核验已全部通过。</b>放归地点建议沿用原抓捕点（3 号点位 · 阳光里），放归后 7 天内为重点观察期；建议 1 周回访由原抓捕人执行，便于认出个体。"}
          </div>
        </div>
      </div>
    </div>`;
  }

  /* ---------------- 9 回访 ---------------- */
  function followups() {
    return `
    <div class="page-title">
      <div><h1>回访与跟踪</h1><div class="sub">FOLLOW-UP · 应回访 4 · 逾期 1</div></div>
      <div class="row no-print"><button class="btn solid sm" data-batch="全部逾期回访">＋ 批量催办</button></div>
    </div>
    <div class="card">
      <div class="card-head"><h3>回访计划</h3><span class="mono" style="font-size:11px">1 周 / 1 月 / 3 月 / 6 月 / 1 年</span></div>
      <table class="tbl" id="fu-table">
        <thead><tr><th>计划号</th><th>动物</th><th>轮次</th><th>计划日期</th><th>负责人</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>
        ${D.followups.map((f) => `<tr data-fu="${f.id}">
          <td class="id">${f.id}</td><td class="id">${f.animal}</td><td>${f.round}</td>
          <td class="mono">${f.plan}</td><td>${f.who}</td>
          <td>${f.st === "逾期" ? `<span class="stamp">逾期 ${f.days} 天</span>` : f.st === "已完成" ? '<span class="chip">已完成</span>' : '<span class="chip lime">待开始</span>'}</td>
          <td>${f.st === "已完成" ? '<span class="link" data-toast="已打开回访记录（原型）">查看</span>' : '<span class="link" data-fu-write="' + f.id + '">写回访</span>'}</td>
        </tr>`).join("")}
        </tbody>
      </table>
    </div>
    <div class="aicard" style="margin-top:16px">
      <div class="tag">AI</div>
      <div class="body">
        志愿者只需写大白话：“今天看见那只缺耳朵的橘猫，精神还行就是有点瘦，没看到伤口”。
        AI 会拆成「目击 / 存活 / 体况 / 耳标 / 异常」五项，缺项会追问一句，你确认后才写库。
        <div class="row" style="margin-top:10px"><button class="btn sm dark" data-fu-write="F-2026-0231">试一次</button></div>
      </div>
    </div>`;
  }

  /* ---------------- 10 领养 ---------------- */
  function adoption() {
    return `
    <div class="page-title">
      <div><h1>领养管理</h1><div class="sub">ADOPTION · 待审核 2 · 已领养 1</div></div>
      <div class="row no-print"><button class="btn solid sm" data-toast="已打开可领养池（原型）">可领养池</button></div>
    </div>
    <div class="card">
      <div class="card-head"><h3>领养申请</h3><span class="mono" style="font-size:11px">押金 ¥200 · 支付宝沙箱</span></div>
      <table class="tbl">
        <thead><tr><th>申请号</th><th>动物</th><th>申请人</th><th>居住情况</th><th>养宠经验</th><th>AI 匹配分</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>
        ${D.adoptions.map((a) => `<tr>
          <td class="id">${a.id}</td><td class="id">${a.animal}</td><td>${a.who}</td>
          <td style="font-size:12px">${a.house}</td><td style="font-size:12px">${a.exp}</td>
          <td><b class="mono" style="font-size:15px;color:${a.score >= 80 ? "var(--forest)" : "var(--orange-d)"}">${a.score}</b>
            <div style="font-size:11px;color:var(--ash)">${a.risk}</div></td>
          <td>${a.st === "已领养" ? '<span class="chip">已领养</span>' : '<span class="stamp">待审核</span>'}</td>
          <td>${a.st === "已领养" ? '<span class="link" data-toast="已打开领养后回访（原型）">回访</span>' :
            `<span class="link" data-review="${a.id}">审核</span> / <span class="link" data-deposit="${a.id}">收押金</span>`}</td>
        </tr>`).join("")}
        </tbody>
      </table>
    </div>
    <div class="aicard" style="margin-top:16px">
      <div class="tag">AI</div>
      <div class="body">
        <b>AI 匹配评分说明：</b>按“是否封窗、居住稳定性、家庭成员是否同意、养宠经验、可支配时间”五项打分，
        低于 60 分会在“风险点”里写明原因，家访问题清单也已生成。评分只是参考，最终由人决定。
      </div>
    </div>`;
  }

  /* ---------------- 11 资金 ---------------- */
  function funds() {
    return `
    <div class="page-title">
      <div><h1>资金与支付</h1><div class="sub">FUNDS · 支付宝沙箱 · 今日 4 笔</div></div>
      <div class="row no-print"><button class="btn ghost sm" data-recon>今日对账</button>
        <button class="btn solid sm" data-toast="已打开资助项目（原型）">＋ 资助项目</button></div>
    </div>
    <div class="kpi-band">
      <div class="kpi"><div class="k">今日收款</div><div class="v">5,200.00</div><div class="d">2 笔</div></div>
      <div class="kpi"><div class="k">今日退款</div><div class="v">100.00</div><div class="d">1 笔</div></div>
      <div class="kpi"><div class="k">待支付</div><div class="v">200.00</div><div class="d">1 笔 · 30 分钟关单</div></div>
      <div class="kpi"><div class="k">对账差异</div><div class="v" style="color:var(--lime)">0</div><div class="d">昨日</div></div>
    </div>
    <div class="card" style="margin-top:18px">
      <div class="card-head"><h3>订单流水</h3><span class="mono" style="font-size:11px">金额单位：元</span></div>
      <table class="tbl">
        <thead><tr><th>订单号</th><th>业务</th><th>付款方</th><th>金额</th><th>渠道</th><th>时间</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>
        ${D.orders.map((o) => `<tr>
          <td class="id">${o.no}</td><td style="font-size:12px">${o.biz}</td><td>${o.who}</td>
          <td class="mono">${money(o.amount)}</td><td style="font-size:12px">${o.ch}</td>
          <td class="mono">${o.at}</td>
          <td>${o.st === "已支付" ? '<span class="chip lime">已支付</span>' : o.st === "已退款" ? '<span class="chip">已退款</span>' : '<span class="stamp">待支付</span>'}</td>
          <td>${o.st === "已支付" ? `<span class="link" data-refund="${o.no}">退款</span>` : o.st === "待支付" ? `<span class="link" data-pay="${o.no}">去支付</span>` : '<span class="muted">—</span>'}</td>
        </tr>`).join("")}
        </tbody>
      </table>
    </div>
    <div class="grid2" style="margin-top:16px">
      <div class="card"><div class="card-head"><h3>资金用途</h3></div><div class="card-body">${bars([
        { k: "手术", v: 3200, hot: true }, { k: "药品", v: 1400 }, { k: "疫苗", v: 900 }, { k: "运输", v: 420 }, { k: "物资", v: 700 }
      ], 160)}</div></div>
      <div class="card"><div class="card-head"><h3>对账与关单</h3></div>
        <div class="card-body" style="font-size:13px;line-height:1.9">
          回调验签 ✓ · 幂等键 ✓ · 金额校验 ✓<br>
          未支付订单 30 分钟后自动关闭（定时任务每 5 分钟扫一次）。<br>
          每日 02:00 拉取沙箱账单与本地流水比对，差异写入对账清单。
        </div>
      </div>
    </div>`;
  }

  /* ---------------- 12 报表 ---------------- */
  function reports() {
    return `
    <div class="page-title">
      <div><h1>数据看板与报表</h1><div class="sub">REPORTS · 环比 +6%</div></div>
      <div class="row no-print"><button class="btn ghost sm" data-export="Excel">导出 Excel</button>
        <button class="btn ghost sm" data-export="PDF">导出 PDF</button>
        <button class="btn solid sm" data-gen-week>生成周报</button></div>
    </div>
    <div class="grid2">
      <div class="card"><div class="card-head"><h3>月度趋势 · 放归量</h3></div>
        <div class="card-body" style="padding:8px">${trendChart(520, 180)}</div></div>
      <div class="card"><div class="card-head"><h3>区域绝育覆盖率</h3></div>
        <div class="card-body">
          ${D.colonies.map((c) => {
            const pct = Math.round(c.fixed / c.pop * 100);
            return `<div style="margin-bottom:12px"><div class="between" style="font-size:12px;margin-bottom:5px">
              <span>${c.name.split(" · ")[1]}</span><span class="mono">${pct}%</span></div>
              <div class="bar ${pct >= 70 ? "green" : ""}"><i style="width:${pct}%"></i></div></div>`;
          }).join("")}
        </div>
      </div>
    </div>
    <div class="grid2" style="margin-top:16px">
      <div class="card"><div class="card-head"><h3>医院维度</h3></div>
        <table class="tbl"><thead><tr><th>医院</th><th>手术量</th><th>并发症</th><th>平均费用</th><th>平均住院</th></tr></thead>
        <tbody><tr><td>康宁动物医院</td><td class="mono">11</td><td class="mono">0</td><td class="mono">¥268</td><td class="mono">2.1 天</td></tr>
        <tr><td>仁和动物医院</td><td class="mono">8</td><td class="mono">1</td><td class="mono">¥352</td><td class="mono">2.8 天</td></tr></tbody></table>
      </div>
      <div class="card"><div class="card-head"><h3>志愿者维度</h3></div>
        <table class="tbl"><thead><tr><th>志愿者</th><th>抓捕</th><th>回访</th><th>回访完成率</th></tr></thead>
        <tbody><tr><td>张队</td><td class="mono">14</td><td class="mono">22</td><td class="mono">96%</td></tr>
        <tr><td>李萌</td><td class="mono">9</td><td class="mono">11</td><td class="mono">72%</td></tr>
        <tr><td>王芳</td><td class="mono">7</td><td class="mono">18</td><td class="mono">90%</td></tr></tbody></table>
      </div>
    </div>
    <div id="week-out" style="margin-top:16px"></div>`;
  }

  /* ---------------- 13 消息 ---------------- */
  function messages() {
    return `
    <div class="page-title">
      <div><h1>消息中心</h1><div class="sub">MESSAGES · 未读 3</div></div>
      <div class="row no-print"><button class="btn ghost sm" data-read-all>全部标为已读</button></div>
    </div>
    <div class="card">
      <div class="card-head"><h3>站内消息</h3><span class="mono" style="font-size:11px">不做短信邮件</span></div>
      <div class="card-body" style="padding:0" id="msg-list">
        ${D.messages.map((m) => `<div class="between" style="padding:14px 16px;border-bottom:1px solid var(--line-soft)">
          <div><div class="row" style="gap:8px"><span class="chip">${m.type}</span>
            ${m.st === "未读" ? '<span class="dot" style="background:var(--orange)"></span>' : ""}</div>
            <div style="margin-top:6px;font-size:13px">${m.text}</div></div>
          <div style="text-align:right"><div class="mono" style="font-size:11px;color:var(--ash)">${m.at}</div>
            ${m.st === "未读" ? `<button class="btn sm ghost" style="margin-top:6px" data-read="${m.id}">标为已读</button>` : '<div class="muted" style="font-size:11px;margin-top:6px">已读</div>'}</div>
        </div>`).join("")}
      </div>
    </div>`;
  }

  /* ---------------- 14 AI 中心 ---------------- */
  function ai() {
    return `
    <div class="page-title">
      <div><h1>AI 能力中心</h1><div class="sub">DEEPSEEK · chat 扛高频 / reasoner 扛推理</div></div>
      <div class="row no-print"><span class="mono" style="font-size:12px">总开关</span>
        <div class="toggle on" id="ai-master"><i></i></div></div>
    </div>
    <div class="grid2">
      <div class="card"><div class="card-head"><h3>模型配置</h3><span class="mono" style="font-size:11px">OpenAI 兼容</span></div>
        <div class="card-body">
          <div class="field"><label>Base URL</label><input value="https://api.deepseek.com" class="mono"></div>
          <div class="grid2" style="margin-top:10px">
            <div class="field"><label>高频模型</label><select><option>deepseek-chat</option></select></div>
            <div class="field"><label>推理模型</label><select><option>deepseek-reasoner</option></select></div>
          </div>
          <div class="grid2" style="margin-top:10px">
            <div class="field"><label>超时（秒）</label><input value="15"></div>
            <div class="field"><label>重试</label><input value="1"></div>
          </div>
          <div class="field" style="margin-top:10px"><label>密钥（加密存储，日志打码）</label><input value="sk-••••••••••••••••" class="mono"></div>
          <button class="btn dark" style="margin-top:14px" data-toast="模型配置已保存（原型不真连）">保存配置</button>
        </div>
      </div>
      <div class="card"><div class="card-head"><h3>提示词版本</h3><span class="mono" style="font-size:11px">14 个</span></div>
        <table class="tbl"><thead><tr><th>场景</th><th>名称</th><th>版本</th><th>模型</th><th>状态</th><th>采纳率</th></tr></thead>
        <tbody>${D.prompts.map((p) => `<tr><td class="id">${p.code}</td><td>${p.name}</td>
          <td class="mono">${p.ver}</td><td class="mono" style="font-size:12px">${p.model.replace("deepseek-", "")}</td>
          <td>${p.st === "启用" ? '<span class="chip lime">启用</span>' : '<span class="chip">灰度 30%</span>'}</td>
          <td class="mono">${p.acc}</td></tr>`).join("")}</tbody></table>
      </div>
    </div>
    <div class="split" style="margin-top:16px">
      <div class="card"><div class="card-head"><h3>调用日志</h3><span class="mono" style="font-size:11px">今日 128 次 / ¥6.4</span></div>
        <table class="tbl"><thead><tr><th>时间</th><th>场景</th><th>模型</th><th>耗时</th><th>tokens</th><th>结果</th><th>采纳</th></tr></thead>
        <tbody>${D.aiLogs.map((l) => `<tr><td class="mono">${l.at}</td><td>${l.scene}</td>
          <td class="mono" style="font-size:12px">${l.model.replace("deepseek-", "")}</td>
          <td class="mono">${l.ms}ms</td><td class="mono">${l.tok}</td>
          <td><span class="chip lime">成功</span></td>
          <td>${l.used ? "✓" : '<span class="muted">未采纳</span>'}</td></tr>`).join("")}</tbody></table>
      </div>
      <div class="card"><div class="card-head"><h3>效果与兜底</h3></div>
        <div class="card-body" style="font-size:13px;line-height:2">
          <div class="between"><span>采纳率</span><b class="mono">74%</b></div>
          <div class="between"><span>平均耗时</span><b class="mono">1.5s</b></div>
          <div class="between"><span>失败降级</span><b class="mono">模板兜底</b></div>
          <div class="between"><span>今日额度</span><b class="mono">128 / 500</b></div>
          <hr class="hair-soft">
          <div class="mono" style="font-size:11px;color:var(--ash);line-height:1.8">
            超时/限流/额度用完 → 自动降级为规则模板话术，界面标“AI 暂不可用”，业务不中断。
          </div>
        </div>
      </div>
    </div>`;
  }

  /* ---------------- 15 系统 ---------------- */
  let sysTab = "用户";
  function system() {
    return `
    <div class="page-title">
      <div><h1>系统管理</h1><div class="sub">SYSTEM · 菜单/按钮/接口/数据范围 四层控制</div></div>
    </div>
    <div class="tabs" style="margin-bottom:12px">
      ${["用户", "角色权限", "字典", "日志"].map((t) => `<div class="tab ${sysTab === t ? "on" : ""}" data-sys="${t}">${t}</div>`).join("")}
    </div>
    ${sysTab === "用户" ? `
    <div class="card"><div class="card-head"><h3>账号</h3><span class="mono" style="font-size:11px">6 类角色</span></div>
      <table class="tbl"><thead><tr><th>账号</th><th>姓名</th><th>角色</th><th>数据范围</th><th>状态</th></tr></thead>
      <tbody>
        <tr><td class="mono">admin</td><td>系统管理员</td><td>管理员</td><td>全部数据</td><td><span class="chip lime">启用</span></td></tr>
        <tr><td class="mono">zhang.dui</td><td>张队</td><td>TNR 志愿者</td><td>本人任务 + 授权点位</td><td><span class="chip lime">启用</span></td></tr>
        <tr><td class="mono">wang.fang</td><td>王芳</td><td>群护点负责人</td><td>3 号点位辖区</td><td><span class="chip lime">启用</span></td></tr>
        <tr><td class="mono">kangning</td><td>康宁动物医院</td><td>宠物医院</td><td>本院接诊动物</td><td><span class="chip lime">启用</span></td></tr>
        <tr><td class="mono">zhou.nv</td><td>周女士</td><td>领养申请人</td><td>本人领养动物</td><td><span class="chip">启用</span></td></tr>
      </tbody></table></div>` : ""}
    ${sysTab === "角色权限" ? `
    <div class="grid2">
      <div class="card"><div class="card-head"><h3>角色</h3></div><div class="card-body" style="padding:0">
        ${["系统管理员 · 全部", "TNR 志愿者 · 本点位", "群护点负责人 · 本辖区", "宠物医院 · 本院接诊", "领养申请人 · 本人", "公众访客 · 公开信息"].map((r) => `
          <div class="between" style="padding:12px 16px;border-bottom:1px solid var(--line-soft)">
            <span>${r.split(" · ")[0]}</span><span class="mono" style="font-size:12px;color:var(--ash)">${r.split(" · ")[1]}</span></div>`).join("")}
      </div></div>
      <div class="card"><div class="card-head"><h3>权限四层</h3></div><div class="card-body" style="font-size:13px;line-height:2">
        <div>① 菜单可见：看不到的菜单不渲染</div>
        <div>② 按钮可控：无权限按钮不出现</div>
        <div>③ 接口鉴权：越权请求 403</div>
        <div>④ 数据范围：SQL 层追加条件</div>
        <hr class="hair-soft">
        <div class="mono" style="font-size:11px;color:var(--ash)">公众端接口走独立前缀 /public/**，内部字段不返回。</div>
      </div></div>
    </div>` : ""}
    ${sysTab === "字典" ? `
    <div class="card"><div class="card-head"><h3>字典项</h3></div>
      <table class="tbl"><thead><tr><th>类型</th><th>编码</th><th>名称</th><th>状态</th></tr></thead>
      <tbody>
        <tr><td>物种</td><td class="mono">CAT</td><td>猫</td><td><span class="chip lime">启用</span></td></tr>
        <tr><td>物种</td><td class="mono">DOG</td><td>犬</td><td><span class="chip lime">启用</span></td></tr>
        <tr><td>术式</td><td class="mono">F-SIDE</td><td>母猫侧切</td><td><span class="chip lime">启用</span></td></tr>
        <tr><td>疫苗</td><td class="mono">V-FVRCP</td><td>猫三联</td><td><span class="chip lime">启用</span></td></tr>
      </tbody></table></div>` : ""}
    ${sysTab === "日志" ? `
    <div class="card"><div class="card-head"><h3>操作日志</h3><span class="mono" style="font-size:11px">留痕可追溯</span></div>
      <table class="tbl"><thead><tr><th>时间</th><th>操作人</th><th>模块</th><th>动作</th><th>对象</th></tr></thead>
      <tbody>
        <tr><td class="mono">11-05 19:36</td><td>王芳</td><td>档案</td><td>推进状态</td><td class="mono">TNR-2026-0137 · 术后观察</td></tr>
        <tr><td class="mono">11-05 19:12</td><td>王芳</td><td>AI</td><td>确认 AI 草稿</td><td class="mono">TNR-2026-0137 · 12 字段</td></tr>
        <tr><td class="mono">11-05 18:40</td><td>张队</td><td>抓捕</td><td>登记结果</td><td class="mono">T-2026-0512 · 成功</td></tr>
        <tr><td class="mono">11-05 10:22</td><td>system</td><td>资金</td><td>支付回调入账</td><td class="mono">202611050001 · ¥200</td></tr>
      </tbody></table></div>` : ""}`;
  }

  /* ---------------- 交互与路由 ---------------- */
  const SCREENS = {
    dashboard, animals, new: newRecord, animal: animalDetail, colonies, traps, medical,
    release, followups, adoption, funds, reports, messages, ai, system
  };

  const TITLES = {
    dashboard: ["工作台", "今日待办与关键指标"], animals: ["动物档案", "ARCHIVE"],
    new: ["新建建档", "STEP 01"], animal: ["档案详情", "DETAIL"], colonies: ["群护点", "COLONY"],
    traps: ["抓捕", "TRAP"], medical: ["医疗", "MEDICAL"], release: ["放归", "RELEASE"],
    followups: ["回访", "FOLLOW-UP"], adoption: ["领养", "ADOPTION"], funds: ["资金", "FUNDS"],
    reports: ["报表", "REPORTS"], messages: ["消息", "MESSAGES"], ai: ["AI 中心", "AI CENTER"],
    system: ["系统", "SYSTEM"]
  };

  function currentRoute() {
    const h = (location.hash || "#/dashboard").replace(/^#\/?/, "");
    const [name, arg] = h.split("/");
    return [name || "dashboard", arg];
  }

  function toast(msg, ok) {
    const wrap = $(".toast-wrap");
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = (ok === false ? "" : '<span class="ok">✓ </span>') + msg;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function modal(title, body, foot) {
    const mask = $("#mask");
    mask.innerHTML = `<div class="modal"><div class="m-head"><span>${title}</span>
      <span class="link" data-close style="color:#F7F3EC;border-color:rgba(247,243,236,.4)">关闭</span></div>
      <div class="m-body">${body}</div><div class="m-foot">${foot || '<button class="btn ghost" data-close>取消</button>'}</div></div>`;
    mask.classList.add("on");
  }

  function render() {
    const [name, arg] = currentRoute();
    const key = name === "animal" ? "animal" : name;
    const fn = SCREENS[key] || dashboard;
    topbar.innerHTML = `<span class="wordmark" style="font-size:22px">TN<span class="r">R</span></span>
      <div class="crumb" style="margin-left:6px">${(TITLES[key] || ["", ""])[0]}
        <span class="sep">/</span><span style="font-weight:400;color:var(--ash)">${(TITLES[key] || ["", ""])[1]}</span></div>
      <div class="right"><span>11-05 19:36</span>
        <span class="chip lime" data-go="messages" style="cursor:pointer">AI 有 3 条待确认</span></div>`;
    view.innerHTML = fn(arg);
    bind();
    $$(".rail .nav-item").forEach((n) => n.classList.toggle("on", n.dataset.go === key));
    window.scrollTo(0, 0);
  }

  function bind() {
    // 通用跳转 / 提示
    $$("[data-go]").forEach((el) => el.onclick = () => { location.hash = "#/" + el.dataset.go; });
    $$("[data-toast]").forEach((el) => el.onclick = () => toast(el.dataset.toast));
    $$("[data-close]").forEach((el) => el.onclick = () => $("#mask").classList.remove("on"));

    // 待办
    $$("[data-todo]").forEach((el) => el.onclick = () => {
      const t = el.querySelector(".task").textContent;
      toast("已跳转到对应任务：" + t);
      location.hash = t.includes("回访") ? "#/followups" : t.includes("巡查") ? "#/colonies" : "#/traps";
    });

    // AI 卡
    $$("[data-ai-adopt]").forEach((el) => el.onclick = (e) => {
      e.target.closest(".aicard").innerHTML = '<div class="tag">AI</div><div class="body"><b>已采纳</b>，已生成 1 条回访任务与 2 条建档草稿，等待你确认。</div>';
      toast("已采纳 AI 建议");
    });
    $$("[data-ai-ignore]").forEach((el) => el.onclick = (e) => {
      const c = e.target.closest(".aicard");
      c.querySelector(".body").innerHTML = '<span class="muted">已忽略本次建议，反馈已记录（用于提示词迭代）。</span>';
      toast("已忽略，反馈已入库", false);
    });

    // 列表页
    $$("[data-tab]").forEach((el) => el.onclick = () => { filter.tab = el.dataset.tab; render(); });
    const q = $("#q");
    if (q) {
      q.oninput = () => { filter.q = q.value; render(); setTimeout(() => { const n = $("#q"); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 0); };
    }
    $$("[data-clear]").forEach((el) => el.onclick = () => { filter.q = ""; render(); });
    $$("[data-id]").forEach((tr) => tr.onclick = (e) => {
      if (e.target.closest("[data-open],[data-print]")) return;
      selected = tr.dataset.id; render();
    });
    $$("[data-open]").forEach((el) => el.onclick = () => { location.hash = "#/animal/" + el.dataset.open; });
    $$("[data-print]").forEach((el) => el.onclick = () => window.print());

    // 新建建档
    const aiParse = $("#ai-parse");
    if (aiParse) {
      aiParse.onclick = () => {
        const out = $("#ai-out");
        out.innerHTML = `<div class="card" style="padding:14px"><div class="skeleton" style="width:70%"></div>
          <div class="skeleton" style="width:52%"></div><div class="skeleton" style="width:84%"></div>
          <div class="mono" style="font-size:11px;color:var(--ash);margin-top:8px">deepseek-chat 正在拆字段…</div></div>`;
        setTimeout(() => {
          out.innerHTML = `
            <div class="card" style="padding:14px">
              <div class="between" style="margin-bottom:10px"><b>AI 草稿（12 个字段）</b>
                <span class="mono" style="font-size:11px;color:var(--ash)">1.24s · 812 tokens</span></div>
              <div class="grid2">
                <div class="field ai"><label>物种 <span class="conf">人工</span></label><input value="猫"></div>
                <div class="field ai"><label>毛色 <span class="conf">AI 92%</span></label><input value="橘白"></div>
                <div class="field ai low"><label>剪耳 <span class="conf">AI 64% · 需确认</span></label><input value="左耳（疑似）"></div>
                <div class="field ai low"><label>体况 <span class="conf">AI 58%</span></label><input value="偏瘦"></div>
                <div class="field ai"><label>亲人度 <span class="conf">AI 88%</span></label><input value="怕人"></div>
                <div class="field"><label>体重 <span class="conf">缺失</span></label><input placeholder="待补充：kg"></div>
              </div>
              <div class="aicard" style="margin-top:12px"><div class="tag">AI</div>
                <div class="body">还缺 3 项：<b>性别、估龄、体重</b>。建议补拍一张左耳特写，剪耳判定置信度可升到 90% 以上。</div></div>
              <div class="row" style="margin-top:12px">
                <button class="btn solid" id="ai-accept">采纳并确认建档</button>
                <button class="btn ghost" data-toast="已丢弃草稿，改为手动填写">手动填写</button>
              </div>
            </div>`;
          bind();
          const acc = $("#ai-accept");
          if (acc) acc.onclick = () => {
            toast("建档成功 · TNR-2026-0138（AI 建议 6 项 / 人工改 2 项）");
            location.hash = "#/animal/TNR-2026-0137";
          };
        }, 900);
      };
    }

    // 档案详情推进状态
    $$("[data-advance]").forEach((el) => el.onclick = () => {
      modal("推进状态", `<div style="font-size:13px;line-height:1.9">
        当前：<b>术后观察</b> → 下一步：<b>康复达标</b><br>
        需要填写：体温、进食情况、伤口状态。<br>
        <span class="mono" style="font-size:11px;color:var(--ash)">推进后会自动生成 5 期回访计划</span></div>`,
        `<button class="btn ghost" data-close>取消</button><button class="btn solid" id="do-adv">确认推进</button>`);
      bind();
      $("#do-adv").onclick = () => {
        const tl = $("#tl");
        if (tl) tl.insertAdjacentHTML("beforeend", `<div class="tl-item done"><div class="tl-date">11-05</div>
          <div class="tl-txt">康复达标（本次操作）</div><div class="tl-sub">操作人 王芳 · 19:36</div></div>`);
        $("#mask").classList.remove("on");
        toast("状态已推进为「待放归」，回访计划已生成");
      };
    });

    // 放归校验
    $$("[data-check]").forEach((el) => el.onclick = () => {
      const k = el.dataset.check;
      releaseChecks[k] = !releaseChecks[k];
      render();
      toast(releaseChecks[k] ? "已勾选：" + el.closest(".checkrow").querySelector("span").textContent : "已取消勾选", releaseChecks[k]);
    });
    $$("[data-submit-release]").forEach((el) => el.onclick = () => {
      modal("确认放归", `<div style="font-size:13px;line-height:1.9">四项核验已通过，放归地点默认取原抓捕点：
        <b>3 号点位 · 阳光里</b>。<br>提交后将生成 5 期回访（1 周 / 1 月 / 3 月 / 6 月 / 1 年）。</div>`,
        `<button class="btn ghost" data-close>取消</button><button class="btn solid" id="do-rel">确认放归</button>`);
      bind();
      $("#do-rel").onclick = () => { $("#mask").classList.remove("on"); toast("已放归 · 5 期回访计划已生成"); location.hash = "#/followups"; };
    });
    $$("[data-remote]").forEach((el) => el.onclick = () => {
      modal("异地放归审批", `<div class="field"><label>异地原因（必填）</label>
        <textarea rows="3" placeholder="如：原址施工围挡，居民投诉，临时安置点迁移…"></textarea></div>
        <div class="stamp" style="margin-top:12px">需审批</div>`,
        `<button class="btn ghost" data-close>取消</button><button class="btn solid" id="do-remote">提交审批</button>`);
      bind();
      $("#do-remote").onclick = () => { $("#mask").classList.remove("on"); toast("已提交审批，等待管理员处理"); };
    });

    // 回访写入
    $$("[data-fu-write]").forEach((el) => el.onclick = () => {
      modal("写回访 · " + el.dataset.fuWrite, `
        <div class="field"><label>现场情况（大白话，AI 帮你拆）</label>
          <textarea id="fu-text" rows="3">今天看见那只缺耳朵的橘猫，精神还行就是有点瘦，没看到伤口，喂了点湿粮</textarea></div>
        <div class="row" style="margin-top:10px"><button class="btn sm dark" id="fu-ai">AI 结构化</button>
          <span class="mono" style="font-size:11px;color:var(--ash)">deepseek-chat</span></div>
        <div id="fu-out" style="margin-top:12px"></div>`,
        `<button class="btn ghost" data-close>取消</button><button class="btn solid" id="fu-save">保存回访</button>`);
      bind();
      $("#fu-ai").onclick = () => {
        $("#fu-out").innerHTML = '<div class="skeleton" style="width:80%"></div><div class="skeleton" style="width:60%"></div>';
        setTimeout(() => {
          $("#fu-out").innerHTML = `<div class="card paper" style="padding:12px">
            <div class="between"><b>AI 抽取结果</b><span class="mono" style="font-size:11px;color:var(--ash)">4/5 项</span></div>
            <div class="row" style="flex-wrap:wrap;gap:8px;margin-top:10px">
              <span class="chip lime">目击 ✓</span><span class="chip lime">存活 ✓</span>
              <span class="chip">体况 · 偏瘦</span><span class="chip">耳标 · 未确认</span>
              <span class="chip">异常 · 无</span></div>
            <div style="font-size:12px;color:var(--ash);margin-top:8px">缺「耳标是否完好」，建议补一句；已生成的记录不会自动入库。</div>
          </div>`;
        }, 800);
      };
      $("#fu-save").onclick = () => {
        $("#mask").classList.remove("on");
        const row = document.querySelector(`[data-fu="${el.dataset.fuWrite}"]`);
        if (row) row.querySelector("td:nth-child(6)").innerHTML = '<span class="chip lime">已完成</span>';
        toast("回访已保存 · 人工确认 5 项字段");
      };
    });

    // 领养审核 / 押金
    $$("[data-review]").forEach((el) => el.onclick = () => {
      modal("审核领养申请 " + el.dataset.review, `<div style="font-size:13px;line-height:1.9">
        AI 匹配分 <b>61</b>，风险点：<b>未封窗、合租需室友同意</b>。<br>
        建议家访时重点确认：窗户防护、室友态度、日均在家时长。</div>`,
        `<button class="btn ghost" data-close>返回</button><button class="btn dark" id="do-pass">通过</button>`);
      bind();
      $("#do-pass").onclick = () => { $("#mask").classList.remove("on"); toast("审核通过，已通知申请人支付押金"); };
    });
    $$("[data-deposit]").forEach((el) => el.onclick = () => payModal("领养押金 ¥200", el.dataset.deposit));

    // 资金
    $$("[data-pay]").forEach((el) => el.onclick = () => payModal("订单支付 " + el.dataset.pay, el.dataset.pay));
    $$("[data-refund]").forEach((el) => el.onclick = () => {
      modal("退款确认", `<div style="font-size:13px;line-height:1.9">订单 <b>${el.dataset.refund}</b> 将原路退回。<br>
        退款需二次审批，原因会写入资金流水。</div>`,
        `<button class="btn ghost" data-close>取消</button><button class="btn solid" id="do-refund">确认退款</button>`);
      bind();
      $("#do-refund").onclick = () => { $("#mask").classList.remove("on"); toast("退款已提交，沙箱回调后状态变更为「已退款」"); };
    });
    $$("[data-recon]").forEach((el) => el.onclick = () => toast("对账完成：本地 4 笔 / 渠道 4 笔 / 差异 0 笔"));
    $$("[data-export]").forEach((el) => el.onclick = () => toast("已导出 " + el.dataset.export + "（原型不生成文件）"));
    $$("[data-gen-week]").forEach((el) => el.onclick = () => {
      const out = $("#week-out");
      out.innerHTML = '<div class="card" style="padding:14px"><div class="skeleton" style="width:60%"></div><div class="skeleton" style="width:88%"></div></div>';
      setTimeout(() => {
        out.innerHTML = `<div class="card"><div class="card-head"><h3>AI 周报草稿（可编辑后发布）</h3>
          <span class="mono" style="font-size:11px">deepseek-reasoner</span></div>
          <div class="card-body" style="font-size:13px;line-height:2">
            <b>本周 TNR 简报（11-01 — 11-05）</b><br>
            新增建档 24 只，绝育 19 只，放归 17 只，闭环率 68%（较上周 +6%）。<br>
            <b>需要关注的片区：</b>2 号点位覆盖率 56%，连续两周下降；3 号点位逾期回访 2 条。<br>
            <b>下周建议：</b>优先在 2 号点位安排 2 次夜间抓捕（历史成功率 62%），同步补录 3 号点位回访。
            <div class="row" style="margin-top:12px"><button class="btn sm solid" data-toast="已发布到看板与公众端">发布</button>
              <button class="btn sm ghost" data-toast="已复制到剪贴板（原型）">复制</button></div>
          </div></div>`;
        bind();
      }, 900);
    });

    // 消息
    $$("[data-read]").forEach((el) => el.onclick = () => {
      const row = el.closest(".between");
      row.querySelector(".chip").nextElementSibling?.remove();
      el.outerHTML = '<div class="muted" style="font-size:11px;margin-top:6px">已读</div>';
      toast("已标为已读");
    });
    $$("[data-read-all]").forEach((el) => el.onclick = () => {
      $$("[data-read]").forEach((b) => b.click());
      toast("全部已读");
    });

    // 系统 tab
    $$("[data-sys]").forEach((el) => el.onclick = () => { sysTab = el.dataset.sys; render(); });

    // AI 总开关
    const master = $("#ai-master");
    if (master) master.onclick = () => {
      master.classList.toggle("on");
      toast(master.classList.contains("on") ? "AI 已全局启用" : "AI 已全局关闭，全部降级为规则模板", master.classList.contains("on"));
    };
    $$("[data-batch]").forEach((el) => el.onclick = () => toast("已批量催办 3 条逾期回访"));
  }

  function payModal(title, orderNo) {
    modal("支付宝沙箱 · " + title, `
      <div style="display:flex;gap:18px;align-items:center">
        <div style="width:120px;height:120px;border:1px solid var(--line);display:grid;grid-template-columns:repeat(9,1fr);
          background:#fff;padding:6px;gap:1px">
          ${Array.from({ length: 81 }, (_, i) => `<i style="background:${(i * 7 % 5 === 0 || i % 3 === 0) ? "#141110" : "transparent"}"></i>`).join("")}
        </div>
        <div style="font-size:13px;line-height:1.9">
          订单号 <span class="mono">${orderNo}</span><br>
          金额 <b class="mono" style="font-size:18px">¥200.00</b><br>
          <span class="mono" style="font-size:11px;color:var(--ash)">沙箱环境 · 假钱 · 可当场退款</span>
        </div>
      </div>
      <div class="mono" style="margin-top:12px;font-size:11px;color:var(--ash);line-height:1.8">
        同步跳转只做页面提示，一切以异步回调为准；回调验签 + 订单号幂等，重复通知只入账一次。
      </div>`,
      `<button class="btn ghost" data-close>取消</button><button class="btn solid" id="do-pay">模拟支付成功</button>`);
    bind();
    $("#do-pay").onclick = () => { $("#mask").classList.remove("on"); toast("支付成功 · 回调已验签 · 订单已入账"); };
  }

  // 启动
  window.addEventListener("hashchange", render);
  render();
})();
