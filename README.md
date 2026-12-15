# Zelia's Space

潜之越的纸艺地图与个人作品集。纯静态 HTML、CSS、原生 ES Modules 和 Three.js，不需要安装 npm 包、数据库、密钥或联网字体。

## 本地预览

在解压目录的终端执行以下命令，然后访问 http://127.0.0.1:8176/ 。ES Modules 需要 HTTP 环境，直接双击 HTML 可能被浏览器拦截。

```powershell
python -m http.server 8176 --bind 127.0.0.1
```

## 发布

将部署包解压后的 index.html、projects.html、style.css、projects.css、assets 和 js 放在 GitHub Pages 发布目录的根层级，保留原相对路径。仓库中启用 Pages 并选择对应分支与目录。无需构建。地域照片仅供造型参考，不属于发布文件。

## 内容与代码

- index.html 和 style.css 负责地图界面、开场标签、明信片与移动端布局。
- js/paper.js 负责卡纸材质、裁片、折面、树木和网格合并。
- js/architecture.js 负责按地域照片提炼的建筑造型。校徽、站徽和建筑为简化示意。
- js/places.js 负责西湖、雷峰塔、桥、亭和公用地标注册。
- js/extra.js 负责小组件、蓝花楹、轨道和立体字。组件截图使用示例数据，原应用和个人数据不随站点发布。
- js/walk.js 根据路程计算落脚点、摆臂和身体起伏。
- js/world.js 负责路线、各站布景、小人、信箱与三个可交互项目。
- js/map.js 负责 Three.js 镜头、折页、行走、拾取、音效和站点状态。
- js/data.js 保存地图明信片。projects.html 独立保存完整简历和案例文本，方便搜索引擎及关闭脚本的访客阅读。更新成果数字时同步修改两处。
- projects.css 和 js/projects.js 负责作品集排版、分类、照片切换与返回地图。
- assets 目录保留 Three.js r171、Great Vibes、Cormorant Garamond 对应的许可文件。

## 访问与操作

首次从 index.html 进入会播放约 3 秒的欢迎画面。刷新页面会清空站点与折页进度并重播开场。仅从作品集返回时在同一标签页内恢复抵达的站点和展开进度，跳过欢迎画面并缓慢推近。地图需要 WebGL 2。拖动平移，右键或 Shift 拖动旋转，滚轮或双指缩放。使用小地图、路面箭头或方向键切换站点，点击信箱或按回车阅读。右上角音效初始静音。操作系统开启减少动态效果后跳过开场与折叠过渡。

[销售报价](https://zeliaqian.github.io/projects.html#quote) · [异常监测](https://zeliaqian.github.io/projects.html#monitor) · [能效诊断](https://zeliaqian.github.io/projects.html#energy) · [个人小组件](https://zeliaqian.github.io/projects.html#widgets)
