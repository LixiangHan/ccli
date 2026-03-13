import inquirer from 'inquirer';
import { getProviders, addProvider, addModel } from '../config/storage.js';
import chalk from 'chalk';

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