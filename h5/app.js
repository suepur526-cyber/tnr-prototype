/* ============================================================
   TNR 档案管理系统 · 公众服务端（H5）原型
   ============================================================ */
(function () {
  const D = window.TNR.D;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const view = $("#view"), top = $("#h5top");

  function toast(msg, ok) {
    const w = $(".toast-wrap");
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = (ok === false ? "" : '<span class="ok">✓ </span>') + msg;
    w.appendChild(el);
    setTimeout(() => el.remove(), 2500);
  }

  function hero(kicker, title, sub) {
    return `<div class="h5-top">
      <span class="wordmark" style="font-size:26px">TN<span class="r">R</span></span>
      <div class="right">${kicker}<br>西湖区 · 群护点 12</div></div>
      <div class="h5-body">
        <div class="h5-hero">${title}</div>
        <div class="h5-sub">${sub}</div>`;
  }

  function h5map(h) {
    return `<div class="mapbox" style="height:${h}px">
      <svg viewBox="0 0 400 240" preserveAspectRatio="none">
        <rect width="400" height="240" fill="#EDEEE4"/>
        <g stroke="#DADCCB" stroke-width=".6">
          ${Array.from({ length: 13 }, (_, i) => `<line x1="${i * 32}" y1="0" x2="${i * 32}" y2="240"/>`).join("")}
          ${Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${i * 30}" x2="400" y2="${i * 30}"/>`).join("")}
        </g>
        <path d="M-10,150 C70,132 130,176 210,158 S330,128 410,168" stroke="#E5E0CE" stroke-width="16" fill="none"/>
        <path d="M300,-10 C296,60 330,110 306,250" stroke="#CFE0DC" stroke-width="22" fill="none"/>
      </svg>
      ${[[24, 32], [52, 26, 1], [74, 40], [40, 68], [82, 74]].map((p) => `<div class="pin ${p[2] ? "big" : ""}" style="left:${p[0]}%;top:${p[1]}%"></div>`).join("")}
      <div class="maptip" style="left:52%;top:26%">3 号点位 · 待抓捕 2</div>
    </div>`;
  }

  /* ---------- 首页 ---------- */
  function home() {
    const soon = D.animals.filter((a) => a.status !== "已领养").slice(0, 3);
    return `${hero("19:36", '今天有 <em>3</em> 只<br><span class="hl">等着被带走</span>', "抓捕窗口 19:00—22:00 · 距最近点位 400m")}
      <div class="band" style="margin:14px 0">
        <div class="cell"><div class="k">待抓捕</div><div class="v lime">12</div></div>
        <div class="cell"><div class="k">已绝育</div><div class="v">87</div></div>
        <div class="cell"><div class="k">覆盖率</div><div class="v lime">68%</div></div>
      </div>
      ${h5map(160)}
      <div class="between" style="margin:16px 0 10px">
        <b style="font-size:15px">附近待处理</b>
        <span class="mono" style="font-size:11px;color:var(--ash)">按距离</span>
      </div>
      ${soon.map((a) => `<div class="h5-card" style="margin-bottom:10px" data-open="${a.id}">
        <img src="${a.photo}" alt="">
        <div style="flex:1;min-width:0">
          <div class="mono" style="font-size:12px">${a.id}</div>
          <div style="font-weight:700;margin:3px 0">${a.coat} · ${a.sex} · ${a.ear === "—" ? "未剪耳" : "剪耳" + a.ear}</div>
          <div class="row" style="gap:6px">
            <span class="chip lime" style="font-size:11px">${a.status}</span>
            <span class="mono" style="font-size:10px;color:var(--ash)">${a.colony.split(" · ")[0]}</span>
          </div>
        </div>
        ${/逾期/.test(a.last) ? '<span class="stamp">逾期</span>' : ""}
      </div>`).join("")}
      <button class="btn solid block" style="height:50px;font-size:16px;margin-top:14px" data-go="report">上报一条线索</button>
      <div class="aicard" style="margin-top:14px" data-go="qa">
        <div class="tag">AI</div>
        <div class="body"><b>问一句就行</b>：捡到小猫先做什么？绝育后几天能放归？
          <div class="mono" style="font-size:11px;color:var(--ash);margin-top:6px">知识库回答 · 带出处 →</div></div>
      </div>
    </div>`;
  }

  /* ---------- 上报 / AI 建档 ---------- */
  let captured = false;
  function report() {
    const a = D.animals[0];
    return `<div class="h5-top">
      <span class="wordmark" style="font-size:26px">TN<span class="r">R</span></span>
      <div class="right">02 / 03<br>上报线索</div></div>
      <div class="h5-body">
        <div class="viewfinder">
          <img src="${a.photo}" alt="">
          <div class="brk tl"></div><div class="brk tr"></div><div class="brk bl"></div><div class="brk br"></div>
          <div class="fratio">左耳特写 · 1x</div>
        </div>
        <div class="row" style="justify-content:space-between;margin-top:12px">
          <button class="btn ghost sm" data-go="home">取消</button>
          <button class="btn solid" style="height:44px;padding:0 26px" id="shutter">拍照</button>
          <button class="btn ghost sm" id="manual">手动填</button>
        </div>
        <div id="draft">${draftCard()}</div>
      </div>`;
  }

  function draftCard() {
    return `<div class="aidraft">
      <div class="lh"><b>AI 草稿</b><span class="mono" style="font-size:11px;color:var(--ash)">deepseek-chat · 1.2s</span></div>
      <div class="grid">
        <div class="cell"><div class="k">物种</div><div class="v"><span class="dot" style="background:var(--lime)"></span>猫</div></div>
        <div class="cell"><div class="k">毛色</div><div class="v"><span class="dot" style="background:var(--lime)"></span>橘白</div></div>
        <div class="cell low"><div class="k">剪耳</div><div class="v"><span class="dot" style="background:var(--orange)"></span>疑似左耳</div></div>
        <div class="cell low"><div class="k">体况</div><div class="v"><span class="dot" style="background:var(--orange)"></span>偏瘦</div></div>
      </div>
      <div style="padding:10px 12px;border-top:1px solid var(--line-soft);display:flex;justify-content:space-between;align-items:center">
        <span class="mono" style="font-size:11px;color:var(--orange-d)">待补充：体重</span>
        <span class="mono" style="font-size:11px;color:var(--ash)">4 项已填 / 7 项</span>
      </div>
    </div>
    <div class="row" style="margin-top:14px;gap:10px">
      <button class="btn solid" style="flex:1;height:46px" id="confirm">确认建档</button>
      <button class="btn ghost" style="flex:1;height:46px" id="redo">重新拍</button>
    </div>
    <div style="text-align:center;margin-top:14px"><span class="stamp lg">待审核</span></div>
    <div class="h5-sub" style="text-align:center;margin-top:12px">照片仅用于档案，不公开</div>`;
  }

  /* ---------- 档案详情 ---------- */
  function record(id) {
    const a = D.animals.find((x) => x.id === id) || D.animals[0];
    return `<div style="background:var(--forest);color:var(--paper);padding:14px 18px;display:flex;align-items:center;justify-content:space-between">
      <span class="wordmark on-dark" style="font-size:24px;color:var(--paper)">TN<span class="r">R</span></span>
      <span class="mono" style="font-size:20px;color:var(--lime);letter-spacing:-.5px">${a.id}</span></div>
      <div class="h5-body">
        <div class="tape" style="margin-top:6px">
          <img src="${a.photo}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border:1px solid var(--line)">
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);margin-top:14px;border-top:1px solid var(--line);border-bottom:1px solid var(--line)">
          ${[["性别", a.sex], ["估龄", a.age], ["体重", a.weight], ["剪耳", a.ear]].map((f) => `
            <div style="padding:10px 6px;border-right:1px solid var(--line-soft)">
              <div class="mono" style="font-size:10px;color:var(--ash)">${f[0]}</div>
              <div class="mono" style="font-size:15px;font-weight:700;margin-top:2px">${f[1]}</div></div>`).join("")}
        </div>
        <div class="tl" style="margin-top:18px">
          ${a.timeline.map((t) => `<div class="tl-item ${t.st === "done" ? "done" : "todo"}">
            <div class="tl-date">${t.d}</div><div class="tl-txt" style="font-size:15px">${t.t}</div>
            <div class="tl-sub">${t.s}</div></div>`).join("")}
        </div>
        ${/逾期/.test(a.last) ? '<div style="text-align:right;margin-top:-34px"><span class="stamp lg">逾期</span></div>' : ""}
        <button class="btn solid block" style="height:48px;margin-top:8px" data-go="report">登记回访</button>
        <button class="btn ghost block" style="height:44px;margin-top:8px" data-share>分享档案</button>
        <div class="h5-sub" style="text-align:center;margin-top:14px">档案最后更新 10:20</div>
      </div>`;
  }

  /* ---------- 领养 ---------- */
  function adopt() {
    const list = D.animals.filter((a) => a.status === "已领养" || a.status === "已放归" || a.status === "在院").slice(0, 3);
    return `${hero("领养", '带一只回家', "已绝育 · 已免疫 · 已体检")}
      ${list.map((a, i) => `<div class="h5-card" style="margin-bottom:12px">
        <img src="${a.photo}" alt="">
        <div style="flex:1;min-width:0">
          <div class="mono" style="font-size:12px">${a.id}</div>
          <div style="font-weight:700;margin:3px 0">${a.coat} · ${a.sex} · ${a.age}</div>
          <div class="mono" style="font-size:10px;color:var(--ash)">${a.colony}</div>
        </div>
        <button class="btn sm solid" data-apply="${i}">申请</button>
      </div>`).join("")}
      <div class="aicard" style="margin-top:6px">
        <div class="tag">AI</div>
        <div class="body"><b>押金 ¥200</b>，回访满约原路退回；退养按协议扣 50%。
          <div class="mono" style="font-size:11px;color:var(--ash);margin-top:4px">支付宝沙箱 · 可当场退</div></div>
      </div>
    </div>`;
  }

  /* ---------- 知识问答 ---------- */
  const KB = [
    { q: ["小猫", "奶猫", "捡到", "幼猫"], a: "先别急着洗澡：①纸箱+旧毛巾保温，②喂宠物羊奶粉（不要牛奶），③2 小时内送医院看脐带与体温。体温低于 36℃ 不能喂食。", src: "KB-012 幼猫急救 · 更新 2026-09" },
    { q: ["绝育", "几天", "放归"], a: "公猫术后 1—3 天、母猫 3—7 天可放归，前提是：进食正常、伤口干燥、无渗血。放归前系统会强制核验四项，差一项不允许提交。", src: "KB-021 术后观察标准 · 更新 2026-10" },
    { q: ["tnr", "TNR", "是什么"], a: "TNR = 抓捕（Trap）—绝育（Neuter）—放归（Return）。核心是剪耳标记 + 原址放回，用减少新生个体来控制种群，比扑杀更可持续。", src: "KB-001 TNR 基础 · 更新 2026-08" },
    { q: ["疫苗", "三聯", "三联"], a: "猫三联首年 2 剂，间隔 21 天；之后每年加强。绝育当天可同步接种第一剂，第二剂到期前系统会提前 7 天提醒。", src: "KB-030 免疫程序 · 更新 2026-10" }
  ];
  let chat = [{ me: false, t: "我是 TNR 小助手，问我就行：捡到小猫怎么办、绝育后几天放归、疫苗怎么打。回答都会标出处。", src: "知识库 v1.0" }];

  function qa() {
    return `<div class="h5-top">
      <span class="wordmark" style="font-size:26px">TN<span class="r">R</span></span>
      <div class="right">知识问答<br>带出处的回答</div></div>
      <div class="h5-body">
        <div class="chat" id="chat">
          ${chat.map((m) => `<div class="msg ${m.me ? "me" : ""}">${m.t}
            ${m.src ? `<span class="src">来源：${m.src}</span>` : ""}</div>`).join("")}
        </div>
        <div class="row" style="margin-top:16px;gap:8px">
          <input id="q" placeholder="问点什么…" style="flex:1;height:44px;border:1px solid var(--line);padding:0 12px;background:#fff">
          <button class="btn solid" style="height:44px" id="send">发送</button>
        </div>
        <div class="row" style="flex-wrap:wrap;gap:8px;margin-top:12px">
          ${["捡到小猫先做什么", "绝育后几天能放归", "TNR 是什么"].map((s) => `<span class="chip line" data-ask="${s}" style="cursor:pointer">${s}</span>`).join("")}
        </div>
      </div>`;
  }

  function answer(text) {
    const hit = KB.find((k) => k.q.some((w) => text.includes(w)));
    return hit || { a: "这个问题我得查一下知识库。你可以换个说法，或者直接问“捡到小猫怎么办”“绝育后几天放归”。", src: "未命中 · 已记录待补充" };
  }

  /* ---------- 我的 ---------- */
  function me() {
    return `<div class="h5-top">
      <span class="wordmark" style="font-size:26px">TN<span class="r">R</span></span>
      <div class="right">我的</div></div>
      <div class="h5-body">
        <div class="h5-card">
          <div style="width:56px;height:56px;background:var(--forest);color:var(--paper);display:grid;place-items:center;font-family:var(--mono);font-size:18px">王</div>
          <div><div style="font-weight:700;font-size:16px">王芳</div>
            <div class="mono" style="font-size:11px;color:var(--ash)">志愿者 · 3 号点位</div></div>
        </div>
        <div style="margin-top:16px" class="card">
          <div class="card-head"><h3>我的上报</h3><span class="mono" style="font-size:11px">2 条</span></div>
          <div class="card-body" style="padding:0">
            <div class="between" style="padding:12px 14px;border-bottom:1px solid var(--line-soft)">
              <div><div class="mono" style="font-size:12px">L-2026-0212</div>
                <div style="font-size:13px;margin-top:3px">橘白 · 左耳缺口</div></div>
              <span class="stamp">待审核</span></div>
            <div class="between" style="padding:12px 14px">
              <div><div class="mono" style="font-size:12px">L-2026-0208</div>
                <div style="font-size:13px;margin-top:3px">黑白 · 已合并到 0136</div></div>
              <span class="chip lime">已建档案</span></div>
          </div>
        </div>
        <div class="card" style="margin-top:14px">
          <div class="card-head"><h3>我领养的</h3></div>
          <div class="card-body" style="font-size:13px;line-height:1.9">
            <div class="between"><span>TNR-2026-0132 虎斑</span><span class="chip">回访中</span></div>
            <div class="mono" style="font-size:11px;color:var(--ash);margin-top:6px">下次回访 07-12 · 押金 ¥200 已付</div>
          </div>
        </div>
        <div class="card" style="margin-top:14px">
          <div class="card-head"><h3>更多</h3></div>
          <div class="card-body" style="padding:0">
            <div class="between" style="padding:12px 14px;border-bottom:1px solid var(--line-soft)"><span>志愿者报名</span><span class="link" data-toast="报名表已打开（原型）">填写 →</span></div>
            <div class="between" style="padding:12px 14px;border-bottom:1px solid var(--line-soft)"><span>知识问答</span><span class="link" data-go="qa">去问 →</span></div>
            <div class="between" style="padding:12px 14px"><span>隐私与数据</span><span class="link" data-toast="仅用于档案，不公开">说明 →</span></div>
          </div>
        </div>
      </div>`;
  }

  /* ---------- 路由 ---------- */
  const PAGES = { home, report, record, adopt, qa, me };

  function render() {
    const h = (location.hash || "#/home").replace(/^#\/?/, "");
    const [name, arg] = h.split("/");
    const fn = PAGES[name] || home;
    view.innerHTML = fn(arg);
    bind();
    const tab = { home: "home", report: "report", adopt: "adopt", qa: "me", me: "me" }[name] || "home";
    $$(".h5-tabbar a").forEach((a) => a.classList.toggle("on", a.dataset.tab === tab));
    window.scrollTo(0, 0);
  }

  function bind() {
    $$("[data-go]").forEach((el) => el.onclick = () => { location.hash = "#/" + el.dataset.go; });
    $$("[data-open]").forEach((el) => el.onclick = () => { location.hash = "#/record/" + el.dataset.open; });
    $$("[data-toast]").forEach((el) => el.onclick = () => toast(el.dataset.toast));
    $$("[data-share]").forEach((el) => el.onclick = () => toast("已复制档案链接（原型）"));

    const shutter = $("#shutter");
    if (shutter) shutter.onclick = () => {
      const d = $("#draft");
      d.innerHTML = '<div class="aidraft" style="padding:14px"><div class="skeleton" style="width:70%"></div><div class="skeleton" style="width:50%"></div><div class="mono" style="font-size:11px;color:var(--ash);margin-top:6px">AI 正在识别…</div></div>';
      setTimeout(() => { d.innerHTML = draftCard(); bind(); toast("识别完成，4 项有把握，2 项要你确认"); }, 900);
    };
    const manual = $("#manual");
    if (manual) manual.onclick = () => { $("#draft").innerHTML = draftCard(); bind(); };

    const confirm = $("#confirm");
    if (confirm) confirm.onclick = () => {
      toast("已提交 · 等待后台审核");
      setTimeout(() => { location.hash = "#/record/TNR-2026-0137"; }, 600);
    };
    const redo = $("#redo");
    if (redo) redo.onclick = () => { $("#draft").innerHTML = ""; toast("请重新拍照", false); };

    $$("[data-apply]").forEach((el) => el.onclick = () => {
      const sheet = $("#sheet");
      sheet.innerHTML = `<div style="padding:18px">
        <div class="between"><b style="font-size:17px">领养申请</b><span class="link" data-close-sheet>关闭</span></div>
        <div class="field" style="margin-top:14px"><label>居住情况</label><select><option>自有住房 · 已封窗</option><option>合租 · 未封窗</option><option>学生宿舍</option></select></div>
        <div class="field" style="margin-top:10px"><label>养宠经验</label><select><option>3 年以上</option><option>1—3 年</option><option>新手</option></select></div>
        <button class="btn solid block" style="height:48px;margin-top:16px" id="to-pay">下一步：支付押金 ¥200</button>
        <div class="h5-sub" style="text-align:center;margin-top:10px">支付宝沙箱 · 回访满约原路退回</div>
      </div>`;
      sheet.classList.add("on");
      bind();
      $("#to-pay").onclick = () => {
        sheet.innerHTML = `<div style="padding:18px;text-align:center">
          <div style="font-family:monospace;font-size:12px;color:var(--ash)">支付宝沙箱收银台</div>
          <div style="width:150px;height:150px;margin:16px auto;border:1px solid var(--line);background:#fff;
            background-image:repeating-linear-gradient(0deg,#141110 0 6px,transparent 6px 12px),repeating-linear-gradient(90deg,#141110 0 6px,transparent 6px 12px);
            background-blend-mode:multiply;opacity:.9"></div>
          <div class="mono" style="font-size:22px;font-weight:700">¥200.00</div>
          <div class="h5-sub">订单 202611050005</div>
          <button class="btn solid block" style="height:46px;margin-top:16px" id="paid">模拟支付成功</button>
          <div class="h5-sub" style="margin-top:10px">回调验签 + 订单号幂等，重复通知只入账一次</div>
        </div>`;
        bind();
        $("#paid").onclick = () => { sheet.classList.remove("on"); toast("支付成功 · 押金已入账，等待家访"); };
      };
    });
    $$("[data-close-sheet]").forEach((el) => el.onclick = () => $("#sheet").classList.remove("on"));

    // 问答
    const send = $("#send");
    if (send) send.onclick = () => {
      const q = $("#q");
      const text = (q.value || "").trim();
      if (!text) return;
      chat.push({ me: true, t: text });
      render();
      setTimeout(() => {
        const hit = answer(text);
        chat.push({ me: false, t: hit.a, src: hit.src });
        render();
      }, 700);
    };
    $$("[data-ask]").forEach((el) => el.onclick = () => {
      chat.push({ me: true, t: el.dataset.ask });
      render();
      setTimeout(() => {
        const hit = answer(el.dataset.ask);
        chat.push({ me: false, t: hit.a, src: hit.src });
        render();
      }, 700);
    });
  }

  window.addEventListener("hashchange", render);
  render();
})();
