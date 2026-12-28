# Loon 插件目录

这里统一存放复刻、适配和自制的 Loon 去广告插件，方便查找、导入和维护。

## 插件索引

| App | 插件文件 | Raw 地址 | 来源 / 作者 | 状态 |
| --- | --- | --- | --- | --- |
| 中国移动 | `ChinaMobile.lpx` | https://raw.githubusercontent.com/JuneY520/loon/main/Plugin/ChinaMobile.lpx | ccyykk666 / sooyaaabo / MaYIHEI | 已导入并启用，脚本已一并托管 |
| 中国联通 | `unicom.lpx` | https://raw.githubusercontent.com/JuneY520/loon/main/Plugin/unicom.lpx | Tag36，Loon 适配 | 已导入、启用并实测 |
| 火影忍者手游 | `HuoYingRenZhe.lpx` | https://raw.githubusercontent.com/JuneY520/loon/main/Plugin/HuoYingRenZhe.lpx | 自制，情报社抓包 | 情报社签到与阅读奖励，待导入实测 |
| 鸿星尔克 | `Erke.lpx` | https://raw.githubusercontent.com/JuneY520/loon/main/Plugin/Erke.lpx | Former-Years，修复过期签名 | 已导入启用，待抓取参数实测 |
| 酷安 | `KuAn.lpx` | https://raw.githubusercontent.com/JuneY520/loon/main/Plugin/KuAn.lpx | 原仓库文件 | 待整理 |
| 中国联通（旧版） | `10010.lpx` | https://raw.githubusercontent.com/JuneY520/loon/main/Plugin/10010.lpx | 原仓库文件 | 旧版，不要与 `unicom.lpx` 同时启用 |

## 配套脚本

脚本与插件放在同一个 `Plugin/` 文件夹，并使用相同前缀命名：

- `ChinaMobile.ads.js`：中国移动首页、搜索、通信、我的、消息、卡券与充值净化脚本
- `ChinaMobile-cookie.js`：中国移动 Cookie 获取脚本
- `unicom-ad-clean.js`：中国联通净化脚本
- `unicom_sign.js`：中国联通签到脚本
- `HuoYingRenZhe-sign.js`
- `Erke-sign.js`：火影忍者手游情报社签到与阅读奖励脚本

## 命名与维护约定

1. 所有插件和配套脚本统一放在 `Plugin/`，不再散落到仓库根目录。
2. 一个 App 只保留一个主插件，文件名使用清晰的英文名或拼音，例如 `ChinaMobile.lpx`、`KuAn.lpx`。
3. 配套脚本使用相同前缀：`<插件名>-<用途>.js`，例如 `unicom-ad-clean.js`。
4. 插件头部尽量补齐 `#!name`、`#!desc`、`#!author`、`#!homepage`、`#!icon`、`#!raw-url`、`#!date`、`#!tag` 和 `#!type`。
5. 复刻别人的插件时保留原作者和来源说明；脚本地址改到本仓库时，同步更新插件内的引用。
6. 新增或更新插件后，同步更新本索引的 App、文件、Raw 地址、来源和状态。
7. 已导入 Loon 的插件尽量保持 Raw 地址不变；必须改名或移动时，先导入新地址并启用，再删除旧地址，避免重复运行。
8. 同一 App 的新旧版本不要同时启用。

## 导入方式

复制索引中的 Raw 地址，在 Loon 中进入「配置 → 插件 → 右上角 + → 从链接导入」；也可以把 Raw 地址发给 Muse，由 Muse 通过 Loon MCP 导入、启用并验证。
