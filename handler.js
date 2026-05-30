const chalk = require("chalk");
const { getContentType, downloadMediaMessage } = require("@whiskeysockets/baileys");
const { loadSettings, getSettings } = require("./settings");

// Importar todos os comandos
const adminCmds = require("./commands/admin");
const musicCmds = require("./commands/music");
const mediaCmds = require("./commands/media");
const funCmds = require("./commands/fun");
const infoCmds = require("./commands/info");
const groupCmds = require("./commands/group");

const PREFIX = "!";

async function handleMessage(sock, msg, store) {
  const settings = getSettings();
  const jid = msg.key.remoteJid;
  const isGroup = jid.endsWith("@g.us");
  const sender = isGroup ? msg.key.participant : msg.key.remoteJid;
  const senderNumber = sender.replace("@s.whatsapp.net", "").replace("@g.us", "");

  // Pegar tipo e conteúdo da mensagem
  const type = getContentType(msg.message);
  let body = "";

  if (type === "conversation") body = msg.message.conversation;
  else if (type === "extendedTextMessage") body = msg.message.extendedTextMessage.text;
  else if (type === "imageMessage") body = msg.message.imageMessage.caption || "";
  else if (type === "videoMessage") body = msg.message.videoMessage.caption || "";
  else if (type === "buttonsResponseMessage") body = msg.message.buttonsResponseMessage.selectedButtonId;
  else if (type === "listResponseMessage") body = msg.message.listResponseMessage.singleSelectReply.selectedRowId;

  if (!body.startsWith(PREFIX)) return;

  // Parsear comando e argumentos
  const args = body.slice(PREFIX.length).trim().split(/ +/);
  const command = args.shift().toLowerCase();

  // Verificar se é admin do grupo
  let isAdmin = false;
  let isBotAdmin = false;
  let groupMetadata = null;

  if (isGroup) {
    try {
      groupMetadata = await sock.groupMetadata(jid);
      const participants = groupMetadata.participants;
      isAdmin = participants.find((p) => p.id === sender)?.admin ? true : false;
      isBotAdmin = participants.find((p) => p.id === sock.user.id)?.admin ? true : false;
    } catch {}
  }

  // Verificar se é dono do bot
  const isOwner = settings.owners.includes(senderNumber);

  const ctx = {
    sock,
    msg,
    jid,
    sender,
    senderNumber,
    isGroup,
    isAdmin,
    isBotAdmin,
    isOwner,
    args,
    body,
    type,
    groupMetadata,
    store,
    PREFIX,
    reply: async (text) => {
      await sock.sendMessage(jid, { text: String(text) }, { quoted: msg });
    },
    react: async (emoji) => {
      await sock.sendMessage(jid, { react: { text: emoji, key: msg.key } });
    },
    replyImage: async (buffer, caption = "") => {
      await sock.sendMessage(jid, { image: buffer, caption }, { quoted: msg });
    },
    replyVideo: async (buffer, caption = "") => {
      await sock.sendMessage(jid, { video: buffer, caption }, { quoted: msg });
    },
    replySticker: async (buffer) => {
      await sock.sendMessage(jid, { sticker: buffer }, { quoted: msg });
    },
    replyAudio: async (buffer, ptt = false) => {
      await sock.sendMessage(jid, { audio: buffer, ptt, mimetype: "audio/mpeg" }, { quoted: msg });
    },
  };

  console.log(
    chalk.cyan(`[CMD]`) +
    chalk.white(` ${command}`) +
    chalk.gray(` | ${senderNumber}`) +
    (isGroup ? chalk.yellow(` | Grupo`) : "")
  );

  // Roteamento de comandos
  try {
    // COMANDOS DE ADMIN
    if (["ban", "kick", "add", "promote", "demote", "mute", "unmute", "link", "revoke",
      "tagall", "hidetag", "antispam", "welcome", "antilink", "setwelcome"].includes(command)) {
      await adminCmds[command]?.(ctx);
    }
    // COMANDOS DE GRUPO
    else if (["open", "close", "rename", "desc", "seticon", "setbanner"].includes(command)) {
      await groupCmds[command]?.(ctx);
    }
    // COMANDOS DE MÍDIA
    else if (["toimg", "togif", "tosticker", "sticker", "s", "tovideo", "compress", "tomp3"].includes(command)) {
      await mediaCmds[command]?.(ctx);
    }
    // COMANDOS DE MÚSICA
    else if (["play", "playmp3", "playvideo", "letra", "spotify", "soundcloud"].includes(command)) {
      await musicCmds[command]?.(ctx);
    }
    // COMANDOS DE DIVERSÃO/UTILIDADE
    else if ([
      "menu", "help", "ping", "info", "dono", "sobre",
      "gay", "ship", "bi", "sorte", "cara", "casal",
      "dado", "forca", "verdade", "mentira", "hot",
      "meme", "piada", "xingamento", "elogio", "namoro",
      "calcular", "traduzir", "tempo", "cep", "cnpj",
      "qrcode", "encurtar", "clima", "hora", "data",
      "youtube", "tiktok", "instagram", "twitter",
      "rank", "xp", "perfil", "leaderboard",
      "voz", "tts", "gpt", "ia", "perguntar",
    ].includes(command)) {
      await funCmds[command]?.(ctx);
    }
    // COMANDOS DE INFO
    else if (["status", "uptime", "versao", "owner"].includes(command)) {
      await infoCmds[command]?.(ctx);
    }
    else {
      await ctx.reply(`❌ Comando *${PREFIX}${command}* não encontrado!\nDigite *${PREFIX}menu* para ver todos os comandos.`);
    }
  } catch (err) {
    console.error(chalk.red(`Erro no comando ${command}:`), err.message);
    await ctx.reply(`❌ Erro ao executar o comando: ${err.message}`);
  }
}

module.exports = { handleMessage };
