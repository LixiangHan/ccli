# Claude Model Switcher Implementation Plan

> **For agentic workers:** REQUIRED Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan.

**Goal:** 构建一个交互式 CLI 工具 ccli，用于管理 Claude Code 的模型配置

**Architecture:** 使用 Node.js 构建，通过修改 ~/.claude/settings.json 和 VS Code settings.json 来切换模型

**Tech Stack:** Node.js, commander (CLI 框架), inquirer (交互式 prompts)

---

## 文件结构

```
ccli/
├── package.json
├── bin/
│   └── ccli.js          # 入口文件
├── src/
│   ├── index.js         # 主程序入口
│   ├── commands/
│   │   ├── list.js      # list 命令
│   │   ├── add.js       # add 命令
│   │   ├── switch.js    # switch 命令
│   │   ├── current.js   # current 命令
│   │   ├── remove.js    # remove 命令
│   │   └── provider.js  # provider 相关命令
│   ├── config/
│   │   ├── storage.js   # 模型配置存储
│   │   └── settings.js  # 读写 settings.json
│   └── utils/
│       └── vscode.js    # VS Code 配置工具
└── test/
    └── test.js
```

---

## Chunk 1: 项目初始化和基础配置

### Task 1: 创建项目结构和 package.json

**Files:**
- Create: `package.json`

```json
{
  "name": "ccli",
  "version": "1.0.0",
  "description": "CLI tool to switch Claude Code models",
  "main": "src/index.js",
  "bin": {
    "ccli": "./bin/ccli.js"
  },
  "scripts": {
    "test": "node test/test.js"
  },
  "dependencies": {
    "commander": "^12.0.0",
    "inquirer": "^9.2.0",
    "chalk": "^5.3.0"
  }
}
```

- [ ] **Step 2: Create bin/ccli.js entry point**

```javascript
#!/usr/bin/env node

import { Command } from 'commander';
import listCommand from '../src/commands/list.js';
import addCommand from '../src/commands/add.js';
import switchCommand from '../src/commands/switch.js';
import currentCommand from '../src/commands/current.js';
import removeCommand from '../src/commands/remove.js';
import providerCommand from '../src/commands/provider.js';

const program = new Command();

program
  .name('ccli')
  .description('CLI tool to switch Claude Code models')
  .version('1.0.0');

program.command('list', { isDefault: false }).description('List all providers and models').action(listCommand);
program.command('add').description('Add a new model interactively').action(addCommand);
program.command('switch <model-id>').description('Switch to a specific model').action(switchCommand);
program.command('current').description('Show current model').action(currentCommand);
program.command('remove <model-id>').description('Remove a model').action(removeCommand);

const providerCmd = program.command('provider').description('Provider management');
providerCmd.command('add').description('Add a new provider').action(providerCommand.add);
providerCmd.command('remove <name>').description('Remove a provider').action(providerCommand.remove);

program.parse();
```

- [ ] **Step 3: Create src/config/storage.js**

