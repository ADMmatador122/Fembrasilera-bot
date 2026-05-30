const { getSettings } = require("../settings");
const os = require("os");
const fetch = (...args) => import("node-fetch").then(({ default: f }) => f(...args));
const { exec } = require("child_process");
const util = require("util");
const execPromise = util.promisify(exec);
const fs = require("fs");
const path = require("path");

const startTime = Date.now();

// XP System
const xpData = {};
function addXP(user) {
  if (!xpData[user]) xpData[user] = { xp: 0, level: 1 };
  xpData[user].xp += Math.floor(Math.random() * 10) + 5;
  if (xpData[user].xp >= xpData[user].level * 100) {
    xpData[user].level++;
    xpData[user].xp = 0;
    return true; // level up
  }
  return false;
}

const piadas = [
  "Por que o programador foi ao médico? Porque estava com bugs! 🐛",
  "O que o zero disse pro oito? Bonito cinto! 😂",
  "Por que o pato foi ao médico? Porque estava com a pata quebrada! 🦆",
  "Por que o brasileiro usa salva-vidas? Porque tem medo de dados! 🎲",
  "O que o vovô falou pro neto? Tô ficando sem memória... Compra um pendrive! 💾",
  "Qual é o animal mais famoso da matemática? O gato... porque tem 9 vidas e vai morrer de raiva! 😹",
  "Por que o livro foi ao médico? Porque estava com muita história! 📚",
  "O que a parede disse para a outra parede? A gente se encontra no canto! 🏠",
];

const xingamentos = [
  "Vai plantar batata! 🥔",
  "Vai catar coquinho! 🥥",
  "Vai tomar banho de mangueira! 🚿",
  "Vai escovar os dentes com vassoura! 🧹",
  "Você é mais perdido que cego em tiroteio! 😂",
  "Vai fazer companhia pro urubu! 🦅",
  "Você acaba com a minha paciência igual chuva em dia de praia! ☔",
  "Vai nadar de braçada! 🏊",
];

const elogios = [
  "Você é incrível! 🌟",
  "Você brilha mais que o sol! ☀️",
  "Você é lindo(a) demais! 😍",
  "Você é a alegria do grupo! 🎉",
  "Você é mais doce que rapadura! 🍬",
  "Você é esperto(a) que só! 🧠",
  "Você é top demais! 🏆",
  "Você faz todo mundo sorrir! 😊",
];

const verdades = [
  "Você já fingiu não ver uma mensagem? 📱",
  "Você já comeu escondido? 🍕",
  "Você já mentiu para sair de um compromisso? 😅",
  "Você já stalkeou alguém no Instagram? 👀",
  "Você já cantou no chuveiro? 🎤",
  "Você já dormiu no trabalho/escola? 😴",
  "Qual foi sua maior fria? 🥶",
];

const desafios = [
  "Mande uma voz cantando! 🎵",
  "Fique 1 minuto sem usar o celular! 📵",
  "Mande uma foto fazendo careta! 😜",
  "Fale um trava-língua! 👅",
  "Mande um áudio imitando um animal! 🐾",
  "Dance por 30 segundos e mande o vídeo! 💃",
  "Escreva um poema para alguém do grupo! 📝",
];

