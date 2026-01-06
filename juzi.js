/**
 * @loon_uinfo_remove_point.js
 * 完全移除用户信息里的积分 / 等级 / 积分菜单
 */

let obj = JSON.parse($response.body);

// 容错：没有 data 直接返回
if (!obj || !obj.data) {
  $done({});
  return;
}

let d = obj.data;

// 1️⃣ 直接删除常见积分字段
[
  'point',
  'points',
  'score',
  'integral',
  'level',
  'vipLevel',
  'pointInfo',
  'pointService',
  'growth',
  'exp'
].forEach(k => {
  if (k in d) delete d[k];
});

// 2️⃣ 如果有菜单数组，移除“积分”项
if (Array.isArray(d.menus)) {
  d.menus = d.menus.filter(m =>
    !(
      m.type === 'point' ||
      m.key === 'point' ||
      m.code === 'point' ||
      m.title?.includes('积分')
    )
  );
}

// 3️⃣ 如果有 tab / entry / items 之类
['tabs', 'entries', 'items', 'list'].forEach(arr => {
  if (Array.isArray(d[arr])) {
    d[arr] = d[arr].filter(i =>
      !JSON.stringify(i).includes('积分')
    );
  }
});

obj.data = d;
$done({ body: JSON.stringify(obj) });