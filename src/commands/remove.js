import { removeModel, getProviders } from '../config/storage.js';
import { loadSettings } from '../config/settings.js';
import { updateEnvVars } from '../config/settings.js';
import { updateVsCodeEnvVars } from '../utils/vscode.js';
import chalk from 'chalk';

function getAllModels() {
  const providers = getProviders();
  const models = [];
  for (const [providerName, provider] of Object.entries(providers)) {
    for (const model of provider.models || []) {
      models.push({ ...model, providerName, provider });
    }
  }
  return models;
}

function autoSwitchToLastModel() {
  const models = getAllModels();
  if (models.length === 1) {
    const lastModel = models[0];
    updateEnvVars(lastModel.provider.base_url, lastModel.provider.auth_token, lastModel.id);
    updateVsCodeEnvVars(lastModel.provider.base_url, lastModel.provider.auth_token, lastModel.id);
    console.log(chalk.yellow(`→ Auto-switched to remaining model: ${lastModel.id}`));
    return true;
  }
  return false;
}

export default function removeCommand(modelId) {
  if (!modelId) {
    console.log(chalk.red('Error: Model ID is required'));
    console.log('Usage: ccli remove <model-id>');
    process.exit(1);
  }

  const currentSettings = loadSettings();
  const wasCurrentModel = currentSettings.env?.ANTHROPIC_MODEL === modelId;

  const result = removeModel(modelId);

  if (result) {
    console.log(chalk.green(`✓ Model "${modelId}" removed`));

    // If removed the current model and only one model remains, auto-switch
    if (wasCurrentModel) {
      autoSwitchToLastModel();
    }
  } else {
    console.log(chalk.red(`Error: Model "${modelId}" not found`));
    process.exit(1);
  }
}