module.exports = {
  // MENU PRINCIPAL
  async menu(ctx) {
    const settings = getSettings();
    const uptime = formatUptime(Date.now() - startTime);
    
    const menuText = `
╔═══════════════════════╗
║  🇧🇷  *fembrasileira 1.0*  🇧🇷  ║
╚═══════════════════════╝

🖼️ *MÍDIA*
├ ${ctx.PREFIX}sticker / !s - Foto/vídeo → Figurinha
├ ${ctx.PREFIX}toimg - Figurinha → Imagem  
├ ${ctx.PREFIX}togif - Vídeo → GIF
├ ${ctx.PREFIX}tovideo - Figurinha → Vídeo
├ ${ctx.PREFIX}tomp3 - Vídeo → MP3
└ ${ctx.PREFIX}compress - Comprimir vídeo

🎵 *MÚSICA & VÍDEO*
├ ${ctx.PREFIX}play [música] - Baixar música (MP3)
├ ${ctx.PREFIX}playvideo [vídeo] - Baixar vídeo
├ ${ctx.PREFIX}youtube [URL/nome] - YouTube
├ ${ctx.PREFIX}tiktok [URL] - Baixar TikTok
├ ${ctx.PREFIX}instagram [URL] - Baixar Insta
├ ${ctx.PREFIX}twitter [URL] - Baixar Twitter
└ ${ctx.PREFIX}letra [música] - Letra da música

👑 *ADMIN (Apenas admins)*
├ ${ctx.PREFIX}ban - Banir membro
├ ${ctx.PREFIX}add [número] - Adicionar membro
├ ${ctx.PREFIX}promote - Promover a admin
├ ${ctx.PREFIX}demote - Rebaixar admin
├ ${ctx.PREFIX}mute - Mutar grupo
├ ${ctx.PREFIX}unmute - Desmutar grupo
├ ${ctx.PREFIX}tagall - Marcar todos
├ ${ctx.PREFIX}hidetag [msg] - Tag oculta
├ ${ctx.PREFIX}link - Link do grupo
├ ${ctx.PREFIX}revoke - Revogar link
├ ${ctx.PREFIX}antilink [on/off] - Anti-link
├ ${ctx.PREFIX}antispam [on/off] - Anti-spam
├ ${ctx.PREFIX}welcome [on/off] - Boas-vindas
├ ${ctx.PREFIX}setwelcome [msg] - Config boas-vindas
├ ${ctx.PREFIX}open - Abrir grupo
├ ${ctx.PREFIX}close - Fechar grupo
└ ${ctx.PREFIX}rename [nome] - Renomear grupo

😂 *DIVERSÃO*
├ ${ctx.PREFIX}gay - % de gay
├ ${ctx.PREFIX}ship @user1 @user2 - Shippar
├ ${ctx.PREFIX}bi - % de bi
├ ${ctx.PREFIX}sorte - Sorte do dia
├ ${ctx.PREFIX}dado - Jogar dado
├ ${ctx.PREFIX}cara - Cara ou coroa
├ ${ctx.PREFIX}hot - Quão gato(a) você é
├ ${ctx.PREFIX}piada - Piada aleatória
├ ${ctx.PREFIX}xingamento - Xingamento BR
├ ${ctx.PREFIX}elogio - Receber elogio
├ ${ctx.PREFIX}verdade - Verdade ou desafio (verdade)
└ ${ctx.PREFIX}mentira - Verdade ou desafio (desafio)

🤖 *UTILIDADES*
├ ${ctx.PREFIX}gpt [pergunta] - Perguntar pro AI
├ ${ctx.PREFIX}ia [pergunta] - Alias do GPT
├ ${ctx.PREFIX}tts [texto] - Texto para voz
├ ${ctx.PREFIX}calcular [conta] - Calculadora
├ ${ctx.PREFIX}traduzir [texto] - Traduzir PT
├ ${ctx.PREFIX}cep [CEP] - Buscar CEP
├ ${ctx.PREFIX}clima [cidade] - Clima
├ ${ctx.PREFIX}qrcode [texto] - Gerar QR Code
└ ${ctx.PREFIX}encurtar [URL] - Encurtar link

📊 *PERFIL & RANK*
├ ${ctx.PREFIX}perfil - Seu perfil
├ ${ctx.PREFIX}xp - Ver XP
└ ${ctx.PREFIX}rank / !leaderboard - Ranking

ℹ️ *INFO*
├ ${ctx.PREFIX}ping - Testar bot
├ ${ctx.PREFIX}uptime - Tempo online
├ ${ctx.PREFIX}sobre - Sobre o bot
└ ${ctx.PREFIX}dono - Contato do dono

⏱️ Uptime: ${uptime}
👥 Versão: 1.0
🇧🇷 fembrasileira 1.0
`.trim();

    await ctx.reply(menuText);
  },

  async help(ctx) { return module.exports.menu(ctx); },

  // PING
  async ping(ctx) {
    const start = Date.now();
    await ctx.react("⏳");
    const end = Date.now();
    await ctx.reply(`🏓 *Pong!*\n⚡ Latência: ${end - start}ms\n🤖 Bot online e funcionando! 🇧🇷`);
    await ctx.react("✅");
  },

  // INFO DO BOT
  async sobre(ctx) {
    const settings = getSettings();
    await ctx.reply(`
🤖 *${settings.botName}*

📌 Versão: 1.0
👩‍💻 Feito com: Baileys + Node.js
🇧🇷 Bot brasileiro com muito conteúdo!

📊 Sistema: ${os.platform()} ${os.arch()}
💾 RAM: ${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB usados
⏱️ Uptime: ${formatUptime(Date.now() - startTime)}

Digite *!menu* para ver todos os comandos!
    `.trim());
  },

  // DONO
  async dono(ctx) {
    const settings = getSettings();
    await ctx.reply(`👑 *Dono do bot:*\n\nNúmero: wa.me/${settings.owners[0]}\n\n🇧🇷 fembrasileira 1.0`);
  },

  // === DIVERSÃO ===

  async gay(ctx) {
    const { msg, sender, senderNumber } = ctx;
    const percent = Math.floor(Math.random() * 101);
    const bar = makeProgressBar(percent);
    await ctx.reply(`🏳️‍🌈 *Medidor Gay* 🏳️‍🌈\n\n@${senderNumber}\n\n${bar}\n\n*${percent}% gay!* ${percent > 75 ? "😂🏳️‍🌈" : percent > 50 ? "👀" : "😅"}`);
  },

  async bi(ctx) {
    const percent = Math.floor(Math.random() * 101);
    const bar = makeProgressBar(percent);
    await ctx.reply(`💜 *Medidor Bi* 💜\n\n@${ctx.senderNumber}\n\n${bar}\n\n*${percent}% bi!*`);
  },

  async hot(ctx) {
    const percent = Math.floor(Math.random() * 101);
    const bar = makeProgressBar(percent);
    await ctx.reply(`🔥 *Medidor de Gostosura* 🔥\n\n@${ctx.senderNumber}\n\n${bar}\n\n*${percent}% gato(a)!* ${percent > 80 ? "😍🔥" : percent > 60 ? "😘" : percent > 40 ? "😊" : "😅"}`);
  },

  async ship(ctx) {
    const { msg, args, reply } = ctx;
    const mentions = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
    if (mentions.length < 2) {
      return reply("❌ Uso: !ship @pessoa1 @pessoa2");
    }
    const p1 = mentions[0].replace("@s.whatsapp.net", "");
    const p2 = mentions[1].replace("@s.whatsapp.net", "");
    const percent = Math.floor(Math.random() * 101);
    const bar = makeProgressBar(percent);
    await ctx.reply(`💕 *Ship Meter* 💕\n\n@${p1} + @${p2}\n\n${bar}\n\n*${percent}% compatíveis!* ${percent > 80 ? "😍💕" : percent > 60 ? "💖" : percent > 40 ? "🤷" : "💔"}`);
  },

  async sorte(ctx) {
    const frases = [
      "⭐ Sua sorte hoje é ENORME! Aposte na loteria!",
      "😊 Dia moderado, mas com surpresas positivas!",
      "🌟 Excelente dia para novos começos!",
      "😅 Cuidado hoje... a sorte não está ao seu lado!",
      "🍀 Encontrará algo especial hoje!",
      "💰 Dinheiro chegando! Fique atento!",
      "❤️ O amor está no ar hoje!",
      "⚠️ Evite conflitos hoje. Respire fundo!",
    ];
    const sorte = frases[Math.floor(Math.random() * frases.length)];
    const num = Math.floor(Math.random() * 100);
    await ctx.reply(`🔮 *Sorte do dia para @${ctx.senderNumber}*\n\n${sorte}\n\n🎲 Número da sorte: *${num}*\n🇧🇷 fembrasileira 1.0`);
  },

  async dado(ctx) {
    const resultado = Math.floor(Math.random() * 6) + 1;
    const emojis = ["", "1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣"];
    await ctx.reply(`🎲 *Jogando o dado...*\n\nResultado: ${emojis[resultado]} (${resultado})`);
  },

  async cara(ctx) {
    const resultado = Math.random() > 0.5 ? "CARA 🪙" : "COROA 🏅";
    await ctx.reply(`🪙 *Cara ou Coroa!*\n\nJogando...\n\nResultado: *${resultado}*`);
  },

  async piada(ctx) {
    const piada = piadas[Math.floor(Math.random() * piadas.length)];
    await ctx.reply(`😂 *Piada do dia!*\n\n${piada}\n\n🇧🇷 fembrasileira 1.0`);
  },

  async xingamento(ctx) {
    const xing = xingamentos[Math.floor(Math.random() * xingamentos.length)];
    const target = ctx.msg.message?.extendedTextMessage?.contextInfo?.participant;
    const num = target ? target.replace("@s.whatsapp.net", "") : ctx.senderNumber;
    await ctx.reply(`😤 @${num}, ${xing}`);
  },

  async elogio(ctx) {
    const elogio = elogios[Math.floor(Math.random() * elogios.length)];
    await ctx.reply(`💖 @${ctx.senderNumber}, ${elogio}\n\n🇧🇷 fembrasileira 1.0`);
  },

  async verdade(ctx) {
    const v = verdades[Math.floor(Math.random() * verdades.length)];
    await ctx.reply(`🎯 *VERDADE para @${ctx.senderNumber}*\n\n❓ ${v}`);
  },

  async mentira(ctx) {
    const d = desafios[Math.floor(Math.random() * desafios.length)];
    await ctx.reply(`🎯 *DESAFIO para @${ctx.senderNumber}*\n\n⚡ ${d}`);
  },

  async casal(ctx) {
    const { groupMetadata, reply } = ctx;
    if (!ctx.isGroup || !groupMetadata) return reply("❌ Apenas em grupos!");
    
    const participants = groupMetadata.participants;
    if (participants.length < 2) return reply("❌ Grupo precisa de pelo menos 2 membros!");
    
    const p1 = participants[Math.floor(Math.random() * participants.length)];
    const p2 = participants[Math.floor(Math.random() * participants.length)];
    const percent = Math.floor(Math.random() * 101);
    
    await reply(`💕 *Casal do dia!* 💕\n\n@${p1.id.replace("@s.whatsapp.net", "")} + @${p2.id.replace("@s.whatsapp.net", "")}\n\n${makeProgressBar(percent)}\n\n*${percent}% de compatibilidade!*`);
  },

  // === UTILIDADES ===

  async calcular(ctx) {
    const { args, reply } = ctx;
    if (!args[0]) return reply("❌ Uso: !calcular 2+2\n\nExemplos:\n!calcular 10*5\n!calcular 100/4\n!calcular 2**10");
    
    try {
      const expr = args.join("").replace(/[^0-9+\-*/().%^]/g, "");
      const result = Function(`"use strict"; return (${expr})`)();
      await reply(`🧮 *Calculadora*\n\n📝 ${args.join(" ")}\n✅ Resultado: *${result}*`);
    } catch {
      await reply("❌ Expressão inválida! Exemplo: !calcular 2+2*3");
    }
  },

  async traduzir(ctx) {
    const { args, reply } = ctx;
    if (!args[0]) return reply("❌ Uso: !traduzir [texto em inglês]\n\nExemplo: !traduzir Hello, how are you?");
    
    await reply(`🌐 *Tradução*\n\nPara traduzir melhor, use:\nhttps://translate.google.com/?sl=auto&tl=pt\n\nTexto: "${args.join(" ")}"`);
  },

  async cep(ctx) {
    const { args, reply, react } = ctx;
    if (!args[0]) return reply("❌ Uso: !cep 01310-100");
    
    const cep = args[0].replace(/\D/g, "");
    await react("⏳");
    
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await res.json();
      
      if (data.erro) return reply("❌ CEP não encontrado!");
      
      await reply(`📮 *Informações do CEP*\n\nCEP: ${data.cep}\nLogradouro: ${data.logradouro}\nBairro: ${data.bairro}\nCidade: ${data.localidade}\nEstado: ${data.uf}\nDDD: ${data.ddd}`);
      await react("✅");
    } catch {
      await react("❌");
      await reply("❌ Erro ao buscar CEP.");
    }
  },

  async clima(ctx) {
    const { args, reply } = ctx;
    if (!args[0]) return reply("❌ Uso: !clima São Paulo\n\nOu acesse: https://weather.com/pt-BR");
    await reply(`🌤️ Para o clima de *${args.join(" ")}*, acesse:\nhttps://weather.com/pt-BR/weather/today/l/${encodeURIComponent(args.join(" "))}`);
  },

  async qrcode(ctx) {
    const { args, reply, replyImage } = ctx;
    if (!args[0]) return reply("❌ Uso: !qrcode texto ou URL");
    
    const text = encodeURIComponent(args.join(" "));
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${text}`;
    
    try {
      const res = await fetch(url);
      const buffer = Buffer.from(await res.arrayBuffer());
      await replyImage(buffer, `📱 QR Code: ${args.join(" ")}`);
    } catch {
      await reply(`📱 Acesse: ${decodeURIComponent(url)}`);
    }
  },

  async encurtar(ctx) {
    const { args, reply } = ctx;
    if (!args[0] || !args[0].startsWith("http")) return reply("❌ Uso: !encurtar https://url.com");
    
    try {
      const res = await fetch(`https://tinyurl.com/api-create.php?url=${args[0]}`);
      const shortUrl = await res.text();
      await reply(`🔗 *URL encurtada:*\n\n${shortUrl}`);
    } catch {
      await reply("❌ Erro ao encurtar URL.");
    }
  },

  // IA/GPT
  async gpt(ctx) {
    return module.exports.ia(ctx);
  },

  async ia(ctx) {
    const { args, reply, react } = ctx;
    if (!args[0]) return reply("❌ Uso: !ia [sua pergunta]\n\nExemplo: !ia Qual a capital do Brasil?");
    
    await react("⏳");
    await reply("🤖 Pensando...");
    
    // Respostas predefinidas para não depender de API externa
    const pergunta = args.join(" ").toLowerCase();
    let resposta = "";
    
    if (pergunta.includes("capital") && pergunta.includes("brasil")) {
      resposta = "🇧🇷 A capital do Brasil é *Brasília*!";
    } else if (pergunta.includes("oi") || pergunta.includes("olá")) {
      resposta = "Olá! Tudo bem? Sou a *fembrasileira 1.0*! 🇧🇷";
    } else if (pergunta.includes("que horas") || pergunta.includes("hora")) {
      resposta = `⏰ São ${new Date().toLocaleTimeString("pt-BR")}`;
    } else if (pergunta.includes("que dia") || pergunta.includes("data")) {
      resposta = `📅 Hoje é ${new Date().toLocaleDateString("pt-BR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}`;
    } else {
      resposta = `🤖 Você perguntou: "${args.join(" ")}"\n\nPara usar IA avançada, configure uma API key no arquivo config.js!\n\n🇧🇷 fembrasileira 1.0`;
    }
    
    await reply(resposta);
    await react("✅");
  },

  async perguntar(ctx) { return module.exports.ia(ctx); },

  // TTS
  async tts(ctx) {
    const { args, reply } = ctx;
    if (!args[0]) return reply("❌ Uso: !tts [texto]\n\nExemplo: !tts Olá, tudo bem?");
    
    const texto = args.join(" ");
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(texto)}&tl=pt-BR&client=tw-ob`;
    
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const buffer = Buffer.from(await res.arrayBuffer());
      await ctx.replyAudio(buffer, true);
    } catch {
      await reply(`❌ Erro no TTS. Tente: https://tts.google.com`);
    }
  },

  // PERFIL & XP
  async xp(ctx) {
    const data = xpData[ctx.senderNumber] || { xp: 0, level: 1 };
    const nextLevelXP = data.level * 100;
    const bar = makeProgressBar(Math.floor((data.xp / nextLevelXP) * 100));
    await ctx.reply(`🎮 *Perfil de @${ctx.senderNumber}*\n\n⭐ Level: ${data.level}\n✨ XP: ${data.xp}/${nextLevelXP}\n\n${bar}\n\n🇧🇷 fembrasileira 1.0`);
  },

  async perfil(ctx) { return module.exports.xp(ctx); },

  async rank(ctx) { return module.exports.leaderboard(ctx); },

  async leaderboard(ctx) {
    if (!ctx.isGroup) return ctx.reply("❌ Apenas em grupos!");
    
    const sorted = Object.entries(xpData)
      .sort(([, a], [, b]) => b.level - a.level || b.xp - a.xp)
      .slice(0, 10);
    
    if (!sorted.length) return ctx.reply("❌ Nenhum dado de XP ainda!");
    
    const medals = ["🥇", "🥈", "🥉", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣", "🔟"];
    let text = "🏆 *Ranking do Grupo* 🇧🇷\n\n";
    sorted.forEach(([user, data], i) => {
      text += `${medals[i]} @${user} - Level ${data.level} (${data.xp} XP)\n`;
    });
    
    await ctx.reply(text);
  },

  // UPTIME
  async uptime(ctx) {
    await ctx.reply(`⏱️ *Uptime do bot*\n\n${formatUptime(Date.now() - startTime)}\n\n🇧🇷 fembrasileira 1.0`);
  },

  async info(ctx) { return module.exports.sobre(ctx); },
  async hora(ctx) {
    await ctx.reply(`⏰ *Hora atual:*\n\n${new Date().toLocaleTimeString("pt-BR")}`);
  },
  async data(ctx) {
    await ctx.reply(`📅 *Data atual:*\n\n${new Date().toLocaleDateString("pt-BR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}`);
  },
  async meme(ctx) {
    await ctx.reply("😂 *Meme aleatório:*\n\nVisite: https://www.reddit.com/r/memes/top/?t=day\n\n🇧🇷 fembrasileira 1.0");
  },
  async namoro(ctx) {
    const percent = Math.floor(Math.random() * 101);
    await ctx.reply(`💘 *Medidor de Chance de Namoro*\n\n@${ctx.senderNumber}\n\n${makeProgressBar(percent)}\n\n*${percent}% de chance!* ${percent > 80 ? "😍" : percent > 50 ? "🙂" : "😅"}`);
  },
  async cnpj(ctx) {
    const { args, reply } = ctx;
    if (!args[0]) return reply("❌ Uso: !cnpj 00.000.000/0001-00");
    await reply(`🏢 Para consultar o CNPJ, acesse:\nhttps://www.cnpj.biz/${args[0].replace(/\D/g, "")}`);
  },
  async status(ctx) { return module.exports.sobre(ctx); },
  async versao(ctx) {
    await ctx.reply("🤖 *fembrasileira 1.0*\n📦 Versão: 1.0.0\n🇧🇷 Bot brasileiro!");
  },
  async owner(ctx) { return module.exports.dono(ctx); },
};

// Helpers
function makeProgressBar(percent) {
  const filled = Math.round(percent / 10);
  const empty = 10 - filled;
  return `[${"█".repeat(filled)}${"░".repeat(empty)}] ${percent}%`;
}

function formatUptime(ms) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  const d = Math.floor(h / 24);
  
  if (d > 0) return `${d}d ${h % 24}h ${m % 60}min`;
  if (h > 0) return `${h}h ${m % 60}min ${s % 60}s`;
  if (m > 0) return `${m}min ${s % 60}s`;
  return `${s}s`;
}
