import { EmbedBuilder, MessageFlags } from 'discord.js';
import { getColor } from '../../config/bot.js';

const KEY = (guildId) => `guild:${guildId}:blake-partnerships`;
const defaults = { settings: { publicEnabled: true, staffEnabled: true, managerRoleId: null, reviewChannelId: null }, applications: [] };

export default {
  name: 'blake_partnership_application',
  async execute(interaction, client) {
    if (!interaction.inGuild()) {
      return interaction.reply({ content: 'Submit partnership applications inside a server.', flags: MessageFlags.Ephemeral });
    }

    const data = await client.db.get(KEY(interaction.guildId), defaults);
    data.settings ||= { ...defaults.settings };
    data.applications ||= [];

    const title = interaction.message?.embeds?.[0]?.title || '';
    const type = title.toLowerCase().includes('staff') ? 'staff' : 'public';
    const enabled = type === 'staff' ? data.settings.staffEnabled !== false : data.settings.publicEnabled !== false;
    if (!enabled) {
      return interaction.reply({ content: 'Applications of this type are currently closed.', flags: MessageFlags.Ephemeral });
    }

    const application = {
      id: `BP-${Date.now().toString(36).toUpperCase()}`,
      type,
      serverName: interaction.fields.getTextInputValue('server_name').trim(),
      contact: interaction.fields.getTextInputValue('contact').trim(),
      reason: interaction.fields.getTextInputValue('reason').trim(),
      userId: interaction.user.id,
      status: 'pending',
      submittedAt: new Date().toISOString()
    };

    data.applications.push(application);
    await client.db.set(KEY(interaction.guildId), data);

    const channelId = data.settings.reviewChannelId;
    if (channelId) {
      const channel = await interaction.guild.channels.fetch(channelId).catch(() => null);
      if (channel?.isTextBased()) {
        const embed = new EmbedBuilder()
          .setColor(getColor('primary'))
          .setTitle('📨 New Partnership Application')
          .addFields(
            { name: 'Application ID', value: application.id, inline: true },
            { name: 'Type', value: type === 'staff' ? 'Staff' : 'Public', inline: true },
            { name: 'Applicant', value: `<@${application.userId}>`, inline: true },
            { name: 'Community', value: application.serverName },
            { name: 'Contact', value: application.contact },
            { name: 'Reason', value: application.reason.slice(0, 1000) }
          )
          .setFooter({ text: 'Use /partnership-review to manage this application.' });
        await channel.send({ embeds: [embed] }).catch(() => {});
      }
    }

    return interaction.reply({
      content: `Your ${type} partnership application was submitted. Reference: **${application.id}**. Staff will review it.`,
      flags: MessageFlags.Ephemeral
    });
  }
};
