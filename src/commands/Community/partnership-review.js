import { SlashCommandBuilder, EmbedBuilder, MessageFlags, PermissionFlagsBits } from 'discord.js';
import { getColor } from '../../config/bot.js';

const KEY = (guildId) => `guild:${guildId}:blake-partnerships';

export default {
  data: new SlashCommandBuilder().setName('partnership-review').setDescription('Review partnership applications')
    .addSubcommand(s => s.setName('list').setDescription('List pending partnership applications'))
    .addSubcommand(s => s.setName('accept').setDescription('Accept an application').addStringOption(o => o.setName('id').setDescription('Application ID').setRequired(true)).addStringOption(o => o.setName('note').setDescription('Optional staff note').setRequired(false)))
    .addSubcommand(s => s.setName('deny').setDescription('Deny an application').addStringOption(o => o.setName('id').setDescription('Application ID').setRequired(true)).addStringOption(o => o.setName('note').setDescription('Reason').setRequired(false)))
    .addSubcommand(s => s.setName('remove').setDescription('Remove an accepted partnership').addStringOption(o => o.setName('id').setDescription('Application ID').setRequired(true)).addStringOption(o => o.setName('note').setDescription('Reason').setRequired(false))),
  category: 'Community',
  async execute(interaction) {
    const data = await interaction.client.db.get(KEY(interaction.guildId), { settings: {}, applications: [] });
    data.settings ||= {};
    data.applications ||= [];
    const member = await interaction.guild.members.fetch(interaction.user.id);
    const manager = member.permissions.has(PermissionFlagsBits.ManageGuild) || Boolean(data.settings.managerRoleId && member.roles.cache.has(data.settings.managerRoleId));
    if (!manager) return interaction.reply({ content: 'You are not allowed to review partnership applications.', flags: MessageFlags.Ephemeral });
    const sub = interaction.options.getSubcommand();
    if (sub === 'list') {
      const pending = data.applications.filter(a => a.status === 'pending');
      const embed = new EmbedBuilder().setColor(getColor('primary')).setTitle('📋 Pending Partnership Applications')
        .setDescription(pending.length ? pending.slice(0, 20).map(a => `**${a.id}** — ${a.serverName} (${a.type}) • <@${a.userId}>\nContact: ${a.contact}\nReason: ${a.reason.slice(0, 250)}`).join('\n\n') : 'No pending applications.');
      return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }
    const id = interaction.options.getString('id');
    const app = data.applications.find(a => a.id === id);
    if (!app) return interaction.reply({ content: 'Application not found. Check the ID and try again.', flags: MessageFlags.Ephemeral });
    const note = interaction.options.getString('note') || '';
    app.status = sub === 'accept' ? 'accepted' : sub === 'deny' ? 'denied' : 'removed';
    app.note = note;
    app.reviewedBy = interaction.user.id;
    app.reviewedAt = new Date().toISOString();
    await interaction.client.db.set(KEY(interaction.guildId), data);
    const applicant = await interaction.client.users.fetch(app.userId).catch(() => null);
    if (applicant) await applicant.send(`Your ${app.type} partnership application for **${app.serverName}** was **${app.status}**.${note ? ` Staff note: ${note}` : ''}`).catch(() => {});
    return interaction.reply({ embeds: [new EmbedBuilder().setColor(getColor(sub === 'accept' ? 'success' : 'warning')).setTitle('Partnership Updated').setDescription(`**${app.serverName}** is now marked **${app.status}**.`)], flags: MessageFlags.Ephemeral });
  }
};
