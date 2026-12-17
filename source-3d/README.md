# 个人博客片头

首次无锚点访问首页时显示片头。进入或跳过后，同一会话不再自动显示。页脚可以重播。不支持 WebGL 2 或开启减少动态效果时，显示静态封面；没有 JavaScript 时直接显示首页。各文章链接不受片头影响。

Three.js 的可审阅场景源码为 `scene.mjs`，浏览器只在片头可用时加载预打包文件。更新依赖或场景后，运行：

```sh
npm ci
{ printf '/*\n'; cat node_modules/three/LICENSE; printf '\n*/\n'; } > ../js/notebook.bundle.js
./node_modules/.bin/esbuild scene.mjs --bundle --minify --format=iife --global-name=NotebookIntro >> ../js/notebook.bundle.js
```

依赖许可已附在打包文件头部。片头不使用外部图片、字体或运行时 CDN。
