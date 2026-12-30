import { ActionRowBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, EmbedBuilder, MessageFlags } from 'discord.js';
import { getColor } from '../../../config/bot.js';

const KEY = (guildId) => `guild:${guildId}:blake-partnerships`;
const isManager = (member, settings) => member.permissions.has('ManageGuild') || Boolean(settings.managerRoleId && member.roles.cache.has(settings.managerRoleId));

export default {
  name: 'blake_partnership_menu',
  async execute(interaction) {
    const [choice] = interaction.values;
    const stored = await interaction.client.db.get(KEY(interaction.guildId), { settings: { publicEnabled: true, staffEnabled: true }, applications: [] });
    const data = stored && typeof stored === 'object' ? stored : { settings: { publicEnabled: true, staffEnabled: true }, applications: [] };
    data.settings ||= { publicEnabled: true, staffEnabled: true };
    data.applications ||= [];

    if (choice === 'directory') {
      const accepted = data.applications.filter(app => app.status === 'accepted');
      const embed = new EmbedBuilder().setColor(getColor('primary')).setTitle('📚 Accepted Partnerships')
        .setDescription(accepted.length ? accepted.slice(-20).map(app => `**${app.serverName}** — ${app.type === 'staff' ? 'Staff' : 'Public'}${app.invite ? `\n${app.invite}` : ''}`).join('\n\n') : 'There are no accepted partnerships yet.');
      return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }

    if (choice === 'mine') {
      const mine = data.applications.filter(app => app.userId === interaction.user.id);
      const embed = new EmbedBuilder().setColor(getColor('primary')).setTitle('📨 Your Partnership Applications')
        .setDescription(mine.length ? mine.slice(-10).map(app => `**${app.serverName}** — ${app.type} — **${app.status}**${app.note ? `\nStaff note: ${app.note}` : ''}`).join('\n\n') : 'You have not submitted a partnership application.');
      return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }

    const staff = choice === 'staff';
    if (staff && !data.settings.staffEnabled) return interaction.reply({ content: 'Staff partnership applications are currently disabled.', flags: MessageFlags.Ephemeral });
    if (!staff && !data.settings.publicEnabled) return interaction.reply({ content: 'Public partnership applications are currently disabled.', flags: MessageFlags.Ephemeral });

    const modal = new ModalBuilder().setCustomId(`blake_partnership_apply:${staff ? 'staff' : 'public'}`).setTitle(staff ? 'Staff Partnership Request' : 'Public Partnership Request');
    const server = new TextInputBuilder().setCustomId('server_name').setLabel('Community / server name').setStyle(TextInputStyle.Short).setMaxLength(80).setRequired(true);
    const invite = new TextInputBuilder().setCustomId('server_invite').setLabel('Permanent Discord invite (optional)').setStyle(TextInputStyle.Short).setMaxLength(200).setRequired(false);
    const contact = new TextInputBuilder().setCustomId('contact').setLabel(staff ? 'Staff contact and role' : 'Owner / contact person').setStyle(TextInputStyle.Short).setMaxLength(100).setRequired(true);
    const reason = new TextInputBuilder().setCustomId('reason').setLabel('Why should we partner?').setStyle(TextInputStyle.Paragraph).setMaxLength(1000).setRequired(true);
    modal.addComponents(new ActionRowBuilder().addComponents(server), new ActionRowBuilder().addComponents(invite), new ActionRowBuilder().addComponents(contact), new ActionRowBuilder().addComponents(reason));
    return interaction.showModal(modal);
  }
};
