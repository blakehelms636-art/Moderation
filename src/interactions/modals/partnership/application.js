import { EmbedBuilder, MessageFlags } from 'discord.js';
import { getColor } from '../../../config/bot.js';

const KEY = (guildId) => `guild:${guildId}:blake-partnerships';

export default {
  name: 'blake_partnership_apply',
  async execute(interaction) {
    if (!interaction.inGuild()) return interaction.reply({ content: 'This form must be submitted in a server.', flags: MessageFlags.Ephemeral });
    const type = interaction.customId.endsWith('_staff') ? 'staff' : 'public';
    const stored = await interaction.client.db.get(KEY(interaction.guildId), { settings: { publicEnabled: true, staffEnabled: true }, applications: [] });
    const data = stored && typeof stored === 'object' ? stored : { settings: { publicEnabled: true, staffEnabled: true }, applications: [] };
    data.applications ||= [];
    const serverName = interaction.fields.getTextInputValue('server_name').trim();
    const invite = interaction.fields.getTextInputValue('server_invite').trim();
    const contact = interaction.fields.getTextInputValue('contact').trim();
    const reason = interaction.fields.getTextInputValue('reason').trim();
    const duplicate = data.applications.find(app => app.userId === interaction.user.id && app.serverName.toLowerCase() === serverName.toLowerCase() && app.status === 'pending');
    if (duplicate) return interaction.reply({ content: 'You already have a pending application for that community.', flags: MessageFlags.Ephemeral });
    const application = { id: `P-${Date.now().toString(36).toUpperCase()}`, guildId: interaction.guildId, userId: interaction.user.id, username: interaction.user.tag, type, serverName, invite, contact, reason, status: 'pending', createdAt: new Date().toISOString(), reviewedBy: null, note: '' };
    data.applications.push(application);
    await interaction.client.db.set(KEY(interaction.guildId), data);
    const embed = new EmbedBuilder().setColor(getColor('success')).setTitle('✅ Partnership application submitted')
      .setDescription(`Your **${type} partnership** request for **${serverName}** is now pending staff review.\nApplication ID: \`${application.id}\``);
    return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  }
};
