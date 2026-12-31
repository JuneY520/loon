/*
 * 火影忍者手游 · 情报社签到
 * 抓包确认：POST ulinkact.game.qq.com/app/7335/1824be56cbeb29e7/index.php
 * route=Index/taskLotteryNow，index=sign / readArticle
 * Cookie只保存在 Loon 本地持久化存储，不写入 GitHub。
 */
const STORE_KEY = "HuoYingRenZhe_QingBaoShe_Credential_v1";
const BASE = "https://ulinkact.game.qq.com/app/7335/1824be56cbeb29e7/index.php";
function endpoint(route){return BASE+"?route="+route+"&iActId=8265&sAppId=ULINK-AKKJ-784060&game=hyrz&eas_url=http%3A%2F%2Fwechatmini.qq.com%2F-%2F-%2F&eas_refer=http%3A%2F%2Fwechatmini.qq.com%2F-%2F-%2F&e_code=0";}
const args = (typeof $argument === "object" && $argument) ? $argument : {};
const enableSign = args.EnableSign !== false;
const enableReadArticle = args.EnableReadArticle !== false;
const signCapture = args.SignCapture !== false;

function header(headers, name) {
  if (!headers) return "";
  const target = name.toLowerCase();
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === target) return headers[key] || "";
  }
  return "";
}

function parseForm(body) {
  const out = {};
  String(body || "").split("&").forEach(pair => {
    if (!pair) return;
    const i = pair.indexOf("=");
    const k = i >= 0 ? pair.slice(0, i) : pair;
    const v = i >= 0 ? pair.slice(i + 1) : "";
    try { out[decodeURIComponent(k)] = decodeURIComponent(v.replace(/\+/g, " ")); }
    catch (_) { out[k] = v; }
  });
  return out;
}

function formEncode(obj) {
  return Object.keys(obj).map(k => encodeURIComponent(k) + "=" + encodeURIComponent(obj[k])).join("&");
}

function notify(subtitle, content) {
  $notification.post("火影忍者 · 情报社签到", subtitle, content);
}

function capture() {
  if (!signCapture) return $done({});
  const form = parseForm($request.body);
  const cookie = header($request.headers, "Cookie");
  if (!cookie || !form.g_tk || !form.roleId) return $done({});

  const credential = {
    cookie,
    g_tk: form.g_tk,
    area: form.area || "2",
    platId: form.platId || "1",
    partition: form.partition || "",
    roleId: form.roleId,
    userAgent: header($request.headers, "User-Agent"),
    referer: header($request.headers, "Referer"),
    hostSign: header($request.headers, "x-wechat-hostsign"),
    capturedAt: Date.now()
  };

  let old = null;
  try { old = JSON.parse($persistentStore.read(STORE_KEY) || "null"); } catch (_) {}
  const changed = !old || old.cookie !== credential.cookie || old.g_tk !== credential.g_tk || old.roleId !== credential.roleId;
  $persistentStore.write(JSON.stringify(credential), STORE_KEY);
  if (changed) notify("Cookie已保存", "每天 08:20 自动领取情报社签到与阅读奖励。");
  $done({});
}

function request(credential, route, extra) {
  return new Promise(resolve => {
    const headers = {
      "Content-Type": "application/x-www-form-urlencoded",
      "Accept": "*/*",
      "Accept-Language": "zh-CN,zh-Hans;q=0.9",
      "Cookie": credential.cookie,
      "User-Agent": credential.userAgent || "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.57(0x18003921) NetType/4G Language/zh_CN",
      "Referer": credential.referer || "https://servicewechat.com/wxc47b57c32a7fe64b/246/page-frame.html"
    };
    if (credential.hostSign) headers["x-wechat-hostsign"] = credential.hostSign;

    $httpClient.post({
      url: endpoint(route),
      headers,
      body: formEncode(Object.assign({}, extra || {}, {
        area: credential.area,
        platId: credential.platId,
        partition: credential.partition,
        roleId: credential.roleId,
        iActId: "8265",
        sAppId: "ULINK-AKKJ-784060",
        g_tk: credential.g_tk
      })),
      timeout: 20000
    }, (error, response, data) => {
      if (error) return resolve({ ok: false, message: String(error), json: null });
      let json = null;
      try { json = JSON.parse(data || "{}"); } catch (_) {}
      const message = json && (json.sMsg || json.msg) ? (json.sMsg || json.msg) : ("HTTP " + (response && response.status));
      resolve({ ok: !!json && Number(json.iRet) === 0, message, json });
    });
  });
}

