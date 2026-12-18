# RA2 VM 手机运行器

[打开网页版](https://yuz940724-gif.github.io/ra2-vm-mobile/) · [English](README.md) · [开源许可](LICENSE)

这是基于 [RA2 VM](https://github.com/ra2-games/ra2/tree/fc4dd415628216e21e09e80d233ba228692b12dc) 的非官方浏览器运行器。仓库和发布页面都不含游戏本体、原版地图、音乐或美术。

## 手机怎么用

- **本站运行**　点「启动本地运行器」，将手机横过来，选择版本，导入自己合法拥有的游戏压缩包或完整目录。成功启动后进入单人游戏的遭遇战，选择地图、电脑对手和难度。电脑对手由导入的游戏提供。文件在浏览器内读取，缓存保留时可复用。清理站点数据、更换浏览器或使用无痕窗口后可能需要重新导入。
- **免导入试玩**　点「前往尤里的复仇」会新开第三方网站。该站独立运营，使用自己的资源、存储和使用条款。本站没有嵌入、转发或镜像该站的游戏资源。两个站点不共享缓存。

静态站点提供入口、浏览器虚拟机和开源依赖，不运行联机中继服务器。运行器仍处于试验阶段，兼容性受游戏版本、浏览器、可用空间和设备内存影响。

## 本地构建

准备较新的 Node.js、[package.json](package.json) 中所列版本的 pnpm，以及 Git、Python 3、Make、clang、lld 和带 `wasm32-unknown-unknown` 目标的 Rust。首次构建会取得固定版本的开源模拟器依赖，详见 [v86 构建说明](scripts/vm/README.md)。

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium --only-shell
pnpm run check
```

检查包括构建、依赖许可核对、运行器测试和浏览器手机模拟。仅构建页面可执行 `pnpm run build:site`。用 HTTPS 提供 `site/` 目录的内容。GitHub Pages 使用 `gh-pages` 分支，源码位于 `main`。请将个人游戏文件留在仓库外。

运行 `pnpm run dev` 后，可在另一个终端执行 `pnpm run test:browser:touch-ui` 和 `pnpm run test:browser:react-ui` 检查上游界面。手机模拟覆盖屏幕旋转、触控、文件选择、缓存隔离和返回入口。这些检查不包含商业游戏启动或实体手机对战。

## 来源与许可

2026-12-18 基于 ra2-games/ra2 的 `fc4dd415628216e21e09e80d233ba228692b12dc` 修改。新增手机入口、直达本地文件选择、适配子目录的图标和应用清单、独立缓存与静态发布检查。保留了运行器源码、控制协议、通信库及部分无需游戏文件的测试。未包含上游的游戏资源获取工具、发布工作流和截图。

项目代码使用 [GPL 第 3 版或更新版本](LICENSE)。参见[贡献者](CONTRIBUTORS.md)、[第三方许可](public/licenses/index.html)和 [7-Zip 源码材料](public/third-party/7z/README.txt)。游戏和商标归各自权利人所有。EA 未认可本项目，也不提供支持。
