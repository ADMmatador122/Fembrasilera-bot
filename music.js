const { exec } = require("child_process");
const util = require("util");
const execPromise = util.promisify(exec);
const fs = require("fs");
const path = require("path");

function saveTmp(buffer, ext) {
  const tmpPath = path.join(__dirname, `../../tmp/${Date.now()}.${ext}`);
  if (!fs.existsSync(path.dirname(tmpPath))) fs.mkdirSync(path.dirname(tmpPath), { recursive: true });
  fs.writeFileSync(tmpPath, buffer);
  return tmpPath;
}

module.exports = {
  // Baixar música do YouTube (MP3)
  async play(ctx) {
    return module.exports.playmp3(ctx);
  },

  async playmp3(ctx) {
    const { args, reply, replyAudio, react, jid, sock, msg } = ctx;
    if (!args[0]) return reply("❌ Uso: !play nome da música\n\nExemplo: !play funk brasileiro");

    const query = args.join(" ");
    await react("⏳");
    await reply(`🎵 Buscando: *${query}*...`);

    const tmpPath = path.join(__dirname, `../../tmp/${Date.now()}`);
    if (!fs.existsSync(path.dirname(tmpPath))) fs.mkdirSync(path.dirname(tmpPath), { recursive: true });

    try {
      // Verificar se yt-dlp está instalado
      await execPromise("yt-dlp --version").catch(() => {
        throw new Error("yt-dlp não instalado!\n\nInstale com:\n`pip install yt-dlp`\nou\n`pkg install yt-dlp`");
      });

      // Baixar áudio
      await execPromise(
        `yt-dlp -x --audio-format mp3 --audio-quality 0 --no-playlist -o "${tmpPath}.%(ext)s" "ytsearch1:${query}" --max-filesize 25m`
      );

      const audioFile = `${tmpPath}.mp3`;
      if (!fs.existsSync(audioFile)) throw new Error("Arquivo de áudio não encontrado.");

      const audioBuffer = fs.readFileSync(audioFile);
      await sock.sendMessage(jid, {
        audio: audioBuffer,
        mimetype: "audio/mpeg",
      }, { quoted: msg });

      await react("✅");
      fs.unlinkSync(audioFile);
    } catch (err) {
      await react("❌");
      await reply(`❌ Erro ao baixar música:\n${err.message}`);
    }
  },

  // Baixar vídeo do YouTube
  async playvideo(ctx) {
    const { args, reply, replyVideo, react, jid, sock, msg } = ctx;
    if (!args[0]) return reply("❌ Uso: !playvideo nome do vídeo\n\nExemplo: !playvideo mc hariel");

    const query = args.join(" ");
    await react("⏳");
    await reply(`🎬 Buscando vídeo: *${query}*...`);

    const tmpPath = path.join(__dirname, `../../tmp/${Date.now()}`);
    if (!fs.existsSync(path.dirname(tmpPath))) fs.mkdirSync(path.dirname(tmpPath), { recursive: true });

    try {
      await execPromise("yt-dlp --version").catch(() => {
        throw new Error("yt-dlp não instalado!\n\n`pip install yt-dlp`");
      });

      await execPromise(
        `yt-dlp -f "bestvideo[height<=480]+bestaudio/best[height<=480]" --no-playlist -o "${tmpPath}.%(ext)s" "ytsearch1:${query}" --max-filesize 50m --merge-output-format mp4`
      );

      const videoFile = `${tmpPath}.mp4`;
      if (!fs.existsSync(videoFile)) throw new Error("Arquivo de vídeo não encontrado.");

      const videoBuffer = fs.readFileSync(videoFile);
      await sock.sendMessage(jid, {
        video: videoBuffer,
        caption: `🎬 ${query}`,
        mimetype: "video/mp4",
      }, { quoted: msg });

      await react("✅");
      fs.unlinkSync(videoFile);
    } catch (err) {
      await react("❌");
      await reply(`❌ Erro ao baixar vídeo:\n${err.message}`);
    }
  },

  // Buscar letra de música
  async letra(ctx) {
    const { args, reply } = ctx;
    if (!args[0]) return reply("❌ Uso: !letra artista - música\n\nExemplo: !letra mc kevinho - olha a explosão");

    await reply(`🔍 Buscando letra de: *${args.join(" ")}*...`);
    await reply(`ℹ️ Para letras de músicas, acesse:\nhttps://www.letras.mus.br/busca/?q=${encodeURIComponent(args.join(" "))}`);
  },

  // YouTube direto por URL
  async youtube(ctx) {
    const { args, reply, react, jid, sock, msg } = ctx;
    if (!args[0]) return reply("❌ Uso: !youtube URL ou nome\n\nExemplo: !youtube https://youtu.be/...");

    const query = args[0].startsWith("http") ? args[0] : `ytsearch1:${args.join(" ")}`;
    await react("⏳");
    await reply(`⬇️ Baixando de: *${args.join(" ")}*...`);

    const tmpPath = path.join(__dirname, `../../tmp/${Date.now()}`);
    if (!fs.existsSync(path.dirname(tmpPath))) fs.mkdirSync(path.dirname(tmpPath), { recursive: true });

    try {
      await execPromise(
        `yt-dlp -x --audio-format mp3 -o "${tmpPath}.%(ext)s" "${query}" --max-filesize 25m`
      );

      const audioFile = `${tmpPath}.mp3`;
      if (!fs.existsSync(audioFile)) throw new Error("Falha ao baixar.");

      const audioBuffer = fs.readFileSync(audioFile);
      await sock.sendMessage(jid, { audio: audioBuffer, mimetype: "audio/mpeg" }, { quoted: msg });
      await react("✅");
      fs.unlinkSync(audioFile);
    } catch (err) {
      await react("❌");
      await reply(`❌ Erro: ${err.message}`);
    }
  },

  // TikTok sem marca d'água
  async tiktok(ctx) {
    const { args, reply, react } = ctx;
    if (!args[0] || !args[0].startsWith("http")) return reply("❌ Uso: !tiktok URL\n\nExemplo: !tiktok https://vm.tiktok.com/...");

    await react("⏳");
    await reply(`⬇️ Baixando TikTok...`);

    try {
      const tmpPath = path.join(__dirname, `../../tmp/${Date.now()}.mp4`);
      if (!fs.existsSync(path.dirname(tmpPath))) fs.mkdirSync(path.dirname(tmpPath), { recursive: true });

      await execPromise(`yt-dlp -o "${tmpPath}" "${args[0]}"`);

      if (!fs.existsSync(tmpPath)) throw new Error("Falha ao baixar.");

      const videoBuffer = fs.readFileSync(tmpPath);
      await ctx.sock.sendMessage(ctx.jid, {
        video: videoBuffer,
        caption: "🎵 TikTok baixado!",
        mimetype: "video/mp4",
      }, { quoted: ctx.msg });

      await react("✅");
      fs.unlinkSync(tmpPath);
    } catch (err) {
      await react("❌");
      await reply(`❌ Erro: ${err.message}`);
    }
  },

  // Instagram
  async instagram(ctx) {
    const { args, reply, react } = ctx;
    if (!args[0] || !args[0].startsWith("http")) return reply("❌ Uso: !instagram URL\n\nExemplo: !instagram https://www.instagram.com/reel/...");

    await react("⏳");
    await reply("⬇️ Baixando Instagram...");

    try {
      const tmpPath = path.join(__dirname, `../../tmp/${Date.now()}.mp4`);
      if (!fs.existsSync(path.dirname(tmpPath))) fs.mkdirSync(path.dirname(tmpPath), { recursive: true });

      await execPromise(`yt-dlp -o "${tmpPath}" "${args[0]}"`);

      if (!fs.existsSync(tmpPath)) throw new Error("Falha ao baixar.");

      const videoBuffer = fs.readFileSync(tmpPath);
      await ctx.sock.sendMessage(ctx.jid, {
        video: videoBuffer,
        caption: "📷 Instagram baixado!",
        mimetype: "video/mp4",
      }, { quoted: ctx.msg });

      await react("✅");
      fs.unlinkSync(tmpPath);
    } catch (err) {
      await react("❌");
      await reply(`❌ Erro: ${err.message}`);
    }
  },

  async spotify(ctx) {
    await ctx.reply("ℹ️ Para baixar do Spotify, use o nome da música:\n\n*!play nome da música - artista*");
  },

  async soundcloud(ctx) {
    const { args, reply, react } = ctx;
    if (!args[0]) return reply("❌ Uso: !soundcloud URL ou nome da música");
    await react("⏳");
    await reply(`🎵 Buscando no SoundCloud: ${args.join(" ")}...`);

    try {
      const tmpPath = path.join(__dirname, `../../tmp/${Date.now()}`);
      if (!fs.existsSync(path.dirname(tmpPath))) fs.mkdirSync(path.dirname(tmpPath), { recursive: true });

      const query = args[0].startsWith("http") ? args[0] : `scsearch1:${args.join(" ")}`;
      await execPromise(`yt-dlp -x --audio-format mp3 -o "${tmpPath}.%(ext)s" "${query}"`);

      const audioFile = `${tmpPath}.mp3`;
      if (!fs.existsSync(audioFile)) throw new Error("Falha ao baixar.");

      const audioBuffer = fs.readFileSync(audioFile);
      await ctx.sock.sendMessage(ctx.jid, { audio: audioBuffer, mimetype: "audio/mpeg" }, { quoted: ctx.msg });
      await react("✅");
      fs.unlinkSync(audioFile);
    } catch (err) {
      await react("❌");
      await reply(`❌ Erro: ${err.message}`);
    }
  },

  async twitter(ctx) {
    const { args, reply, react } = ctx;
    if (!args[0] || !args[0].startsWith("http")) return reply("❌ Uso: !twitter URL do tweet com vídeo");

    await react("⏳");
    try {
      const tmpPath = path.join(__dirname, `../../tmp/${Date.now()}.mp4`);
      if (!fs.existsSync(path.dirname(tmpPath))) fs.mkdirSync(path.dirname(tmpPath), { recursive: true });

      await execPromise(`yt-dlp -o "${tmpPath}" "${args[0]}"`);
      const videoBuffer = fs.readFileSync(tmpPath);
      await ctx.sock.sendMessage(ctx.jid, { video: videoBuffer, caption: "🐦 Twitter baixado!", mimetype: "video/mp4" }, { quoted: ctx.msg });
      await react("✅");
      fs.unlinkSync(tmpPath);
    } catch (err) {
      await react("❌");
      await reply(`❌ Erro: ${err.message}`);
    }
  },
};
