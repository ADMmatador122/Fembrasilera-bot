const os = require("os");
const { getSettings } = require("../settings");
const startTime = Date.now();

module.exports = {
  async status(ctx) {
    await ctx.reply(`🤖 *Status do bot*\n\n✅ Online\n💾 RAM: ${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB\n⚙️ Node: ${process.version}\n🇧🇷 fembrasileira 1.0`);
  },

  async uptime(ctx) {
    const ms = Date.now() - startTime;
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const h = Math.floor(m / 60);
    await ctx.reply(`⏱️ *Uptime:* ${h}h ${m % 60}min ${s % 60}s`);
  },

  async versao(ctx) {
    await ctx.reply("📦 *fembrasileira 1.0*\nVersão: 1.0.0\n🇧🇷 Bot brasileiro!");
  },

  async owner(ctx) {
    const settings = getSettings();
    await ctx.reply(`👑 *Dono:* wa.me/${settings.owners[0]}\n🇧🇷 fembrasileira 1.0`);
  },
};
