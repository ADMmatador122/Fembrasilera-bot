const fs = require("fs");
const path = require("path");

const SETTINGS_PATH = path.join(__dirname, "../data/settings.json");

let settings = {
  owners: ["5511999999999"], // Coloque seu número aqui
  prefix: "!",
  botName: "fembrasileira 1.0",
  botEmoji: "🇧🇷",
  antilink: false,
  antispam: false,
  welcome: true,
  welcomeMsg: "Bem-vindo(a) ao grupo, @{user}! 🇧🇷",
  groups: {},
};

function loadSettings() {
  try {
    if (!fs.existsSync(path.dirname(SETTINGS_PATH))) {
      fs.mkdirSync(path.dirname(SETTINGS_PATH), { recursive: true });
    }
    if (fs.existsSync(SETTINGS_PATH)) {
      const data = JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf-8"));
      settings = { ...settings, ...data };
    } else {
      saveSettings();
    }
  } catch (e) {
    console.log("Usando configurações padrão.");
  }
}

function saveSettings() {
  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2));
}

function getSettings() {
  return settings;
}

function updateSettings(key, value) {
  settings[key] = value;
  saveSettings();
}

function getGroupSettings(jid) {
  if (!settings.groups[jid]) {
    settings.groups[jid] = {
      antilink: false,
      antispam: false,
      welcome: true,
      muted: false,
    };
    saveSettings();
  }
  return settings.groups[jid];
}

function updateGroupSettings(jid, key, value) {
  if (!settings.groups[jid]) settings.groups[jid] = {};
  settings.groups[jid][key] = value;
  saveSettings();
}

module.exports = {
  loadSettings,
  saveSettings,
  getSettings,
  updateSettings,
  getGroupSettings,
  updateGroupSettings,
};
