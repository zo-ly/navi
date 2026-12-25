# navi

导航页：Next.js（Pages Router）+ Tailwind + SCSS Modules。书签和搜索引擎选择只存在浏览器 localStorage。

## 验证

```bash
npm run lint
npm run build   # 自带类型检查
npm test        # Playwright，跑的是上一步的 standalone 产物，改完代码要先重新 build
```

`npm test` 用本机安装的 Chrome。外部请求全部拦截，新增用例也不要依赖真实的第三方接口。

## 部署

- Vercel：推送 main 自动部署。
- zoly.cc（自托管，成都）：推送 main **不会**更新。要在 vps-infra 手动跑 `sync-images`（target=navi），再合并它开的 PR。
- 自托管机器连不上 DuckDuckGo 和 google.com，服务端要请求的外部接口先确认大陆可达。

## 依赖升级

- Dependabot 每月开一次 npm 升级 PR，小版本和补丁在 CI 全过后自动合并（`ci.yml` 的 `auto-merge`）；大版本和 GitHub Actions 的升级要人工合并。
- 测试是自动合并的唯一关口：新增功能或修 bug 时要补对应用例。
- eslint、typescript、sass 停在旧的大版本是因为上游还不支持，原因写在 `.github/dependabot.yml` 的 `ignore` 里。
