# Claude Model Switcher - 需求文档

## 1. 背景

Claude Code (`claude`) 使用 `~/.claude/settings.json` 文件配置模型连接信息。当前手动修改该文件切换模型体验不佳，需要一个 CLI 工具简化操作。

## 2. 目标

提供一个交互式 CLI 工具，用于管理 Claude Code 的模型配置，支持：
- 添加/删除/切换模型
- 对一个 provider 添加多个模型
- 查看当前可用 provider 和模型

## 3. 功能需求

### 3.1 配置存储

- 配置文件位置：`~/.claude/settings.json`（与 Claude Code 共用）
- 工具额外使用：`~/.claude/model-switcher.json` 存储 provider/model 元数据

```json
// ~/.claude/model-switcher.json 结构
{
  "providers": {
    "provider-name": {
      "base_url": "https://api.xxx.com",
      "auth_token": "sk-xxx",
      "models": [
        {
          "id": "claude-opus-4-6",
          "name": "Claude Opus 4.6"
        }
      ]
    }
  }
}
```

### 3.2 CLI 命令

| 命令 | 功能 |
|------|------|
| `ccli list` | 列出所有 provider 和模型 |
| `ccli add` | 交互式添加新模型 |
| `ccli switch <model-id>` | 切换到指定模型 |
| `ccli current` | 显示当前使用的模型 |
| `ccli remove <model-id>` | 删除指定模型 |
| `ccli provider add` | 交互式添加新 provider |
| `ccli provider remove <name>` | 删除 provider（同时删除其下所有模型） |

### 3.3 交互式添加模型流程

```
$ ccli add

? 选择 Provider:
  > provider-1
    provider-2
    + 添加新 Provider

? 输入模型 ID: claude-opus-4-6
? 输入模型显示名称 (可选): Claude Opus 4.6

✓ 模型添加成功
```

### 3.4 交互式添加 Provider 流程

```
$ ccli provider add

? 输入 Provider 名称: my-provider
? 输入 Base URL: https://api.anthropic.com
? 输入 Auth Token: sk-xxxxx

✓ Provider 添加成功
```

### 3.5 修改 settings.json

切换模型时，同时更新以下两个文件的配置：

**1. Claude Code 配置：`~/.claude/settings.json`**

```json
{
  "env": {
    "ANTHROPIC_BASE_URL": "<provider.base_url>",
    "ANTHROPIC_AUTH_TOKEN": "<provider.auth_token>",
    "ANTHROPIC_MODEL": "<model.id>",
    "API_TIMEOUT_MS": "3000000",
    "CLAUD_CODE_DISABLE_NONESSENTIAL_TRAFFIC": "1"
  },
  "enabledPlugins": {}
}
```

**2. VS Code 配置：`~/Library/Application Support/Code/User/settings.json`**

更新 `claudeCode.environmentVariables` 字段为数组形式：

```json
{
  "claudeCode.environmentVariables": [
    { "name": "ANTHROPIC_AUTH_TOKEN", "value": "<provider.auth_token>" },
    { "name": "ANTHROPIC_BASE_URL", "value": "<provider.base_url>" },
    { "name": "ANTHROPIC_MODEL", "value": "<model.id>" }
  ]
}
```

- 仅修改相关的环境变量字段
- 保留 `enabledPlugins` 和其他现有配置
- 保留 VS Code 的其他设置项

## 4. 非功能需求

- 最小依赖：仅使用 Node.js 内置模块或轻量库
- 错误处理：文件不存在时自动创建，字段缺失时补充
- 交互体验：使用 inquirer 或类似库提供友好的命令行交互

## 5. 验收标准

- [ ] `list` 命令正确显示所有 provider 和模型
- [ ] `add` 命令可交互式添加模型到已有/新 provider
- [ ] `switch` 命令正确更新 `~/.claude/settings.json`
- [ ] `switch` 命令同时更新 VS Code 的 `settings.json` 的 `claudeCode.environmentVariables` 字段
- [ ] `current` 命令显示当前激活的模型
- [ ] 支持对同一 provider 添加多个模型
- [ ] 删除 provider 时同时清理其下所有模型