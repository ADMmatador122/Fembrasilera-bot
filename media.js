const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const { exec } = require("child_process");
const fs = require("fs");
const path = require("path");
const util = require("util");
const execPromise = util.promisify(exec);

// Verificar se ffmpeg está instalado
async function checkFFmpeg() {
  try {
    await execPromise("ffmpeg -version");
    return true;
  } catch {
    return false;
  }
}

// Salvar arquivo temporário
function saveTmp(buffer, ext) {
  const tmpPath = path.join(__dirname, `../../tmp/${Date.now()}.${ext}`);
  if (!fs.existsSync(path.dirname(tmpPath))) fs.mkdirSync(path.dirname(tmpPath), { recursive: true });
  fs.writeFileSync(tmpPath, buffer);
  return tmpPath;
}

// Deletar arquivo temporário
function deleteTmp(filePath) {
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch {}
}

module.exports = {
  // Converter vídeo/gif para sticker animado
  async tosticker(ctx) {
    return module.exports.sticker(ctx);
  },

  async s(ctx) {
    return module.exports.sticker(ctx);
  },

  // Converter imagem/vídeo para figurinha (sticker)
  async sticker(ctx) {
    const { msg, type, reply, replySticker, react } = ctx;

    await react("⏳");

    let mediaMsg = msg;
    // Verificar se é resposta a uma mensagem
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if (quoted) {
      mediaMsg = { message: quoted };
    }

    const mediaType = getMediaType(mediaMsg);
    if (!mediaType) {
      return reply("❌ Envie ou responda uma *imagem* ou *vídeo curto* com !sticker");
    }

    try {
      const buffer = await downloadMediaMessage(mediaMsg, "buffer", {});

      if (mediaType === "image") {
        // Imagem -> Sticker usando ffmpeg
        const inputPath = saveTmp(buffer, "jpg");
        const outputPath = inputPath.replace(".jpg", ".webp");

        await execPromise(
          `ffmpeg -i "${inputPath}" -vf scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=white@0 -c:v libwebp -quality 80 "${outputPath}"`
        ).catch(async () => {
          // Fallback simples
          await execPromise(`ffmpeg -i "${inputPath}" "${outputPath}"`);
        });

        const stickerBuffer = fs.readFileSync(outputPath);
        await replySticker(stickerBuffer);
        deleteTmp(inputPath);
        deleteTmp(outputPath);
      } else if (mediaType === "video" || mediaType === "gif") {
        // Vídeo/GIF -> Sticker animado
        const ext = mediaType === "gif" ? "gif" : "mp4";
        const inputPath = saveTmp(buffer, ext);
        const outputPath = inputPath.replace(`.${ext}`, ".webp");

        await execPromise(
          `ffmpeg -i "${inputPath}" -vf "scale=512:512:force_original_aspect_ratio=decrease,fps=15" -c:v libwebp -loop 0 -preset picture -an -t 10 -vsync 0 "${outputPath}"`
        );

        const stickerBuffer = fs.readFileSync(outputPath);
        await replySticker(stickerBuffer);
        deleteTmp(inputPath);
        deleteTmp(outputPath);
      }

      await react("✅");
    } catch (err) {
      await react("❌");
      await reply(`❌ Erro ao criar figurinha: ${err.message}\n\nCertifique-se que o ffmpeg está instalado:\n\`pkg install ffmpeg\``);
    }
  },

  // Converter figurinha para imagem
  async toimg(ctx) {
    const { msg, reply, replyImage, react } = ctx;

    await react("⏳");

    let mediaMsg = msg;
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if (quoted?.stickerMessage) mediaMsg = { message: quoted };

    if (!mediaMsg.message?.stickerMessage && !msg.message?.stickerMessage) {
      return reply("❌ Envie ou responda uma *figurinha* com !toimg");
    }

    try {
      const buffer = await downloadMediaMessage(mediaMsg.message?.stickerMessage ? mediaMsg : msg, "buffer", {});
      const inputPath = saveTmp(buffer, "webp");
      const outputPath = inputPath.replace(".webp", ".png");

      await execPromise(`ffmpeg -i "${inputPath}" "${outputPath}"`);

      const imgBuffer = fs.readFileSync(outputPath);
      await replyImage(imgBuffer, "🖼️ Figurinha convertida para imagem!");
      await react("✅");
      deleteTmp(inputPath);
      deleteTmp(outputPath);
    } catch (err) {
      await react("❌");
      await reply(`❌ Erro: ${err.message}`);
    }
  },

  // Converter vídeo para GIF
  async togif(ctx) {
    const { msg, reply, replyVideo, react } = ctx;

    await react("⏳");

    let mediaMsg = msg;
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if (quoted) mediaMsg = { message: quoted };

    if (!mediaMsg.message?.videoMessage && !msg.message?.videoMessage) {
      return reply("❌ Envie ou responda um *vídeo* com !togif");
    }

    try {
      const buffer = await downloadMediaMessage(
        mediaMsg.message?.videoMessage ? mediaMsg : msg,
        "buffer",
        {}
      );

      const inputPath = saveTmp(buffer, "mp4");
      const outputPath = inputPath.replace(".mp4", ".gif");

      await execPromise(
        `ffmpeg -i "${inputPath}" -vf "fps=10,scale=320:-1:flags=lanczos" -loop 0 "${outputPath}"`
      );

      const gifBuffer = fs.readFileSync(outputPath);
      await ctx.sock.sendMessage(ctx.jid, {
        video: gifBuffer,
        gifPlayback: true,
        caption: "🎞️ GIF criado com sucesso!"
      }, { quoted: msg });

      await react("✅");
      deleteTmp(inputPath);
      deleteTmp(outputPath);
    } catch (err) {
      await react("❌");
      await reply(`❌ Erro: ${err.message}`);
    }
  },

  // Converter vídeo para MP3/áudio
  async tomp3(ctx) {
    const { msg, reply, replyAudio, react } = ctx;

    await react("⏳");

    let mediaMsg = msg;
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if (quoted) mediaMsg = { message: quoted };

    if (!mediaMsg.message?.videoMessage && !msg.message?.videoMessage && 
        !mediaMsg.message?.audioMessage && !msg.message?.audioMessage) {
      return reply("❌ Envie ou responda um *vídeo* com !tomp3");
    }

    try {
      const buffer = await downloadMediaMessage(msg, "buffer", {});
      const inputPath = saveTmp(buffer, "mp4");
      const outputPath = inputPath.replace(".mp4", ".mp3");

      await execPromise(`ffmpeg -i "${inputPath}" -q:a 0 -map a "${outputPath}"`);

      const audioBuffer = fs.readFileSync(outputPath);
      await replyAudio(audioBuffer);
      await react("✅");
      deleteTmp(inputPath);
      deleteTmp(outputPath);
    } catch (err) {
      await react("❌");
      await reply(`❌ Erro: ${err.message}`);
    }
  },

  // Comprimir vídeo
  async compress(ctx) {
    const { msg, reply, replyVideo, react } = ctx;

    await react("⏳");
    await reply("⏳ Comprimindo vídeo...");

    let mediaMsg = msg;
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if (quoted) mediaMsg = { message: quoted };

    if (!mediaMsg.message?.videoMessage && !msg.message?.videoMessage) {
      return reply("❌ Envie ou responda um *vídeo* com !compress");
    }

    try {
      const buffer = await downloadMediaMessage(msg, "buffer", {});
      const inputPath = saveTmp(buffer, "mp4");
      const outputPath = inputPath.replace(".mp4", "_compressed.mp4");

      await execPromise(
        `ffmpeg -i "${inputPath}" -vcodec libx264 -crf 28 -preset fast "${outputPath}"`
      );

      const videoBuffer = fs.readFileSync(outputPath);
      await replyVideo(videoBuffer, "✅ Vídeo comprimido!");
      await react("✅");
      deleteTmp(inputPath);
      deleteTmp(outputPath);
    } catch (err) {
      await react("❌");
      await reply(`❌ Erro: ${err.message}`);
    }
  },

  // Converter sticker animado -> vídeo
  async tovideo(ctx) {
    const { msg, reply, replyVideo, react } = ctx;

    await react("⏳");

    if (!msg.message?.stickerMessage) {
      return reply("❌ Envie ou responda uma *figurinha animada* com !tovideo");
    }

    try {
      const buffer = await downloadMediaMessage(msg, "buffer", {});
      const inputPath = saveTmp(buffer, "webp");
      const outputPath = inputPath.replace(".webp", ".mp4");

      await execPromise(`ffmpeg -i "${inputPath}" "${outputPath}"`);

      const videoBuffer = fs.readFileSync(outputPath);
      await replyVideo(videoBuffer, "🎬 Figurinha convertida para vídeo!");
      await react("✅");
      deleteTmp(inputPath);
      deleteTmp(outputPath);
    } catch (err) {
      await react("❌");
      await reply(`❌ Erro: ${err.message}`);
    }
  },
};

function getMediaType(msg) {
  if (!msg?.message) return null;
  if (msg.message.imageMessage) return "image";
  if (msg.message.videoMessage) {
    return msg.message.videoMessage.gifPlayback ? "gif" : "video";
  }
  if (msg.message.stickerMessage) return "sticker";
  return null;
}
