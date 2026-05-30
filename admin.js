const { updateGroupSettings, getGroupSettings } = require("../settings");

module.exports = {
  // Banir/Remover membro
  async ban(ctx) {
    const { sock, jid, msg, args, isAdmin, isBotAdmin, reply, react, groupMetadata } = ctx;
    if (!ctx.isGroup) return reply("❌ Este comando é apenas para grupos!");
    if (!isAdmin && !ctx.isOwner) return reply("❌ Apenas admins podem usar este comando!");
    if (!isBotAdmin) return reply("❌ Preciso ser admin para banir membros!");

    let target = msg.message?.extendedTextMessage?.contextInfo?.participant;
    if (!target && args[0]) target = args[0].replace(/[^0-9]/g, "") + "@s.whatsapp.net";
    if (!target) return reply("❌ Marque um membro ou mencione o número para banir!");

    await react("⏳");
    await sock.groupParticipantsUpdate(jid, [target], "remove");
    await react("✅");
    await reply(`✅ Membro removido com sucesso! 🇧🇷`);
  },

  // Alias de ban
  async kick(ctx) {
    return module.exports.ban(ctx);
  },

  // Adicionar membro
  async add(ctx) {
    const { sock, jid, args, isAdmin, isBotAdmin, reply } = ctx;
    if (!ctx.isGroup) return reply("❌ Este comando é apenas para grupos!");
    if (!isAdmin && !ctx.isOwner) return reply("❌ Apenas admins podem usar este comando!");
    if (!isBotAdmin) return reply("❌ Preciso ser admin para adicionar membros!");
    if (!args[0]) return reply("❌ Uso: !add 5511999999999");

    const number = args[0].replace(/[^0-9]/g, "") + "@s.whatsapp.net";
    await reply("⏳ Adicionando membro...");
    try {
      await sock.groupParticipantsUpdate(jid, [number], "add");
      await reply(`✅ Membro adicionado com sucesso! 🇧🇷`);
    } catch {
      await reply("❌ Não consegui adicionar. O número pode não estar no WhatsApp.");
    }
  },

  // Promover a admin
  async promote(ctx) {
    const { sock, jid, msg, args, isAdmin, isBotAdmin, reply } = ctx;
    if (!ctx.isGroup) return reply("❌ Este comando é apenas para grupos!");
    if (!isAdmin && !ctx.isOwner) return reply("❌ Apenas admins podem usar este comando!");
    if (!isBotAdmin) return reply("❌ Preciso ser admin para promover membros!");

    let target = msg.message?.extendedTextMessage?.contextInfo?.participant;
    if (!target && args[0]) target = args[0].replace(/[^0-9]/g, "") + "@s.whatsapp.net";
    if (!target) return reply("❌ Marque ou mencione o membro para promover!");

    await sock.groupParticipantsUpdate(jid, [target], "promote");
    await reply(`✅ Membro promovido a admin! 👑`);
  },

  // Rebaixar admin
  async demote(ctx) {
    const { sock, jid, msg, args, isAdmin, isBotAdmin, reply } = ctx;
    if (!ctx.isGroup) return reply("❌ Este comando é apenas para grupos!");
    if (!isAdmin && !ctx.isOwner) return reply("❌ Apenas admins podem usar este comando!");
    if (!isBotAdmin) return reply("❌ Preciso ser admin para rebaixar membros!");

    let target = msg.message?.extendedTextMessage?.contextInfo?.participant;
    if (!target && args[0]) target = args[0].replace(/[^0-9]/g, "") + "@s.whatsapp.net";
    if (!target) return reply("❌ Marque ou mencione o admin para rebaixar!");

    await sock.groupParticipantsUpdate(jid, [target], "demote");
    await reply(`✅ Admin rebaixado! ⬇️`);
  },

  // Mutar grupo (fechar mensagens)
  async mute(ctx) {
    const { sock, jid, isAdmin, isBotAdmin, reply } = ctx;
    if (!ctx.isGroup) return reply("❌ Este comando é apenas para grupos!");
    if (!isAdmin && !ctx.isOwner) return reply("❌ Apenas admins podem usar este comando!");
    if (!isBotAdmin) return reply("❌ Preciso ser admin para mutar o grupo!");

    await sock.groupSettingUpdate(jid, "announcement");
    updateGroupSettings(jid, "muted", true);
    await reply("🔇 Grupo mutado! Apenas admins podem enviar mensagens.");
  },

  // Desmutar grupo
  async unmute(ctx) {
    const { sock, jid, isAdmin, isBotAdmin, reply } = ctx;
    if (!ctx.isGroup) return reply("❌ Este comando é apenas para grupos!");
    if (!isAdmin && !ctx.isOwner) return reply("❌ Apenas admins podem usar este comando!");
    if (!isBotAdmin) return reply("❌ Preciso ser admin para desmutar o grupo!");

    await sock.groupSettingUpdate(jid, "not_announcement");
    updateGroupSettings(jid, "muted", false);
    await reply("🔊 Grupo desmutado! Todos podem enviar mensagens agora.");
  },

  // Pegar link do grupo
  async link(ctx) {
    const { sock, jid, isAdmin, reply } = ctx;
    if (!ctx.isGroup) return reply("❌ Este comando é apenas para grupos!");
    if (!isAdmin && !ctx.isOwner) return reply("❌ Apenas admins podem usar este comando!");

    const code = await sock.groupInviteCode(jid);
    await reply(`🔗 *Link do grupo:*\nhttps://chat.whatsapp.com/${code}`);
  },

  // Revogar link do grupo
  async revoke(ctx) {
    const { sock, jid, isAdmin, isBotAdmin, reply } = ctx;
    if (!ctx.isGroup) return reply("❌ Este comando é apenas para grupos!");
    if (!isAdmin && !ctx.isOwner) return reply("❌ Apenas admins podem usar este comando!");
    if (!isBotAdmin) return reply("❌ Preciso ser admin para revogar o link!");

    await sock.groupRevokeInvite(jid);
    await reply("♻️ Link do grupo revogado com sucesso!");
  },

  // Marcar todos
  async tagall(ctx) {
    const { sock, jid, isAdmin, reply, groupMetadata } = ctx;
    if (!ctx.isGroup) return reply("❌ Este comando é apenas para grupos!");
    if (!isAdmin && !ctx.isOwner) return reply("❌ Apenas admins podem usar este comando!");

    const participants = groupMetadata.participants;
    const mentions = participants.map((p) => p.id);
    let text = "📢 *Atenção a todos!* 🇧🇷\n\n";
    for (const p of participants) {
      text += `@${p.id.replace("@s.whatsapp.net", "")} `;
    }

    await sock.sendMessage(jid, { text, mentions }, { quoted: ctx.msg });
  },

  // Marcar todos sem aparecer o @
  async hidetag(ctx) {
    const { sock, jid, args, isAdmin, groupMetadata } = ctx;
    if (!ctx.isGroup) return ctx.reply("❌ Este comando é apenas para grupos!");
    if (!isAdmin && !ctx.isOwner) return ctx.reply("❌ Apenas admins podem usar este comando!");

    const participants = groupMetadata.participants;
    const mentions = participants.map((p) => p.id);
    const text = args.join(" ") || "📢 Mensagem do admin!";

    await sock.sendMessage(jid, { text, mentions }, { quoted: ctx.msg });
  },

  // Antilink
  async antilink(ctx) {
    const { jid, args, isAdmin, reply } = ctx;
    if (!ctx.isGroup) return reply("❌ Este comando é apenas para grupos!");
    if (!isAdmin && !ctx.isOwner) return reply("❌ Apenas admins podem usar este comando!");

    const status = args[0] === "on";
    updateGroupSettings(jid, "antilink", status);
    await reply(`🔗 Antilink *${status ? "ativado" : "desativado"}*!`);
  },

  // Welcome
  async welcome(ctx) {
    const { jid, args, isAdmin, reply } = ctx;
    if (!ctx.isGroup) return reply("❌ Este comando é apenas para grupos!");
    if (!isAdmin && !ctx.isOwner) return reply("❌ Apenas admins podem usar este comando!");

    const status = args[0] === "on";
    updateGroupSettings(jid, "welcome", status);
    await reply(`👋 Boas-vindas *${status ? "ativadas" : "desativadas"}*!`);
  },

  // Definir mensagem de boas-vindas
  async setwelcome(ctx) {
    const { jid, args, isAdmin, reply } = ctx;
    if (!ctx.isGroup) return reply("❌ Este comando é apenas para grupos!");
    if (!isAdmin && !ctx.isOwner) return reply("❌ Apenas admins podem usar este comando!");
    if (!args[0]) return reply("❌ Uso: !setwelcome Mensagem aqui. Use {user} para mencionar.");

    updateGroupSettings(jid, "welcomeMsg", args.join(" "));
    await reply(`✅ Mensagem de boas-vindas definida!\n\n${args.join(" ")}`);
  },

  // Antispam
  async antispam(ctx) {
    const { jid, args, isAdmin, reply } = ctx;
    if (!ctx.isGroup) return reply("❌ Este comando é apenas para grupos!");
    if (!isAdmin && !ctx.isOwner) return reply("❌ Apenas admins podem usar este comando!");

    const status = args[0] === "on";
    updateGroupSettings(jid, "antispam", status);
    await reply(`🚫 Antispam *${status ? "ativado" : "desativado"}*!`);
  },
};
