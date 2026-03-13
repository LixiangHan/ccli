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