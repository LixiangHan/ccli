# ccli - Claude Code Model Switcher

> ⚠️ **Warning**: This project is a **vibe coding experiment**. Built with MiniMax-M2.5 and GLM-5. Not thoroughly tested. Use at your own risk.

A CLI tool to manage and switch Claude Code models. Supports **both CLI and VS Code extension**.


## Installation

```bash
cd ccli
npm link
```

## Usage

```bash
# List all providers and models
ccli list

# Show current model
ccli current

# Switch to a model
ccli switch <model-id>

# Add a new model interactively
ccli add

# Remove a model
ccli remove <model-id>

# Add a new provider
ccli provider add

# Remove a provider and all its models
ccli provider remove <provider-name>
```

## Configuration

This tool updates both CLI and VS Code extension configurations:

- `~/.claude/model-switcher.json` - Stores your providers and models
- `~/.claude/settings.json` - Claude Code CLI configuration
- `~/Library/Application Support/Code/User/settings.json` - VS Code extension configuration

## Example

```
$ ccli list

Providers and Models:

Provider: 阿里云百炼
  Base URL: https://coding.dashscope.aliyuncs.com/apps/anthropic
    - MiniMax-M2.5 (MiniMax M2.5)
    - claude-sonnet-4-6 (Claude Sonnet 4.6)
```
