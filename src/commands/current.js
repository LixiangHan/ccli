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