import inquirer from 'inquirer';
import { addProvider, removeProvider, getProviders } from '../config/storage.js';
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

  const currentSettings = loadSettings();
  const currentBaseUrl = currentSettings.env?.ANTHROPIC_BASE_URL;
  const removedProvider = providers[providerName];

  removeProvider(providerName);
  console.log(chalk.green(`✓ Provider "${providerName}" and all its models removed`));

  // If removed provider was current and only one model remains, auto-switch
  if (removedProvider.base_url === currentBaseUrl) {
    autoSwitchToLastModel();
  }
};

export default { add, remove };