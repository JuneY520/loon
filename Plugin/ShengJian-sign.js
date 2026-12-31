/*
 * 声荐小助手 · 每日签到 + 小红花
 * 抓包确认（2026-12-31）：
 *  - 小红花：GET /napi/flower/time 为 true 时可领，POST /napi/flower/get 领取
 *  - 签到奖励：GET /napi/gift/remainGiftNum 查剩余次数，PUT /napi/gift 领取
 * Cookie（authorization）只保存在 Loon 本地，不写入 GitHub。
 * 每次领取前等待 35 秒模拟观看，避免间隔太短。
 */
const STORE_KEY = "ShengJian_Cookie_v1";
const BASE = "https://xcx.myinyun.com:4438";
const args = (typeof $argument === "object" && $argument) ? $argument : {};
const enableSign = args.EnableSign !== false;
const signCapture = args.SignCapture === true;
const WAIT_MS = 35000;

function header(headers, name) {
  if (!headers) return "";
  const t = name.toLowerCase();
  for (const k of Object.keys(headers)) if (k.toLowerCase() === t) return headers[k] || "";
  return "";
}
function notify(sub, content) { $notification.post("声荐小助手签到", sub, content); }

function capture() {
  if (!signCapture) return $done({});
  const auth = header($request.headers, "authorization");
  if (!auth) return $done({});
  let old = null;
  try { old = JSON.parse($persistentStore.read(STORE_KEY) || "null"); } catch (_) {}
  $persistentStore.write(JSON.stringify({ authorization: auth, userAgent: header($request.headers, "User-Agent"), referer: header($request.headers, "Referer"), capturedAt: Date.now() }), STORE_KEY);
  if (!old || old.authorization !== auth) notify("Cookie已保存", "每天自动签到领奖励和小红花，记得把抓取开关关掉。");
  $done({});
}

function req(cookie, method, path) {
  return new Promise(resolve => {
    const opt = {
      url: BASE + path,
      headers: {
        "content-type": "application/json",
        "authorization": cookie.authorization,
        "User-Agent": cookie.userAgent || "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.57 NetType/4G Language/zh_CN",
        "Referer": cookie.referer || "https://servicewechat.com/wxa25139b08fe6e2b6/23/page-frame.html"
      },
      timeout: 20000
    };
    const cb = (error, response, data) => {
      if (error) return resolve({ ok: false, message: String(error), json: null });
      let json = null;
      try { json = JSON.parse(data || "null"); } catch (_) {}
      resolve({ ok: response && response.status >= 200 && response.status < 300, status: response && response.status, json, raw: data });
    };
    if (method === "GET") $httpClient.get(opt, cb);
    else if (method === "PUT") $httpClient.put(Object.assign(opt, { body: "{}" }), cb);
    else $httpClient.post(Object.assign(opt, { body: "{}" }), cb);
  });
}

async function run() {
  if (!enableSign) return $done({});
  let cookie = null;
  try { cookie = JSON.parse($persistentStore.read(STORE_KEY) || "null"); } catch (_) {}
  if (!cookie || !cookie.authorization) {
    notify("还没有Cookie", "请打开抓取开关，进一次声荐小助手，抓到后关掉开关。");
    return $done({});
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const lines = [];

  // 小红花：可领时等待模拟观看后领取
  const ft = await req(cookie, "GET", "/napi/flower/time");
  if (ft.json === true) {
    await wait(WAIT_MS);
    const fg = await req(cookie, "POST", "/napi/flower/get");
    lines.push("小红花：" + (fg.json === true ? "领取成功" : "领取失败 " + (fg.raw || fg.message || "")));
  } else {
    lines.push("小红花：暂时不可领（可能已领或未到时间）");
  }

  // 签到奖励：按剩余次数逐个领取，每次间隔 35 秒
  const remain = await req(cookie, "GET", "/napi/gift/remainGiftNum");
  let n = remain.json && typeof remain.json.data === "number" ? remain.json.data : 0;
  if (n > 3) n = 3;
  if (!n) lines.push("签到奖励：今日已领完");
  for (let i = 0; i < n; i++) {
    await wait(WAIT_MS);
    const g = await req(cookie, "PUT", "/napi/gift");
    const name = g.json && g.json.data && g.json.data.prizeName;
    lines.push("签到奖励：" + (name ? "领取成功 " + name : "领取失败 " + ((g.json && g.json.msg) || g.raw || g.message || "")));
  }

  const detail = await req(cookie, "GET", "/napi/wx/getUserDetail");
  if (detail.json && typeof detail.json.flowerCount === "number") lines.push("当前小红花：" + detail.json.flowerCount);
  notify("领取结果", lines.join("\n"));
  $done({});
}

if (typeof $request !== "undefined") capture();
else run();
