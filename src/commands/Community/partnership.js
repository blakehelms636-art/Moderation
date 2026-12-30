import { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, MessageFlags } from 'discord.js';
import { getColor } from '../../config/bot.js';

export default {
  data: new SlashCommandBuilder()
    .setName('partnership')
    .setDescription('Open Blake’s Bot partnership options'),
  category: 'Community',
  async execute(interaction) {
    if (!interaction.inGuild()) {
      return interaction.reply({ content: 'Use this command inside a server.', flags: MessageFlags.Ephemeral });
    }
    const embed = new EmbedBuilder()
      .setColor(getColor('primary'))
      .setTitle('🤝 Blake’s Bot | Partnerships')
      .setDescription('Choose the partnership area you want to open. Public and staff partnership applications are handled separately.')
      .addFields(
        { name: 'Public partnerships', value: 'Apply to partner your community with this server.', inline: true },
        { name: 'Staff partnerships', value: 'Submit a staff-to-staff collaboration request.', inline: true },
        { name: 'Partnership directory', value: 'View accepted partnerships and their status.', inline: true }
      )
      .setFooter({ text: 'Blake’s Bot • Partnership Center' });
    const menu = new StringSelectMenuBuilder()
      .setCustomId('blake_partnership_menu')
      .setPlaceholder('Choose a partnership option')
      .addOptions(
        { label: 'Public Partnership', value: 'public', description: 'Apply on behalf of a community', emoji: '🌐' },
        { label: 'Staff Partnership', value: 'staff', description: 'Request a staff collaboration', emoji: '🛡️' },
        { label: 'Accepted Partnerships', value: 'directory', description: 'View approved partnerships', emoji: '📚' },
        { label: 'My Applications', value: 'mine', description: 'Check your submitted applications', emoji: '📨' }
      );
    return interaction.reply({ embeds: [embed], components: [new ActionRowBuilder().addComponents(menu)] });
  }
};
