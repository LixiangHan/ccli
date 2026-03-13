import fs from 'fs';
import path from 'path';

const CLAUDE_SETTINGS_FILE = path.join(process.env.HOME, '.claude', 'settings.json');

function ensureSettingsFile() {
  if (!fs.existsSync(CLAUDE_SETTINGS_FILE)) {
    const defaultSettings = {
      env: {
        ANTHROPIC_API_KEY: '',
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
  settings.env.ANTHROPIC_API_KEY = ''; // Required for third-party providers to bypass built-in validation
  settings.env.API_TIMEOUT_MS = '3000000';
  settings.env.CLAUD_CODE_DISABLE_NONESSENTIAL_TRAFFIC = '1';
  saveSettings(settings);
}

export default {
  loadSettings,
  saveSettings,
  updateEnvVars
};