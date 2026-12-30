import { EmbedBuilder, MessageFlags, ModalBuilder, ActionRowBuilder, TextInputBuilder, TextInputStyle } from 'discord.js';
import { getColor } from '../../config/bot.js';

const KEY = (guildId) => `guild:${guildId}:blake-partnerships`;
const defaults = { settings: { publicEnabled: true, staffEnabled: true, managerRoleId: null, reviewChannelId: null }, applications: [] };

export default {
  name: 'blake_partnership_menu',
  async execute(interaction, client) {
    if (!interaction.inGuild()) {
      return interaction.reply({ content: 'Use this menu inside a server.', flags: MessageFlags.Ephemeral });
    }

    const choice = interaction.values[0];
    const data = await client.db.get(KEY(interaction.guildId), defaults);
    const settings = data?.settings || defaults.settings;

    if (choice === 'public' || choice === 'staff') {
      const enabled = choice === 'public' ? settings.publicEnabled !== false : settings.staffEnabled !== false;
      if (!enabled) {
        return interaction.reply({
          content: `The ${choice} partnership application system is currently closed by this server's staff.`,
          flags: MessageFlags.Ephemeral
        });
      }

      const modal = new ModalBuilder()
        .setCustomId(`blake_partnership_application:${choice}`)
        .setTitle(choice === 'staff' ? 'Staff Partnership Application' : 'Public Partnership Application');

      const serverName = new TextInputBuilder()
        .setCustomId('server_name')
        .setLabel('Community / server name')
        .setStyle(TextInputStyle.Short)
        .setMaxLength(80)
        .setRequired(true);

      const contact = new TextInputBuilder()
        .setCustomId('contact')
        .setLabel('Invite link or staff contact')
        .setStyle(TextInputStyle.Short)
        .setMaxLength(150)
        .setRequired(true);

      const reason = new TextInputBuilder()
        .setCustomId('reason')
        .setLabel('Why would you like to partner?')
        .setStyle(TextInputStyle.Paragraph)
        .setMaxLength(1000)
        .setRequired(true);

      modal.addComponents(
        new ActionRowBuilder().addComponents(serverName),
        new ActionRowBuilder().addComponents(contact),
        new ActionRowBuilder().addComponents(reason)
      );
      return interaction.showModal(modal);
    }

    if (choice === 'directory') {
      const accepted = (data?.applications || []).filter(app => app.status === 'accepted');
      const embed = new EmbedBuilder()
        .setColor(getColor('primary'))
        .setTitle('🤝 Accepted Partnerships')
        .setDescription(accepted.length
          ? accepted.slice(0, 20).map(app => `• **${app.serverName}** — ${app.type === 'staff' ? 'Staff' : 'Public'} partnership`).join('\n')
          : 'There are no accepted partnerships listed yet.')
        .setFooter({ text: 'Blake’s Bot • Partnership Directory' });
      return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }

    if (choice === 'mine') {
      const mine = (data?.applications || []).filter(app => app.userId === interaction.user.id);
      const embed = new EmbedBuilder()
        .setColor(getColor('primary'))
        .setTitle('📨 Your Partnership Applications')
        .setDescription(mine.length
          ? mine.slice(-10).reverse().map(app => `**${app.serverName}** — ${app.status} (${app.id})`).join('\n')
          : 'You have not submitted a partnership application in this server.')
        .setFooter({ text: 'Blake’s Bot • Partnership Center' });
      return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }

    return interaction.reply({ content: 'That partnership option is not available.', flags: MessageFlags.Ephemeral });
  }
};
