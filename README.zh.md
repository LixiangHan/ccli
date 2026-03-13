# ccli - Claude Code 模型切换工具

> ⚠️ **警告**: 这是一个 **vibe coding 实验项目**。使用 MiniMax-M2.5 和 GLM-5 构建。未经过充分测试，请自行承担风险。

一个用于管理 Claude Code 模型的 CLI 工具，支持 **CLI 版本和 VS Code 插件**。


## 安装

```bash
cd ccli
npm link
```

## 使用方法

```bash
# 列出所有 provider 和模型
ccli list

# 显示当前模型
ccli current

# 切换到指定模型
ccli switch <model-id>

# 交互式添加新模型
ccli add

# 删除模型
ccli remove <model-id>

# 添加新 provider
ccli provider add

# 删除 provider 及所有模型
ccli provider remove <provider-name>
```

## 配置说明

该工具会同时更新 CLI 和 VS Code 插件的配置：

- `~/.claude/model-switcher.json` - 存储你的 providers 和模型
- `~/.claude/settings.json` - Claude Code CLI 配置
- `~/Library/Application Support/Code/User/settings.json` - VS Code 插件配置

## 示例

```
$ ccli list

Providers and Models:

Provider: 阿里云百炼
  Base URL: https://coding.dashscope.aliyuncs.com/apps/anthropic
    - MiniMax-M2.5 (MiniMax M2.5)
    - claude-sonnet-4-6 (Claude Sonnet 4.6)
```
