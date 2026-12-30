import { SlashCommandBuilder, EmbedBuilder, MessageFlags, PermissionFlagsBits } from 'discord.js';
import { getColor } from '../../config/bot.js';

const KEY = (guildId) => `guild:${guildId}:blake-partnerships';
const defaults = { settings: { publicEnabled: true, staffEnabled: true, managerRoleId: null, reviewChannelId: null }, applications: [] };

export default {
  data: new SlashCommandBuilder().setName('partnership-settings').setDescription('Configure Blake’s Bot partnership settings')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(s => s.setName('view').setDescription('View current partnership settings'))
    .addSubcommand(s => s.setName('public').setDescription('Enable or disable public partnership applications').addBooleanOption(o => o.setName('enabled').setDescription('Allow public applications').setRequired(true)))
    .addSubcommand(s => s.setName('staff').setDescription('Enable or disable staff partnership applications').addBooleanOption(o => o.setName('enabled').setDescription('Allow staff applications').setRequired(true)))
    .addSubcommand(s => s.setName('manager-role').setDescription('Set the role allowed to review partnerships').addRoleOption(o => o.setName('role').setDescription('Partnership manager role').setRequired(true)))
    .addSubcommand(s => s.setName('review-channel').setDescription('Set the channel for partnership review notifications').addChannelOption(o => o.setName('channel').setDescription('Review channel').setRequired(true))),
  category: 'Community',
  async execute(interaction) {
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) return interaction.reply({ content: 'You need Manage Server to change partnership settings.', flags: MessageFlags.Ephemeral });
    const data = await interaction.client.db.get(KEY(interaction.guildId), defaults);
    data.settings ||= { ...defaults.settings };
    data.applications ||= [];
    const sub = interaction.options.getSubcommand();
    if (sub === 'public') data.settings.publicEnabled = interaction.options.getBoolean('enabled');
    if (sub === 'staff') data.settings.staffEnabled = interaction.options.getBoolean('enabled');
    if (sub === 'manager-role') data.settings.managerRoleId = interaction.options.getRole('role').id;
    if (sub === 'review-channel') data.settings.reviewChannelId = interaction.options.getChannel('channel').id;
    await interaction.client.db.set(KEY(interaction.guildId), data);
    const s = data.settings;
    const embed = new EmbedBuilder().setColor(getColor('primary')).setTitle('⚙️ Partnership Settings')
      .addFields(
        { name: 'Public applications', value: s.publicEnabled ? 'Enabled' : 'Disabled', inline: true },
        { name: 'Staff applications', value: s.staffEnabled ? 'Enabled' : 'Disabled', inline: true },
        { name: 'Manager role', value: s.managerRoleId ? `<@&${s.managerRoleId}>` : 'Manage Server permission', inline: true },
        { name: 'Review channel', value: s.reviewChannelId ? `<#${s.reviewChannelId}>` : 'Not configured', inline: true },
        { name: 'Pending applications', value: String(data.applications.filter(a => a.status === 'pending').length), inline: true },
        { name: 'Accepted partnerships', value: String(data.applications.filter(a => a.status === 'accepted').length), inline: true }
      ).setFooter({ text: 'Blake’s Bot • Partnership Administration' });
    return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  }
};
