/* ============================================================
   TNR · 公众服务端 H5 —— 按设计稿 1:1 还原（430 视口 / 1024 稿）
   ============================================================ */
(function () {
  const D = window.TNR.D;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const view = $("#view");

  const IMG = "../assets/img/";
  const ANI = "../assets/animals/";

  function toast(msg, ok) {
    const w = $(".toast-wrap");
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = (ok === false ? "" : '<span class="ok">✓ </span>') + msg;
    w.appendChild(el);
    setTimeout(() => el.remove(), 2500);
  }

  /* 顶部状态条（稿子里的 19:36 / 5G / 电量） */
  function statusbar(time) {
    return `<div class="sb">
      <span class="mono">${time}</span>
      <span class="sb-r"><span class="mono">5G</span><i class="bat"></i></span>
    </div>`;
  }

  /* 纸感地图 + 水滴定位 */
  function mapPlate(h, pins, tip) {
    return `<div class="mapimg" style="height:${h}px;background-image:url('${IMG}city_map.jpg')">
      ${pins.map((p) => `<i class="pin2 ${p[2] ? "lg" : ""}" style="left:${p[0]}%;top:${p[1]}%"></i>`).join("")}
      ${tip ? `<div class="maptip2" style="left:${tip[0]}%;top:${tip[1]}%">${tip[2]}</div>` : ""}
    </div>`;
  }

  /* ---------- A1 首页 ---------- */
  function home() {
    const soon = D.animals.filter((a) => a.status !== "已领养").slice(0, 2);
    return `
    ${statusbar("19:36")}
    <div class="h5-head">
      <span class="wordmark" style="font-size:38px">TN<span class="r">R</span></span>
      <span class="h5-head-r mono">西湖区 · 群护点 12</span>
    </div>
    <div class="h5-body">
      <h1 class="hero">今天有 <em>3</em> 只<br><span class="marker">等着被带走</span></h1>
      <div class="hero-sub mono">抓捕窗口 19:00—22:00 · 距最近点位 400m</div>

      <div class="band">
        <div class="cell"><div class="k">待抓捕</div><div class="v lime">12</div></div>
        <div class="cell"><div class="k">已绝育</div><div class="v">87</div></div>
        <div class="cell"><div class="k">覆盖率</div><div class="v lime">68%</div></div>
      </div>

      ${mapPlate(168, [[16, 30], [34, 56], [52, 22], [63, 62], [78, 34], [88, 70]], [52, 22, "3 号点位 · 待抓捕 2"])}

      <div class="sec-row"><b>附近待处理</b><span class="mono">按距离</span></div>

      ${soon.map((a) => `<div class="rec-card">
        <span class="punches"><i></i><i></i><i></i></span>
        <img src="${a.photo}" alt="">
        <div class="rec-main">
          <div class="mono rec-id">${a.id}</div>
          <div class="rec-t">${a.coat} · ${a.ear === "—" ? "未剪耳" : "剪耳" + a.ear}</div>
        </div>
        <div class="rec-right">
          <span class="chip lime">已建档</span>
          <span class="stamp">${a.status}</span>
        </div>
      </div>`).join("")}

      <div class="cta-row">
        <button class="btn solid big" data-go="report">上报一条线索</button>
        <button class="btn ghost big" data-toast="已打开全部点位（原型）">查看全部</button>
      </div>
      <div class="between" style="margin-top:12px">
        <span class="mono" style="font-size:11px;color:var(--ash)">想领养？</span>
        <span class="link" data-go="adopt">看可领养动物 →</span>
      </div>
    </div>`;
  }

  /* ---------- A2 上报（拍照 + AI 草稿） ---------- */
  function report() {
    return `
    ${statusbar("9:41")}
    <div class="h5-head">
      <span class="wordmark" style="font-size:38px">TN<span class="r">R</span></span>
      <span class="h5-head-r mono" style="font-size:18px;letter-spacing:1px">02 / 03</span>
    </div>
    <div class="vtab"><span class="mono">TNR · 护耳档案</span><i></i><i></i></div>
    <div class="h5-body" style="padding-left:44px">
      <div class="vfinder">
        <img src="${IMG}ear_closeup.jpg" alt="">
        <div class="grid-ov"></div>
        <i class="brk tl"></i><i class="brk tr"></i><i class="brk bl"></i><i class="brk br"></i>
        <div class="vlabel mono">左耳特写</div>
      </div>

      <div class="aidraft">
        <span class="ai-tab mono">AI</span>
        <div class="d-head"><b>AI 草稿</b><span class="mono">deepseek-chat</span></div>
        <div class="d-flex">
          <div class="d-grid">
            <div class="d-cell"><div class="k">物种</div><div class="v"><span class="dot lime"></span>猫</div></div>
            <div class="d-cell"><div class="k">毛色</div><div class="v"><span class="dot lime"></span>橘白</div></div>
            <div class="d-cell"><div class="k">剪耳</div><div class="v"><span class="dot lime"></span>疑似左耳</div></div>
            <div class="d-cell dash"><div class="k">体况</div><div class="v"><span class="dot lime"></span>偏瘦</div></div>
          </div>
          <div class="d-note">待补充：<br><b>体重</b></div>
        </div>
      </div>

      <div class="pill-row">
        <button class="btn pill" id="redo">重新拍</button>
        <button class="btn pill dark" id="shutter">手动填</button>
      </div>

      <div class="shutter-row">
        <button class="shutter" id="confirm" aria-label="确认建档"></button>
        <span class="stamp lg shutter-stamp">待审核</span>
      </div>
      <div class="shutter-cap">确认建档</div>

      <div class="h5-foot mono">照片仅用于档案，不公开</div>
    </div>`;
  }

  /* ---------- A3 档案详情 ---------- */
  function record(id) {
    const a = D.animals.find((x) => x.id === id) || D.animals[0];
    return `
    <div class="id-band">
      <span class="wordmark on-dark" style="font-size:32px;color:var(--paper)">TN<span class="r">R</span></span>
      <span class="id-code mono">${a.id}</span>
    </div>
    <div class="perf"></div>
    <div class="h5-body">
      <div class="photo-card">
        <span class="tape-top"></span>
        <span class="punches"><i></i><i></i><i></i><i></i></span>
        <img src="${a.photo}" alt="">
      </div>
      <div class="facts4">
        ${[["性别", a.sex], ["估龄", a.age], ["体重", a.weight], ["剪耳", a.ear]].map((f) => `
          <div><div class="k">${f[0]}</div><div class="v mono">${f[1]}</div></div>`).join("")}
      </div>
      <div class="tl2">
        ${a.timeline.map((t) => `<div class="tl2-i ${t.st === "done" ? "done" : "todo"}">
          <div class="d mono">${t.d}</div>
          <div class="t">${t.t}</div>
          <div class="s">${t.s}</div></div>`).join("")}
      </div>
      ${/逾期/.test(a.last) ? '<div class="overdue"><span class="stamp lg">逾期</span></div>' : ""}
      <div class="cta-row">
        <button class="btn solid" style="flex:1;height:46px" data-go="report">登记回访</button>
        <button class="btn ghost" style="flex:1;height:46px" data-share>分享档案</button>
      </div>
      <div class="h5-foot mono" style="text-align:left">档案最后更新 10:20</div>
    </div>`;
  }

  /* ---------- 领养 ---------- */
  function adopt() {
    const list = D.animals.filter((a) => ["已领养", "已放归", "在院"].includes(a.status)).slice(0, 3);
    return `${statusbar("19:36")}
    <div class="h5-head">
      <span class="wordmark" style="font-size:38px">TN<span class="r">R</span></span>
      <span class="h5-head-r mono">领养</span>
    </div>
    <div class="h5-body">
      <h1 class="hero" style="font-size:38px">带一只<br><span class="marker">回家</span></h1>
      <div class="hero-sub mono">已绝育 · 已免疫 · 已体检 · 押金 ¥200</div>
      ${list.map((a, i) => `<div class="rec-card" style="margin-top:10px">
        <span class="punches"><i></i><i></i><i></i></span>
        <img src="${a.photo}" alt="">
        <div class="rec-main"><div class="mono rec-id">${a.id}</div>
          <div class="rec-t">${a.coat} · ${a.sex} · ${a.age}</div></div>
        <button class="btn sm solid" data-apply="${i}">申请</button>
      </div>`).join("")}
      <div class="aicard" style="margin-top:14px"><div class="tag mono">AI</div>
        <div class="body"><b>押金 ¥200</b>，回访满约原路退回；退养按协议扣 50%。
          <div class="mono" style="font-size:11px;color:var(--ash);margin-top:4px">支付宝沙箱 · 可当场退</div></div>
      </div>
    </div>`;
  }

  /* ---------- 回访（公众侧的目击反馈） ---------- */
  function track() {
    return `${statusbar("19:36")}
    <div class="h5-head">
      <span class="wordmark" style="font-size:38px">TN<span class="r">R</span></span>
      <span class="h5-head-r mono">我的回访</span>
    </div>
    <div class="h5-body">
      <div class="sec-row" style="margin-top:4px"><b>待反馈</b><span class="mono">2 条</span></div>
      ${D.followups.slice(0, 2).map((f) => `<div class="rec-card">
        <span class="punches"><i></i><i></i><i></i></span>
        <img src="${ANI}cat_calico.jpg" alt="">
        <div class="rec-main"><div class="mono rec-id">${f.animal}</div>
          <div class="rec-t">${f.round} · 计划 ${f.plan}</div></div>
        <div class="rec-right">${f.st === "逾期" ? `<span class="stamp">逾期 ${f.days} 天</span>` : '<span class="chip lime">待开始</span>'}</div>
      </div>`).join("")}
      <button class="btn solid big" style="margin-top:14px" data-toast="已打开回访表单（原型）">写一条目击反馈</button>
      <div class="h5-foot mono" style="text-align:left">反馈会交给对应点位志愿者确认</div>
    </div>`;
  }

  /* ---------- 知识问答 ---------- */
  const KB = [
    { q: ["小猫", "奶猫", "捡到", "幼猫"], a: "先别急着洗澡：①纸箱+旧毛巾保温，②喂宠物羊奶粉（不要牛奶），③2 小时内送医院看脐带与体温。体温低于 36℃ 不能喂食。", src: "KB-012 幼猫急救 · 更新 2026-09" },
    { q: ["绝育", "几天", "放归"], a: "公猫术后 1—3 天、母猫 3—7 天可放归，前提是：进食正常、伤口干燥、无渗血。放归前系统会强制核验四项，差一项不允许提交。", src: "KB-021 术后观察标准 · 更新 2026-10" },
    { q: ["tnr", "TNR", "是什么"], a: "TNR = 抓捕（Trap）—绝育（Neuter）—放归（Return）。核心是剪耳标记 + 原址放回，用减少新生个体来控制种群，比扑杀更可持续。", src: "KB-001 TNR 基础 · 更新 2026-08" },
    { q: ["疫苗", "三联"], a: "猫三联首年 2 剂，间隔 21 天；之后每年加强。绝育当天可同步接种第一剂，第二剂到期前系统会提前 7 天提醒。", src: "KB-030 免疫程序 · 更新 2026-10" }
  ];
  let chat = [{ me: false, t: "我是 TNR 小助手，问我就行：捡到小猫怎么办、绝育后几天放归、疫苗怎么打。回答都会标出处。", src: "知识库 v1.0" }];

  function qa() {
    return `${statusbar("19:36")}
    <div class="h5-head">
      <span class="wordmark" style="font-size:38px">TN<span class="r">R</span></span>
      <span class="h5-head-r mono" style="text-align:right;line-height:1.4">知识问答<br>带出处</span>
    </div>
    <div class="h5-body">
      <div class="chat">
        ${chat.map((m) => `<div class="msg ${m.me ? "me" : ""}">${m.t}
          ${m.src ? `<span class="src">来源：${m.src}</span>` : ""}</div>`).join("")}
      </div>
      <div class="row" style="margin-top:14px;gap:8px">
        <input id="q" placeholder="问点什么…" class="mono" style="flex:1;height:44px;border:1px solid var(--line);padding:0 12px;background:#fff">
        <button class="btn solid" style="height:44px" id="send">发送</button>
      </div>
      <div class="row" style="flex-wrap:wrap;gap:8px;margin-top:10px">
        ${["捡到小猫先做什么", "绝育后几天能放归", "TNR 是什么"].map((s) => `<span class="chip line" data-ask="${s}" style="cursor:pointer">${s}</span>`).join("")}
      </div>
    </div>`;
  }

  function answer(text) {
    return KB.find((k) => k.q.some((w) => text.includes(w))) ||
      { a: "这个问题我得查一下知识库。换个说法试试，或者直接问“捡到小猫怎么办”“绝育后几天放归”。", src: "未命中 · 已记录待补充" };
  }

  /* ---------- 我的 ---------- */
  function me() {
    return `${statusbar("19:36")}
    <div class="h5-head">
      <span class="wordmark" style="font-size:38px">TN<span class="r">R</span></span>
      <span class="h5-head-r mono">我的</span>
    </div>
    <div class="h5-body">
      <div class="rec-card" style="padding:14px">
        <div class="avatar mono">王</div>
        <div class="rec-main"><div class="rec-t" style="font-size:16px">王芳</div>
          <div class="mono" style="font-size:11px;color:var(--ash)">志愿者 · 3 号点位</div></div>
        <span class="chip lime">已认证</span>
      </div>
      <div class="sec-row"><b>我的上报</b><span class="mono">2 条</span></div>
      <div class="card" style="padding:0">
        <div class="between" style="padding:12px 14px;border-bottom:1px solid var(--line-soft)">
          <div><div class="mono" style="font-size:12px">L-2026-0212</div>
            <div style="font-size:13px;margin-top:3px">橘白 · 左耳缺口</div></div>
          <span class="stamp">待审核</span>
        </div>
        <div class="between" style="padding:12px 14px">
          <div><div class="mono" style="font-size:12px">L-2026-0208</div>
            <div style="font-size:13px;margin-top:3px">黑白 · 已合并到 0136</div></div>
          <span class="chip lime">已建档案</span>
        </div>
      </div>
      <div class="sec-row"><b>更多</b></div>
      <div class="card" style="padding:0">
        <div class="between" style="padding:12px 14px;border-bottom:1px solid var(--line-soft)"><span>志愿者报名</span><span class="link" data-toast="报名表已打开（原型）">填写 →</span></div>
        <div class="between" style="padding:12px 14px;border-bottom:1px solid var(--line-soft)"><span>知识问答</span><span class="link" data-go="qa">去问 →</span></div>
        <div class="between" style="padding:12px 14px"><span>隐私与数据</span><span class="link" data-toast="仅用于档案，不公开">说明 →</span></div>
      </div>
    </div>`;
  }

  /* ---------- 路由 ---------- */
  const PAGES = { home, report, record, adopt, track, qa, me };

  function render() {
    const h = (location.hash || "#/home").replace(/^#\/?/, "");
    const [name, arg] = h.split("/");
    const fn = PAGES[name] || home;
    view.innerHTML = fn(arg);
    bind();
    const tab = { home: "home", report: "report", track: "track", adopt: "adopt", me: "me", qa: "me", record: "home" }[name] || "home";
    $$(".h5-tabbar a").forEach((a) => a.classList.toggle("on", a.dataset.tab === tab));
    window.scrollTo(0, 0);
  }

  function bind() {
    $$("[data-go]").forEach((el) => el.onclick = () => { location.hash = "#/" + el.dataset.go; });
    $$("[data-toast]").forEach((el) => el.onclick = () => toast(el.dataset.toast));
    $$("[data-share]").forEach((el) => el.onclick = () => toast("已复制档案链接（原型）"));
    $$("[data-open]").forEach((el) => el.onclick = () => { location.hash = "#/record/" + el.dataset.open; });

    const confirm = $("#confirm");
    if (confirm) confirm.onclick = () => {
      toast("已提交 · 等待后台审核");
      setTimeout(() => { location.hash = "#/record/TNR-2026-0137"; }, 700);
    };
    const shutter = $("#shutter");
    if (shutter) shutter.onclick = () => {
      const d = $(".aidraft");
      d.style.opacity = ".35";
      toast("AI 正在识别…", false);
      setTimeout(() => { d.style.opacity = "1"; toast("识别完成 · 4 项有把握，2 项要你确认"); }, 900);
    };
    const redo = $("#redo");
    if (redo) redo.onclick = () => toast("请重新拍照（原型）", false);

    $$("[data-apply]").forEach((el) => el.onclick = () => {
      const sheet = $("#sheet");
      sheet.innerHTML = `<div style="padding:18px">
        <div class="between"><b style="font-size:17px">领养申请</b><span class="link" data-close-sheet>关闭</span></div>
        <div class="field" style="margin-top:14px"><label>居住情况</label><select><option>自有住房 · 已封窗</option><option>合租 · 未封窗</option><option>学生宿舍</option></select></div>
        <div class="field" style="margin-top:10px"><label>养宠经验</label><select><option>3 年以上</option><option>1—3 年</option><option>新手</option></select></div>
        <button class="btn solid block" style="height:48px;margin-top:16px" id="to-pay">下一步：支付押金 ¥200</button>
        <div class="h5-foot mono">支付宝沙箱 · 回访满约原路退回</div>
      </div>`;
      sheet.classList.add("on");
      bind();
      $("#to-pay").onclick = () => {
        sheet.innerHTML = `<div style="padding:18px;text-align:center">
          <div class="mono" style="font-size:12px;color:var(--ash)">支付宝沙箱收银台</div>
          <div class="qr"></div>
          <div class="mono" style="font-size:22px;font-weight:700">¥200.00</div>
          <div class="h5-foot mono">订单 202611050005</div>
          <button class="btn solid block" style="height:46px;margin-top:14px" id="paid">模拟支付成功</button>
        </div>`;
        bind();
        $("#paid").onclick = () => { sheet.classList.remove("on"); toast("支付成功 · 押金已入账，等待家访"); };
      };
    });
    $$("[data-close-sheet]").forEach((el) => el.onclick = () => $("#sheet").classList.remove("on"));

    const send = $("#send");
    if (send) send.onclick = () => {
      const q = $("#q");
      const text = (q.value || "").trim();
      if (!text) return;
      chat.push({ me: true, t: text });
      render();
      setTimeout(() => { const h = answer(text); chat.push({ me: false, t: h.a, src: h.src }); render(); }, 650);
    };
    $$("[data-ask]").forEach((el) => el.onclick = () => {
      chat.push({ me: true, t: el.dataset.ask });
      render();
      setTimeout(() => { const h = answer(el.dataset.ask); chat.push({ me: false, t: h.a, src: h.src }); render(); }, 650);
    });
  }

  window.addEventListener("hashchange", render);
  render();
})();
