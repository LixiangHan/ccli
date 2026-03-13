import fs from 'fs';
import path from 'path';

const VSCODE_SETTINGS_FILE = path.join(
  process.env.HOME,
  'Library/Application Support/Code/User/settings.json'
);

function parseJsonc(content) {
  try {
    // First try parsing as-is (VS Code might save valid JSON)
    return JSON.parse(content);
  } catch {
    // Remove line comments and trailing commas for JSONC parsing
    const cleaned = content
      .replace(/\/\/.*$/gm, '') // Remove line comments
      .replace(/,(\s*[\]}])/g, '$1'); // Remove trailing commas

    return JSON.parse(cleaned);
  }
}

export function loadVsCodeSettings() {
  if (!fs.existsSync(VSCODE_SETTINGS_FILE)) {
    return {};
  }
  const content = fs.readFileSync(VSCODE_SETTINGS_FILE, 'utf-8');
  try {
    return parseJsonc(content);
  } catch (e) {
    console.warn('Warning: Failed to parse VS Code settings, starting fresh');
    return {};
  }
}

export function saveVsCodeSettings(settings) {
  fs.writeFileSync(VSCODE_SETTINGS_FILE, JSON.stringify(settings, null, 2));
}

export function updateVsCodeEnvVars(baseUrl, authToken, model) {
  const settings = loadVsCodeSettings();

  const envVars = [
    { name: 'ANTHROPIC_AUTH_TOKEN', value: authToken },
    { name: 'ANTHROPIC_BASE_URL', value: baseUrl },
    { name: 'ANTHROPIC_MODEL', value: model },
    { name: 'ANTHROPIC_API_KEY', value: '' } // Required for third-party providers
  ];

  settings['claudeCode.environmentVariables'] = envVars;
  settings['claudeCode.selectedModel'] = model; // Set the selected model in VS Code
  saveVsCodeSettings(settings);
}

export default {
  loadVsCodeSettings,
  saveVsCodeSettings,
  updateVsCodeEnvVars
};