function amsRequest(credential, flowId) {
  // 福利站「每日签到」走腾讯 AMS：活动 576370，状态流程 1083547，签到流程 1083576
  const m = String(credential.cookie || "").match(/(?:^|;\s*)openid=([^;]+)/);
  const openId = credential.openId || (m ? decodeURIComponent(m[1]) : "");
  return new Promise(resolve => {
    const headers = {
      "Content-Type": "application/x-www-form-urlencoded",
      "Accept": "*/*",
      "Accept-Language": "zh-CN,zh-Hans;q=0.9",
      "Cookie": credential.cookie,
      "User-Agent": credential.userAgent || "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.57(0x18003921) NetType/4G Language/zh_CN",
      "Referer": credential.referer || "https://servicewechat.com/wxc47b57c32a7fe64b/246/page-frame.html"
    };
    if (credential.hostSign) headers["x-wechat-hostsign"] = credential.hostSign;
    $httpClient.post({
      url: "https://x8m8.ams.game.qq.com/ams/ame/amesvr?ameVersion=0.3&sServiceType=hyrz&iActivityId=576370&game=hyrz&eas_url=http%3A%2F%2Fwechatmini.qq.com%2F-%2F-%2F&eas_refer=http%3A%2F%2Fwechatmini.qq.com%2F-%2F-%2F&e_code=0",
      headers,
      body: formEncode({ iActivityId: "576370", iFlowId: flowId, g_tk: credential.g_tk, sOpenid: openId, openId }),
      timeout: 20000
    }, (error, response, data) => {
      if (error) return resolve({ ok: false, message: String(error), json: null });
      let json = null;
      try { json = JSON.parse(data || "{}"); } catch (_) {}
      const jd = json && json.modRet && json.modRet.jData;
      resolve({ ok: !!(jd && String(jd.iRet) === "0"), message: (jd && jd.sMsg) || ("HTTP " + (response && response.status)), json, jData: jd || {} });
    });
  });
}

async function run() {
  if (!enableSign && !enableReadArticle) return $done({});
  let credential = null;
  try { credential = JSON.parse($persistentStore.read(STORE_KEY) || "null"); } catch (_) {}
  if (!credential || !credential.cookie || !credential.g_tk || !credential.roleId) {
    notify("还没有Cookie", "请打开一次火影忍者情报社福利页，让插件抓取签到Cookie。");
    return $done({});
  }

  const wait = ms => new Promise(r => setTimeout(r, ms));
  const DELAY = 1500; // 每做一个任务延迟等待，避免请求太密
  const dailyResults = [];
  // 0) 福利站每日签到（AMS）：先查状态，未签才签
  if (enableSign) {
    const st = await amsRequest(credential, "1083547");
    await wait(DELAY);
    if (String(st.jData.openid_jf_everyDay) === "1") {
      dailyResults.push({ name: "每日签到", ok: true, message: "今日已签到" });
    } else {
      const r = await amsRequest(credential, "1083576");
      const gifts = r.jData.gift_list && r.jData.gift_list.sPackageName;
      dailyResults.push({ name: "每日签到", ok: r.ok, message: r.ok ? ("签到成功" + (gifts ? "：" + gifts : "")) : r.message });
      await wait(DELAY);
    }
  }
  // 1) 模拟打开福利页并逐个上报到访类任务完成
  await request(credential, "Index/init", {});
  const visitTasks = ["sign", "dynamicArticle", "goldHelper", "scrollRecord", "actCalendar", "wallpaper", "ninja", "guestInfo", "readArticle"];
  for (const idx of visitTasks) {
    await request(credential, "Index/taskDone", { index: idx });
    await wait(DELAY);
  }
  // 2) 点赞 3 次：取推荐帖子逐个点赞
  const rec = await request(credential, "UgcNext/homePageRecommendArticleInfo", { page: "1", nextTagOffset: "0" });
  let ids = [];
  try {
    const list = rec.json.jData.recommendInfo || [];
    list.forEach(it => { (it.articleIds || []).forEach(id => ids.push(id)); });
  } catch (_) {}
  for (const id of ids.slice(0, 3)) {
    await request(credential, "User/doLike", { contentId: id, op: "1", contentType: "ugc_article" });
    await wait(DELAY);
  }
  if (ids.length) { await request(credential, "Ugc/articleDetail", { contentId: ids[0], qOrderBy: "order" }); await wait(DELAY); }
  // 3) 查任务列表，领取所有已完成可领的活跃任务
  const info = await request(credential, "Welfare/getTodayActInfo", {});
  const list = (info.json && info.json.jData && info.json.jData.integralTaskList) || [];
  let tasks = list.filter(t => t.leftQual > 0 && t.curDone >= t.target && t.index !== "phone")
                  .map(t => ({ index: t.index, name: t.name }));
  if (!enableSign) tasks = tasks.filter(t => t.index !== "sign");
  if (!enableReadArticle) tasks = tasks.filter(t => t.index !== "readArticle");
  const results = [];
  for (const task of tasks) {
    const r = await request(credential, "Index/taskLotteryNow", { index: task.index });
    results.push({ name: task.name, ok: r.ok, message: r.message });
    await wait(DELAY);
  }
  // 4) 领取活跃度宝箱（40/60/100 档）
  const info2 = await request(credential, "Welfare/getTodayActInfo", {});
  const jd = (info2.json && info2.json.jData) || {};
  const chests = (jd.task || []).filter(t => t.leftQual > 0 && jd.actIntegral >= t.target);
  for (const c of chests) {
    const r = await request(credential, "Welfare/getTodayActGiftNow", { index: String(c.index) });
    results.push({ name: "宝箱" + c.target + "档(" + c.name + ")", ok: r.ok, message: r.message });
    await wait(DELAY);
  }
  if (!results.length) results.push({ name: "活跃任务", ok: true, message: "暂无可领取（可能已全部领完）" });
  const all = dailyResults.concat(results);
  const lines = all.map(r => r.name + "：" + r.message);
  const allOk = all.every(r => r.ok);
  notify(allOk ? "领取完成" : "领取结果", lines.join("\n"));
  $done({});
}

if (typeof $request !== "undefined" && $request && $request.url) capture();
else run();
