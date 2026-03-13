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