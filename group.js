module.exports = {
  async open(ctx) {
    const { sock, jid, isAdmin, isBotAdmin, reply } = ctx;
    if (!ctx.isGroup) return reply("❌ Apenas em grupos!");
    if (!isAdmin && !ctx.isOwner) return reply("❌ Apenas admins!");
    if (!isBotAdmin) return reply("❌ Preciso ser admin!");
    await sock.groupSettingUpdate(jid, "not_announcement");
    await reply("🔓 Grupo aberto! Todos podem enviar mensagens. 🇧🇷");
  },

  async close(ctx) {
    const { sock, jid, isAdmin, isBotAdmin, reply } = ctx;
    if (!ctx.isGroup) return reply("❌ Apenas em grupos!");
    if (!isAdmin && !ctx.isOwner) return reply("❌ Apenas admins!");
    if (!isBotAdmin) return reply("❌ Preciso ser admin!");
    await sock.groupSettingUpdate(jid, "announcement");
    await reply("🔒 Grupo fechado! Apenas admins podem enviar. 🇧🇷");
  },

  async rename(ctx) {
    const { sock, jid, args, isAdmin, isBotAdmin, reply } = ctx;
    if (!ctx.isGroup) return reply("❌ Apenas em grupos!");
    if (!isAdmin && !ctx.isOwner) return reply("❌ Apenas admins!");
    if (!isBotAdmin) return reply("❌ Preciso ser admin!");
    if (!args[0]) return reply("❌ Uso: !rename Novo Nome");
    await sock.groupUpdateSubject(jid, args.join(" "));
    await reply(`✅ Grupo renomeado para: *${args.join(" ")}*`);
  },

  async desc(ctx) {
    const { sock, jid, args, isAdmin, isBotAdmin, reply } = ctx;
    if (!ctx.isGroup) return reply("❌ Apenas em grupos!");
    if (!isAdmin && !ctx.isOwner) return reply("❌ Apenas admins!");
    if (!isBotAdmin) return reply("❌ Preciso ser admin!");
    if (!args[0]) return reply("❌ Uso: !desc Nova descrição");
    await sock.groupUpdateDescription(jid, args.join(" "));
    await reply(`✅ Descrição atualizada!`);
  },

  async seticon(ctx) {
    const { msg, sock, jid, isAdmin, isBotAdmin, reply, react } = ctx;
    if (!ctx.isGroup) return reply("❌ Apenas em grupos!");
    if (!isAdmin && !ctx.isOwner) return reply("❌ Apenas admins!");
    if (!isBotAdmin) return reply("❌ Preciso ser admin!");

    const { downloadMediaMessage } = require("@whiskeysockets/baileys");
    let mediaMsg = msg;
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if (quoted?.imageMessage) mediaMsg = { message: quoted };

    if (!mediaMsg.message?.imageMessage && !msg.message?.imageMessage) {
      return reply("❌ Envie ou responda uma *imagem* com !seticon");
    }

    await react("⏳");
    try {
      const buffer = await downloadMediaMessage(msg, "buffer", {});
      await sock.updateProfilePicture(jid, buffer);
      await react("✅");
      await reply("✅ Foto do grupo atualizada!");
    } catch {
      await react("❌");
      await reply("❌ Erro ao atualizar foto do grupo.");
    }
  },

  async setbanner(ctx) {
    await ctx.reply("ℹ️ Use *!seticon* para atualizar a foto do grupo!");
  },
};
