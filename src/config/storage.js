import fs from 'fs';
import path from 'path';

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