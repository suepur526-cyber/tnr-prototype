/* 模拟数据 —— 全部虚构，与《需求确认单》字段口径一致 */
window.TNR = window.TNR || {};
window.TNR.D = (function () {
  const A = "../assets/animals/";
  const colonies = [
    { id: "C3", name: "3 号点位 · 阳光里", area: "西湖区 / 北山街道", keeper: "王芳", pop: 26, fixed: 18, pending: 2, follow: 2, lvl: "warn" },
    { id: "C1", name: "1 号点位 · 东风小区", area: "西湖区 / 北山街道", keeper: "张队", pop: 21, fixed: 18, pending: 1, follow: 0, lvl: "ok" },
    { id: "C2", name: "2 号点位 · 滨河公园", area: "西湖区 / 灵隐街道", keeper: "李萌", pop: 34, fixed: 19, pending: 5, follow: 1, lvl: "bad" },
    { id: "C4", name: "4 号点位 · 浙大后门", area: "西湖区 / 文新街道", keeper: "陈东", pop: 15, fixed: 12, pending: 1, follow: 0, lvl: "ok" },
    { id: "C5", name: "5 号点位 · 龙井村", area: "西湖区 / 西湖街道", keeper: "周敏", pop: 12, fixed: 7, pending: 3, follow: 1, lvl: "warn" }
  ];

  const animals = [
    {
      id: "TNR-2026-0137", species: "猫", coat: "橘白", sex: "母", age: "1.2 岁", weight: "3.4 kg",
      ear: "左", status: "待放归", colony: "3 号点位 · 阳光里", photo: A + "cat_orange.jpg",
      last: "06-15 术后观察 · 第 3 天", fixed: true, vaccine: "猫三联 1 剂",
      timeline: [
        { d: "06-11", t: "抓捕", s: "3 号点位 · 诱捕笼 19:40", st: "done" },
        { d: "06-12", t: "绝育 · 剪耳确认", s: "合作医院 康宁动物医院 · 侧切", st: "done" },
        { d: "06-12", t: "疫苗 猫三联 1 剂", s: "批号 20260512A", st: "done" },
        { d: "06-15", t: "术后观察 · 第 3 天", s: "进食正常，伤口干燥", st: "done" },
        { d: "06-18", t: "康复达标", s: "未登记", st: "todo" }
      ]
    },
    {
      id: "TNR-2026-0136", species: "猫", coat: "黑白", sex: "公", age: "2.0 岁", weight: "4.1 kg",
      ear: "右", status: "已放归", colony: "1 号点位 · 东风小区", photo: A + "cat_black.jpg",
      last: "06-24 目击 · 状态良好", fixed: true, vaccine: "猫三联 2 剂",
      timeline: [
        { d: "06-02", t: "抓捕", s: "1 号点位 · 网捕", st: "done" },
        { d: "06-03", t: "绝育 · 剪耳确认", s: "康宁动物医院", st: "done" },
        { d: "06-10", t: "放归 · 原址", s: "东风小区 3 号楼后", st: "done" },
        { d: "06-24", t: "回访 · 目击", s: "志愿者 李萌", st: "done" }
      ]
    },
    {
      id: "TNR-2026-0135", species: "猫", coat: "三花", sex: "母", age: "3.1 岁", weight: "3.8 kg",
      ear: "左", status: "已放归", colony: "2 号点位 · 滨河公园", photo: A + "cat_calico.jpg",
      last: "06-23 回访 · 逾期", fixed: true, vaccine: "猫三联 1 剂",
      timeline: [
        { d: "05-28", t: "抓捕", s: "2 号点位", st: "done" },
        { d: "05-29", t: "绝育 · 剪耳确认", s: "仁和动物医院", st: "done" },
        { d: "06-05", t: "放归 · 原址", s: "滨河公园东门", st: "done" },
        { d: "06-23", t: "回访 · 逾期 3 天", s: "未联系到志愿者", st: "todo" }
      ]
    },
    {
      id: "TNR-2026-0134", species: "猫", coat: "白", sex: "公", age: "0.8 岁", weight: "2.6 kg",
      ear: "—", status: "在院", colony: "4 号点位 · 浙大后门", photo: A + "cat_white.jpg",
      last: "06-16 手术排期", fixed: false, vaccine: "未接种",
      timeline: [
        { d: "06-14", t: "抓捕", s: "4 号点位", st: "done" },
        { d: "06-16", t: "入院 · 待手术", s: "仁和动物医院 床位 2", st: "done" },
        { d: "06-17", t: "绝育手术", s: "待执行", st: "todo" }
      ]
    },
    {
      id: "TNR-2026-0133", species: "猫", coat: "黑", sex: "母", age: "1.6 岁", weight: "3.2 kg",
      ear: "左", status: "待抓捕", colony: "5 号点位 · 龙井村", photo: A + "cat_grey.jpg",
      last: "06-20 目击 · 未抓捕", fixed: false, vaccine: "未接种",
      timeline: [
        { d: "06-18", t: "建档 · 公众上报", s: "线索 L-2026-0212", st: "done" },
        { d: "06-20", t: "抓捕失败 · 警觉", s: "放空 1 次", st: "todo" }
      ]
    },
    {
      id: "TNR-2026-0132", species: "猫", coat: "虎斑", sex: "母", age: "2.4 岁", weight: "3.6 kg",
      ear: "右", status: "已领养", colony: "1 号点位 · 东风小区", photo: A + "cat_tabby.jpg",
      last: "06-12 领养 · 押金已付", fixed: true, vaccine: "猫三联 2 剂",
      timeline: [
        { d: "05-12", t: "抓捕", s: "1 号点位", st: "done" },
        { d: "05-13", t: "绝育 · 剪耳确认", s: "康宁动物医院", st: "done" },
        { d: "05-30", t: "转可领养", s: "社会化良好", st: "done" },
        { d: "06-12", t: "领养 · 押金 ¥200", s: "领养人 周女士", st: "done" }
      ]
    },
    {
      id: "TNR-2026-0131", species: "猫", coat: "橘白", sex: "公", age: "0.6 岁", weight: "1.9 kg",
      ear: "—", status: "待抓捕", colony: "3 号点位 · 阳光里", photo: A + "cat_orange2.jpg",
      last: "06-19 首次目击", fixed: false, vaccine: "未接种",
      timeline: [{ d: "06-19", t: "建档 · 志愿者巡查", s: "体格偏瘦，怕人", st: "done" }]
    },
    {
      id: "TNR-2026-0130", species: "犬", coat: "棕黄", sex: "公", age: "3.0 岁", weight: "12.5 kg",
      ear: "—", status: "已放归", colony: "2 号点位 · 滨河公园", photo: A + "dog_mixed.jpg",
      last: "06-21 回访 · 存活", fixed: true, vaccine: "犬四联 + 狂犬",
      timeline: [
        { d: "05-20", t: "抓捕", s: "滨河公园西门", st: "done" },
        { d: "05-21", t: "绝育 · 剪耳不适用", s: "仁和动物医院", st: "done" },
        { d: "06-01", t: "放归 · 原址", s: "西门投喂点", st: "done" },
        { d: "06-21", t: "回访 · 存活", s: "体重 13.1 kg", st: "done" }
      ]
    }
  ];

  const tasks = [
    { id: "T-2026-0512", target: "5 号点位 · 待抓捕 3 只", time: "今天 19:00", who: "张队 / 王芳", gear: "诱捕笼 2 号、3 号", st: "进行中", tries: 1 },
    { id: "T-2026-0513", target: "9 号新点位 · 首轮排查", time: "今天 20:15", who: "陈东", gear: "运输笼 1 号", st: "待开始", tries: 0 },
    { id: "T-2026-0511", target: "3 号点位 · 复捕耳标缺失个体", time: "昨天 19:40", who: "李萌", gear: "诱捕笼 1 号", st: "已完成", tries: 2 },
    { id: "T-2026-0510", target: "2 号点位 · 3 只", time: "06-20 19:00", who: "张队", gear: "抄网、诱捕笼 4 号", st: "已完成", tries: 1 }
  ];

  const surgeries = [
    { id: "N-2026-0417", animal: "TNR-2026-0137", kind: "母猫侧切", hosp: "康宁动物医院", doctor: "刘医生", date: "06-12", ear: "左耳", vaccine: "猫三联 1 剂", cost: 320, st: "术后观察" },
    { id: "N-2026-0416", animal: "TNR-2026-0136", kind: "公猫", hosp: "康宁动物医院", doctor: "刘医生", date: "06-03", ear: "右耳", vaccine: "猫三联 2 剂", cost: 180, st: "已放归" },
    { id: "N-2026-0415", animal: "TNR-2026-0135", kind: "母猫正切", hosp: "仁和动物医院", doctor: "孙医生", date: "05-29", ear: "左耳", vaccine: "猫三联 1 剂", cost: 360, st: "已放归" },
    { id: "N-2026-0414", animal: "TNR-2026-0130", kind: "公犬", hosp: "仁和动物医院", doctor: "孙医生", date: "05-21", ear: "—", vaccine: "犬四联 + 狂犬", cost: 680, st: "已放归" }
  ];

  const followups = [
    { id: "F-2026-0231", animal: "TNR-2026-0135", round: "1 月回访", plan: "06-20", who: "李萌", st: "逾期", days: 3 },
    { id: "F-2026-0232", animal: "TNR-2026-0136", round: "1 月回访", plan: "06-10", who: "李萌", st: "已完成", days: 0 },
    { id: "F-2026-0233", animal: "TNR-2026-0130", round: "3 周回访", plan: "06-21", who: "陈东", st: "已完成", days: 0 },
    { id: "F-2026-0234", animal: "TNR-2026-0132", round: "领养后 1 月", plan: "07-12", who: "王芳", st: "待开始", days: 0 }
  ];

  const adoptions = [
    { id: "A-2026-0088", animal: "TNR-2026-0132", who: "周女士", house: "自有住房 · 已封窗", exp: "养猫 3 年", score: 92, risk: "无", st: "已领养", deposit: 200 },
    { id: "A-2026-0089", animal: "TNR-2026-0134", who: "刘先生", house: "合租 · 未封窗", exp: "新手", score: 61, risk: "未封窗、合租需室友同意", st: "待审核", deposit: 0 },
    { id: "A-2026-0090", animal: "TNR-2026-0131", who: "陈同学", house: "学生宿舍", exp: "无", score: 34, risk: "宿舍禁止养宠", st: "待审核", deposit: 0 }
  ];

  const orders = [
    { no: "202611050001", biz: "领养押金 · TNR-2026-0132", who: "周女士", amount: 20000, st: "已支付", ch: "支付宝沙箱", at: "11-05 10:22", trade: "2026110522001417" },
    { no: "202611050002", biz: "公益资助 · 3 号点位专项", who: "同城宠物用品店", amount: 500000, st: "已支付", ch: "支付宝沙箱", at: "11-05 11:04", trade: "2026110522001418" },
    { no: "202611050003", biz: "领养押金 · TNR-2026-0134", who: "刘先生", amount: 20000, st: "待支付", ch: "支付宝沙箱", at: "11-05 11:40", trade: "—" },
    { no: "202611050004", biz: "退款 · 退养 TNR-2026-0129", who: "赵先生", amount: 10000, st: "已退款", ch: "支付宝沙箱", at: "11-05 09:10", trade: "2026110422001398" }
  ];

  const messages = [
    { id: "M1", type: "回访到期", text: "TNR-2026-0135 的 1 月回访已逾期 3 天", at: "今天 08:00", st: "未读" },
    { id: "M2", type: "疫苗到期", text: "TNR-2026-0132 猫三联第 2 剂将于 11-12 到期", at: "今天 08:00", st: "未读" },
    { id: "M3", type: "抓捕待办", text: "T-2026-0512 5 号点位抓捕任务今晚 19:00", at: "昨天 20:10", st: "已读" },
    { id: "M4", type: "AI 待确认", text: "3 条 AI 建议等待人工确认（建档草稿 2、重复核查 1）", at: "昨天 18:22", st: "未读" }
  ];

  const aiLogs = [
    { at: "11-05 19:36", scene: "AI-01 建档助手", model: "deepseek-chat", ms: 1240, tok: 812, ok: true, used: true },
    { at: "11-05 19:12", scene: "AI-05 回访结构化", model: "deepseek-chat", ms: 980, tok: 604, ok: true, used: true },
    { at: "11-05 18:40", scene: "AI-02 重复档案核查", model: "deepseek-reasoner", ms: 4210, tok: 2180, ok: true, used: false },
    { at: "11-05 17:05", scene: "AI-08 数据问答", model: "deepseek-chat", ms: 1520, tok: 1120, ok: true, used: true },
    { at: "11-05 16:30", scene: "AI-04 放归解释", model: "deepseek-chat", ms: 1100, tok: 720, ok: true, used: true }
  ];

  const prompts = [
    { code: "AI-01", name: "建档助手", ver: "v1.4", model: "deepseek-chat", st: "启用", acc: "72%" },
    { code: "AI-02", name: "重复档案核查", ver: "v1.1", model: "deepseek-reasoner", st: "灰度 30%", acc: "81%" },
    { code: "AI-04", name: "放归解释", ver: "v1.0", model: "deepseek-chat", st: "启用", acc: "88%" },
    { code: "AI-05", name: "回访结构化", ver: "v1.2", model: "deepseek-chat", st: "启用", acc: "76%" }
  ];

  const stats = {
    dashboard: { created: 24, fixed: 19, released: 17, closure: 68 },
    trend: [12, 15, 13, 18, 21, 19, 22, 20, 24, 26, 23, 28]
  };

  return { colonies, animals, tasks, surgeries, followups, adoptions, orders, messages, aiLogs, prompts, stats };
})();
