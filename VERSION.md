# 版本管理说明

## 版本号规则

本项目遵循 [语义化版本](https://semver.org/lang/zh-CN/) 规范：

```
主版本号.次版本号.修订号 (major.minor.patch)
```

- **主版本号 (major)**: 不兼容的 API 修改
- **次版本号 (minor)**: 向下兼容的功能性新增
- **修订号 (patch)**: 向下兼容的问题修正

## 发布命令

### 1. 修订版本（推荐用于 bug 修复）
```bash
pnpm run release:patch
# 或
npm run release:patch
```
例如: `1.0.0` → `1.0.1`

### 2. 次版本（用于新功能）
```bash
pnpm run release:minor
# 或
npm run release:minor
```
例如: `1.0.0` → `1.1.0`

### 3. 主版本（用于重大更新）
```bash
pnpm run release:major
# 或
npm run release:major
```
例如: `1.0.0` → `2.0.0`

### 4. 快捷发布（默认为 patch）
```bash
pnpm release
# 或
npm run release
```

## 工作流程

1. 开发完成后，根据更改类型选择对应的发布命令
2. 脚本会自动：
   - 增加版本号
   - 生成应用图标
   - 编译 TypeScript
   - 构建前端资源
   - 打包 Electron 应用
3. 打包完成的文件位于 `release/版本号/` 目录

## 示例

假设当前版本是 `1.0.0`：

```bash
# 修复了一个 bug
pnpm run release:patch  # → 1.0.1

# 添加了新功能
pnpm run release:minor  # → 1.1.0

# 进行了重大架构调整
pnpm run release:major  # → 2.0.0
```

## 注意事项

- 发布前请确保所有改动已提交到 Git
- 建议在发布后创建 Git tag 标记版本
- 版本号会自动更新到 package.json 和生成的安装包中

