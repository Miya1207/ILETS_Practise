# 七五备考台

个人备考用的静态网站，直接用 GitHub Pages 部署，不需要构建。

- 打开方式：Settings → Pages → Deploy from a branch → `main` / `(root)`
- 离线使用：下载整个仓库，双击 `index.html`
- 练习记录只保存在浏览器本地，可在“进度”页开启跨设备同步，或导出、导入备份
- 不要把 API 密钥写进代码或提交到仓库

| 位置 | 内容 |
|---|---|
| `content/l1–l3.js` | 三套原创听力（题目、答案、解析） |
| `content/r1–r3.js` | 三套原创阅读 |
| `content/writing.js`、`speaking.js` | 写作和口语课程、题库 |
| `content/vocab.js` | 词表，每行 `单词|释义|搭配` |
| `content/lexicon.js` | 雅思词库，选自开源词典 [ECDICT](https://github.com/skywind3000/ECDICT)（MIT 许可，见 `lexicon-LICENSE.txt`） |
| `content/examples.js` | 搭配（原创）与例句（部分原创，部分来自 [Tatoeba](https://tatoeba.org)，CC BY 2.0 FR，保留句子编号） |
| `vendor/` | 复习算法 [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs)（MIT） |
| `content/guide.js` | 规则说明与官方资源链接 |
| `content/method.js`、`js/lab.js` | 方法与研究依据、错题卡、辨音、朗读检测、摸底 |
| `js/ai.js` | 可选的 AI 连接（自动识别模型和接口格式） |
| `js/sync.js` | 跨设备同步：本机加密后存进用户自己的私密 Gist |
| `sw.js`、`manifest.webmanifest` | 添加到主屏幕、离线使用 |
| `js/plan.js` | 自适应计划 |
| `audio/` | 听力录音（Kokoro 语音合成） |

所有题目、文章、录音脚本和范文均为原创练习材料，不是考试真题。本项目与雅思主办方无关。