```javascript
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CONFIG_DIR = path.join(process.env.HOME, '.claude');
const MODEL_CONFIG_FILE = path.join(CONFIG_DIR, 'model-switcher.json');

function ensureConfigDir() {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }
}

function loadConfig() {
  ensureConfigDir();
  if (!fs.existsSync(MODEL_CONFIG_FILE)) {
    return { providers: {} };
  }
  return JSON.parse(fs.readFileSync(MODEL_CONFIG_FILE, 'utf-8'));
}

function saveConfig(config) {
  ensureConfigDir();
  fs.writeFileSync(MODEL_CONFIG_FILE, JSON.stringify(config, null, 2));
}

export function getConfig() {
  return loadConfig();
}

export function saveConfigWrapper(config) {
  saveConfig(config);
}

export function getProviders() {
  const config = loadConfig();
  return config.providers || {};
}

export function addProvider(name, baseUrl, authToken) {
  const config = loadConfig();
  if (!config.providers) {
    config.providers = {};
  }
  config.providers[name] = {
    base_url: baseUrl,
    auth_token: authToken,
    models: []
  };
  saveConfig(config);
  return config.providers[name];
}

export function addModel(providerName, modelId, modelName) {
  const config = loadConfig();
  if (!config.providers[providerName]) {
    throw new Error(`Provider ${providerName} not found`);
  }
  if (!config.providers[providerName].models) {
    config.providers[providerName].models = [];
  }
  config.providers[providerName].models.push({
    id: modelId,
    name: modelName || modelId
  });
  saveConfig(config);
}

export function removeModel(modelId) {
  const config = loadConfig();
  for (const providerName in config.providers) {
    const models = config.providers[providerName].models || [];
    const index = models.findIndex(m => m.id === modelId);
    if (index !== -1) {
      models.splice(index, 1);
      saveConfig(config);
      return true;
    }
  }
  return false;
}

export function removeProvider(providerName) {
  const config = loadConfig();
  if (config.providers[providerName]) {
    delete config.providers[providerName];
    saveConfig(config);
    return true;
  }
  return false;
}

export function getModelById(modelId) {
  const config = loadConfig();
  for (const providerName in config.providers) {
    const models = config.providers[providerName].models || [];
    const model = models.find(m => m.id === modelId);
    if (model) {
      return {
        model,
        provider: config.providers[providerName],
        providerName
      };
    }
  }
  return null;
}

export default {
  getConfig,
  getProviders,
  addProvider,
  addModel,
  removeModel,
  removeProvider,
  getModelById
};
```

- [ ] **Step 4: Commit**

---

## Chunk 2: Claude Code 和 VS Code 配置工具

### Task 2: 创建配置读写模块

**Files:**
- Create: `src/config/settings.js`

```javascript
import fs from 'fs';
import path from 'path';

const CLAUDE_SETTINGS_FILE = path.join(process.env.HOME, '.claude', 'settings.json');

function ensureSettingsFile() {
  if (!fs.existsSync(CLAUDE_SETTINGS_FILE)) {
    const defaultSettings = {
      env: {
        API_TIMEOUT_MS: '3000000',
        CLAUD_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1'
      },
      enabledPlugins: {}
    };
    fs.writeFileSync(CLAUDE_SETTINGS_FILE, JSON.stringify(defaultSettings, null, 2));
  }
}

export function loadSettings() {
  ensureSettingsFile();
  return JSON.parse(fs.readFileSync(CLAUDE_SETTINGS_FILE, 'utf-8'));
}

export function saveSettings(settings) {
  fs.writeFileSync(CLAUDE_SETTINGS_FILE, JSON.stringify(settings, null, 2));
}

export function updateEnvVars(baseUrl, authToken, model) {
  const settings = loadSettings();
  if (!settings.env) {
    settings.env = {};
  }
  settings.env.ANTHROPIC_BASE_URL = baseUrl;
  settings.env.ANTHROPIC_AUTH_TOKEN = authToken;
  settings.env.ANTHROPIC_MODEL = model;
  settings.env.API_TIMEOUT_MS = '3000000';
  settings.env.CLAUD_CODE_DISABLE_NONESSENTIAL_TRAFFIC = '1';
  saveSettings(settings);
}

export default {
  loadSettings,
  saveSettings,
  updateEnvVars
};
```

- [ ] **Step 2: Create src/utils/vscode.js**

```javascript
import fs from 'fs';
import path from 'path';

const VSCODE_SETTINGS_FILE = path.join(
  process.env.HOME,
  'Library/Application Support/Code/User/settings.json'
);

export function loadVsCodeSettings() {
  if (!fs.existsSync(VSCODE_SETTINGS_FILE)) {
    return {};
  }
  return JSON.parse(fs.readFileSync(VSCODE_SETTINGS_FILE, 'utf-8'));
}

export function saveVsCodeSettings(settings) {
  fs.writeFileSync(VSCODE_SETTINGS_FILE, JSON.stringify(settings, null, 2));
}

export function updateVsCodeEnvVars(baseUrl, authToken, model) {
  const settings = loadVsCodeSettings();

  const envVars = [
    { name: 'ANTHROPIC_AUTH_TOKEN', value: authToken },
    { name: 'ANTHROPIC_BASE_URL', value: baseUrl },
    { name: 'ANTHROPIC_MODEL', value: model }
  ];

  settings['claudeCode.environmentVariables'] = envVars;
  saveVsCodeSettings(settings);
}

export default {
  loadVsCodeSettings,
  saveVsCodeSettings,
  updateVsCodeEnvVars
};
```

