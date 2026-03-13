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