const {
  default: makeWASocket,
  DisconnectReason,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  makeInMemoryStore,
  jidDecode,
  proto,
  getContentType,
} = require("@whiskeysockets/baileys");

const pino = require("pino");
const { Boom } = require("@hapi/boom");
const fs = require("fs");
const path = require("path");
const readline = require("readline");
const chalk = require("chalk");
const figlet = require("figlet");

// Importar handlers de comandos
const { handleMessage } = require("./src/handler");
const { loadSettings } = require("./src/settings");

const store = makeInMemoryStore({
  logger: pino().child({ level: "silent", stream: "store" }),
});

// Banner de inicialização
function showBanner() {
  console.clear();
  console.log(
    chalk.green(
      figlet.textSync("fembrasileira", { horizontalLayout: "fitted" })
    )
  );
  console.log(chalk.yellow("════════════════════════════════════════════════"));
  console.log(chalk.green("  🇧🇷  fembrasileira 1.0  🇧🇷"));
  console.log(chalk.cyan("  Bot de WhatsApp com muitos comandos!"));
  console.log(chalk.yellow("════════════════════════════════════════════════"));
  console.log();
}

async function connectToWhatsApp() {
  showBanner();

  const { state, saveCreds } = await useMultiFileAuthState("./auth_info");
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger: pino({ level: "silent" }),
    printQRInTerminal: true,
    auth: state,
    browser: ["fembrasileira 1.0", "Chrome", "1.0.0"],
    getMessage: async (key) => {
      if (store) {
        const msg = await store.loadMessage(key.remoteJid, key.id);
        return msg?.message || undefined;
      }
      return { conversation: "Olá!" };
    },
  });

  store?.bind(sock.ev);

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log(chalk.cyan("\n📱 Escaneie o QR Code acima com seu WhatsApp!"));
      console.log(chalk.yellow("  WhatsApp > Dispositivos conectados > Conectar dispositivo\n"));
    }

    if (connection === "close") {
      const shouldReconnect =
        (lastDisconnect?.error instanceof Boom)
          ? lastDisconnect.error.output.statusCode !== DisconnectReason.loggedOut
          : true;

      console.log(
        chalk.red("❌ Conexão encerrada. Reconectando:"),
        shouldReconnect
      );

      if (shouldReconnect) {
        setTimeout(connectToWhatsApp, 3000);
      } else {
        console.log(chalk.red("⛔ Sessão encerrada. Delete a pasta auth_info e reconecte."));
      }
    } else if (connection === "open") {
      console.log(chalk.green("\n✅ fembrasileira 1.0 conectada com sucesso! 🇧🇷\n"));
      loadSettings();
    }
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;

    for (const msg of messages) {
      if (!msg.message) continue;
      if (msg.key.fromMe) continue;

      try {
        await handleMessage(sock, msg, store);
      } catch (err) {
        console.error(chalk.red("Erro ao processar mensagem:"), err);
      }
    }
  });

  return sock;
}

connectToWhatsApp();