- [ ] **Step 3: Commit**

---

## Chunk 3: 实现命令

### Task 3: 实现 list 命令

**Files:**
- Create: `src/commands/list.js`

```javascript
import { getProviders } from '../config/storage.js';
import chalk from 'chalk';

export default function listCommand() {
  const providers = getProviders();
  const providerNames = Object.keys(providers);

  if (providerNames.length === 0) {
    console.log(chalk.yellow('No providers configured. Run "ccli add" to add a model.'));
    return;
  }

  console.log(chalk.bold('\nProviders and Models:\n'));

  for (const name of providerNames) {
    const provider = providers[name];
    console.log(chalk.cyan(`Provider: ${name}`));
    console.log(`  Base URL: ${provider.base_url}`);

    if (provider.models && provider.models.length > 0) {
      for (const model of provider.models) {
        console.log(`    - ${model.id}${model.name !== model.id ? ` (${model.name})` : ''}`);
      }
    } else {
      console.log(chalk.gray('    (no models)'));
    }
    console.log();
  }
}
```

### Task 4: 实现 current 命令

**Files:**
- Create: `src/commands/current.js`

```javascript
import { loadSettings } from '../config/settings.js';
import { getProviders } from '../config/storage.js';
import chalk from 'chalk';

export default function currentCommand() {
  const settings = loadSettings();
  const model = settings.env?.ANTHROPIC_MODEL;
  const baseUrl = settings.env?.ANTHROPIC_BASE_URL;

  if (!model) {
    console.log(chalk.yellow('No model currently configured.'));
    return;
  }

  // Find provider name from base URL
  const providers = getProviders();
  let providerName = 'unknown';
  for (const [name, provider] of Object.entries(providers)) {
    if (provider.base_url === baseUrl) {
      providerName = name;
      break;
    }
  }

  console.log(chalk.green('Current model:'));
  console.log(`  Provider: ${providerName}`);
  console.log(`  Model: ${model}`);
  console.log(`  Base URL: ${baseUrl}`);
}
```

### Task 5: 实现 add 命令

**Files:**
- Create: `src/commands/add.js`

```javascript
import inquirer from 'inquirer';
import { getProviders, addProvider, addModel } from '../config/storage.js';

export default async function addCommand() {
  const providers = getProviders();
  const providerNames = Object.keys(providers);

  const choices = [...providerNames];
  if (choices.length > 0) {
    choices.push(new inquirer.Separator());
  }
  choices.push('+ Add new Provider');

  const { provider } = await inquirer.prompt([
    {
      type: 'list',
      name: 'provider',
      message: 'Select Provider:',
      choices
    }
  ]);

  let providerName, baseUrl, authToken;

  if (provider === '+ Add new Provider') {
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'name',
        message: 'Provider name:',
        validate: (input) => input.trim() !== '' ? true : 'Name is required'
      },
      {
        type: 'input',
        name: 'baseUrl',
        message: 'Base URL:',
        validate: (input) => input.trim() !== '' ? true : 'Base URL is required'
      },
      {
        type: 'password',
        name: 'authToken',
        message: 'Auth Token:',
        validate: (input) => input.trim() !== '' ? true : 'Auth Token is required'
      }
    ]);

    providerName = answers.name;
    baseUrl = answers.baseUrl;
    authToken = answers.authToken;

    addProvider(providerName, baseUrl, authToken);
  } else {
    providerName = provider;
    baseUrl = providers[providerName].base_url;
    authToken = providers[providerName].auth_token;
  }

  const modelAnswers = await inquirer.prompt([
    {
      type: 'input',
      name: 'modelId',
      message: 'Model ID:',
      validate: (input) => input.trim() !== '' ? true : 'Model ID is required'
    },
    {
      type: 'input',
      name: 'modelName',
      message: 'Model display name (optional):'
    }
  ]);

  addModel(providerName, modelAnswers.modelId, modelAnswers.modelName);
  console.log(chalk.green('✓ Model added successfully'));
}
```

