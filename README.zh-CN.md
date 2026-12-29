<div align="center">

# Git by Rail · 这一年，坐火车看

**把 GitHub 贡献图变成一列开过山湖的像素火车。**

52 节车厢 · 364 扇窗 · 一张会动的 SVG

[**在线制作**](https://kkm6744.github.io/git-by-rail/?lang=zh) · [每天自动更新](#每天自动更新) · [下载离线版](https://github.com/kkm6744/git-by-rail/releases/latest/download/git-by-rail.html) · [English](README.md)

[![月夜里，一列蒸汽火车开过石桥，窗灯根据模拟数据点亮](media/midnight.svg)](https://kkm6744.github.io/git-by-rail/?lang=zh)

</div>

一节车厢是一周，一扇窗是一天。越忙的日子，灯光越亮。桥边还有一只围着红围巾的小猫，等你发现。

**[领一张自己的 52 周车票](https://kkm6744.github.io/git-by-rail/?lang=zh&theme=aurora&strip=1)** · 导入记录，点选一周，再点「保存车票」。PNG 会显示这 52 周的日历、日期范围、活跃天数和最长连续天数。也可以先用示例试一张。

[![极光车票示例，活跃 227 天，最长连续 17 天](media/ticket.png)](https://kkm6744.github.io/git-by-rail/?lang=zh&theme=aurora&strip=1)

**送朋友一趟火车旅行。** [试乘极光快车](https://kkm6744.github.io/git-by-rail/?lang=zh&theme=aurora&speed=fast&strip=1)，选好风景后点「分享演示」。链接只保留风景、速度和日历开关。即使你导入了自己的记录，朋友打开时看到的也是模拟数据。

**想留一张静态图？** [打开极光版](https://kkm6744.github.io/git-by-rail/?lang=zh&theme=aurora&strip=1)，在时刻表里点选一周，等那节车厢停在桥上，点「PNG」。换个风景也能停在同一周。「下载 SVG」仍会保存整段动画。

## 做一列自己的火车

1. [打开网页](https://kkm6744.github.io/git-by-rail/?lang=zh)，选一种风景。点下方时刻表里的任意一周，火车就会停在那节车厢。
2. 点击 **导入活动**。在本地 Git 仓库里运行 `git log --format=%as` 并粘贴输出的日期。也可以切到 **GitHub 贡献图**，打开自己的公开日历，按 Ctrl / ⌘ + S 保存为 HTML，再拖入网页。
3. 点击 **下载 SVG**，把 `git-by-rail.svg` 和 `README.md` 放在同一个目录，在 README 里加上这一行。

```md
[![我的年度列车](./git-by-rail.svg)](https://kkm6744.github.io/git-by-rail/?lang=zh)
```

浏览器在本机处理导入内容。[离线版](https://github.com/kkm6744/git-by-rail/releases/latest/download/git-by-rail.html)只有一个 HTML 文件，下载后双击打开即可。导出的动画不需要脚本、外部字体或图床。

| [晴山](https://kkm6744.github.io/git-by-rail/?lang=zh&theme=alpine) | [落日](https://kkm6744.github.io/git-by-rail/?lang=zh&theme=ember) |
| --- | --- |
| ![晴山](media/alpine.svg) | ![落日](media/ember.svg) |

### 想一眼看到全年？

点播放器的日历按钮，画面下方就会多出 52 周的灯光图。小指针会跟随开到桥中央的车厢。

[![极光和同步日历](media/aurora.svg)](https://kkm6744.github.io/git-by-rail/?lang=zh&theme=aurora&strip=1)

## 每天自动更新

在[在线工具的 README 面板](https://kkm6744.github.io/git-by-rail/?lang=zh#readme)下载工作流，或直接复制 [rail.yml](rail.yml)。把它放进与你的 GitHub 用户名同名的公开个人主页仓库，路径为 `.github/workflows/rail.yml`。

进入 **Actions → Git by Rail → Run workflow** 手动运行一次。等 `git-by-rail.svg` 出现后，粘贴上面的 Markdown。示例工作流计划在每天北京时间 12:17 检查更新，只有画面变化才会提交。需要启用 Actions，并允许工作流写入默认分支。无需个人访问令牌。

如果已经有工作流，在 Ubuntu 环境中准备好 Node.js 20 或更新版本，检出仓库后加入以下步骤。

```yaml
- uses: kkm6744/git-by-rail@ddf1dc08471c3789b8ab2f34fe4eb7ee414034b1 # v1.1.0
  with:
    theme: aurora
    speed: normal
    strip: 'true'
```

这一步只生成 `git-by-rail.svg`，提交和发布由外层工作流完成。默认读取仓库所有者的公开个人贡献图。组织仓库或需要指定其他用户时，请设置 `username`。

## 命令行

只需要 Node.js 20 或更新版本，无需安装依赖。

```sh
git clone https://github.com/kkm6744/git-by-rail.git
cd git-by-rail
node cli.mjs --demo > demo.svg
node cli.mjs --user octocat --theme ember --strip > profile.svg
node cli.mjs --demo --theme aurora --ticket > ticket.svg
git -C /path/to/repo log --format=%as | node cli.mjs --stdin --theme alpine > local.svg
```

| 参数 | 说明 |
| --- | --- |
| 数据来源四选一 | `--demo` 使用模拟数据，`--user 用户名` 在线读取公开贡献图，`--stdin` 接收日期，`--calendar` 从标准输入读取保存的贡献图 HTML |
| `--theme` | `midnight` 月夜（默认）、`alpine` 晴山、`ember` 落日、`aurora` 极光 |
| `--speed` | `slow` 每圈 120 秒、`normal` 每圈 80 秒（默认）、`fast` 每圈 52 秒 |
| `--strip` | 显示全年日历和同步指针 |
| `--ticket` | 导出带起止日期、同步日历、活跃天数、最长连续天数和活跃周数的车票 |
| `--still` | 静态首帧，配合 `--strip` 可以保留全年信息 |
| `--end 2025-12-31` | 指定日期输入模式的截止日，默认取 UTC 当天 |

## 数据和隐私

- 全年由四列各 13 节车厢的列车依次驶过。每节靠近车头的窗户代表本周第一天。日历每列从上到下读，列从左到右排列。
- GitHub 模式保留[公开贡献图](https://github.com/users/octocat/contributions)最后 364 个连续日期的五档亮度。网页结构可能变化，导入器会拒绝不完整的日历。完整但没有活动的日历可以正常生成夜车。
- 本地模式每行一个 `YYYY-MM-DD` 作者日期，同一天出现几次就计几次。零次不亮，其余按 `ceil(4 × log(1 + 当天次数) / log(1 + 峰值))` 分档。两种方式的统计口径不同。
- 在线工具在页面内处理文件。主动打开贡献图会跳转至 GitHub。命令行和 Action 在线读取公开日历时不携带登录凭证。车票会显示起止日期和活动统计。所有导出图的亮灯分布都能反映活动规律，图中不含用户名、提交说明和仓库名。请只分享你愿意公开的部分。
- README 中的动画全部使用固定种子生成的模拟数据。系统开启减少动态效果时，动画默认只显示首帧。

运行 `node --test` 测试，运行 `node tools/offline.mjs` 生成单文件离线编辑器。欢迎阅读[贡献指南](CONTRIBUTING.md)，画一条新的风景线。

[MIT 许可证](LICENSE) · [下载四景动图](https://github.com/kkm6744/git-by-rail/releases/latest/download/rail-tour.gif) · [提议新风景](https://github.com/kkm6744/git-by-rail/issues/new)
