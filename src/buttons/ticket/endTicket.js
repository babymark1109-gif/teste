const discord = require('discord.js');
const { createTranscript } = require('discord-html-transcripts');
const { ticketLogId } = require('../../../config.json');

module.exports = {
    config: {
        customId: 'endTicket',
    },
    run: async (client, interaction) => {
        if (!interaction.member.permissions.has('Administrator')) return interaction.reply({ content: 'Você não tem permissões para isso.', ephemeral: true });

        const transcript = await createTranscript(interaction.channel, {
            limit: -1,
            returnBuffer: false,
            filename: `ticket-${interaction.user.username}.html`,
        });

        const transcriptEmbed = new discord.EmbedBuilder()
        .setAuthor({ name: `${interaction.guild.name}'s Transcripts`, iconURL: interaction.guild.iconURL() })
        .addFields(
            { name: `Fechado por`, value: `${interaction.user.tag}` }
        )
        .setColor('Red')
        .setTimestamp()
        .setThumbnail(interaction.guild.iconURL())
        .setFooter({ text: `${interaction.guild.name}'s Tickets`})

        const sucessEmbed = new discord.EmbedBuilder()
        .setDescription('O ticket será encerrado em **10 segundos**.')
        .setColor('#000000')

        await interaction.deferReply({ ephemeral: true });
        await interaction.deleteReply();
        
        interaction.channel.send({embeds: [sucessEmbed]});
        
        const ticketLogChannel = client.channels.cache.find(channel => channel.id === ticketLogId);
        ticketLogChannel.send({
            embeds: [transcriptEmbed],
            files: [transcript],
        });

        setTimeout(() => {
            try {
                interaction.channel.delete();
            } catch (err) {
                console.log(err);
                return;
            }
        }, 10000);

    },
}