### Task 6: 实现 switch 命令

**Files:**
- Create: `src/commands/switch.js`

```javascript
import { getModelById } from '../config/storage.js';
import { updateEnvVars } from '../config/settings.js';
import { updateVsCodeEnvVars } from '../utils/vscode.js';
import chalk from 'chalk';

export default function switchCommand(modelId) {
  if (!modelId) {
    console.log(chalk.red('Error: Model ID is required'));
    console.log('Usage: ccli switch <model-id>');
    process.exit(1);
  }

  const result = getModelById(modelId);

  if (!result) {
    console.log(chalk.red(`Error: Model "${modelId}" not found`));
    console.log('Run "ccli list" to see available models.');
    process.exit(1);
  }

  const { model, provider, providerName } = result;

  // Update Claude Code settings
  updateEnvVars(provider.base_url, provider.auth_token, model.id);

  // Update VS Code settings
  updateVsCodeEnvVars(provider.base_url, provider.auth_token, model.id);

  console.log(chalk.green(`✓ Switched to model: ${model.id}`));
  console.log(`  Provider: ${providerName}`);
  console.log(chalk.gray('  (Updated both Claude Code and VS Code settings)'));
}
```

### Task 7: 实现 remove 命令

**Files:**
- Create: `src/commands/remove.js`

```javascript
import { removeModel } from '../config/storage.js';
import chalk from 'chalk';

export default function removeCommand(modelId) {
  if (!modelId) {
    console.log(chalk.red('Error: Model ID is required'));
    console.log('Usage: ccli remove <model-id>');
    process.exit(1);
  }

  const result = removeModel(modelId);

  if (result) {
    console.log(chalk.green(`✓ Model "${modelId}" removed`));
  } else {
    console.log(chalk.red(`Error: Model "${modelId}" not found`));
    process.exit(1);
  }
}
```

### Task 8: 实现 provider add/remove 命令

**Files:**
- Create: `src/commands/provider.js`

```javascript
import inquirer from 'inquirer';
import { addProvider, removeProvider, getProviders } from '../config/storage.js';
import chalk from 'chalk';

export const add = async function() {
  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'name',
      message: 'Provider name:',
      validate: (input) => input.trim() !== '' ? true : 'Name is required'
    },
    {
      type: 'input',
      name: 'baseUrl',
      message: 'Base URL:',
      validate: (input) => input.trim() !== '' ? true : 'Base URL is required'
    },
    {
      type: 'password',
      name: 'authToken',
      message: 'Auth Token:',
      validate: (input) => input.trim() !== '' ? true : 'Auth Token is required'
    }
  ]);

  addProvider(answers.name, answers.baseUrl, answers.authToken);
  console.log(chalk.green(`✓ Provider "${answers.name}" added`));
};

export const remove = function(providerName) {
  if (!providerName) {
    console.log(chalk.red('Error: Provider name is required'));
    console.log('Usage: ccli provider remove <name>');
    process.exit(1);
  }

  const providers = getProviders();
  if (!providers[providerName]) {
    console.log(chalk.red(`Error: Provider "${providerName}" not found`));
    process.exit(1);
  }

  removeProvider(providerName);
  console.log(chalk.green(`✓ Provider "${providerName}" and all its models removed`));
};

export default { add, remove };
```

- [ ] **Step 9: Commit**

---

## Chunk 4: 测试和安装

### Task 9: 测试命令

- [ ] **Step 1: Install dependencies**

```bash
npm install
```

- [ ] **Step 2: Test list command**

```bash
node bin/ccli.js list
```

- [ ] **Step 3: Test add provider**

```bash
node bin/ccli.js provider add
```

- [ ] **Step 4: Test add model**

```bash
node bin/ccli.js add
```

- [ ] **Step 5: Test switch**

```bash
node bin/ccli.js switch <model-id>
```

- [ ] **Step 6: Link and test globally**

```bash
npm link
ccli list
```

- [ ] **Step 7: Final commit**