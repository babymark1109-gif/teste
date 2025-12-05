const discord = require('discord.js');
const { ticketChannelId, ticketAuthor2, ticketDesc5, ticketDesc6, ticketColor4, ticketImg } = require('../../../config.json');

module.exports = {
    name: 'ticket',
    description: 'Criar mensagem de ticket.',
    type: discord.ApplicationCommandType.ChatInput,
    adminOnly: true,
    run: async (client, interaction) => {
        if (!interaction.member.permissions.has('Administrator')) return interaction.reply({ content: 'Você não tem permissões para isso.', ephemeral: true });
        const ticketChannel = client.channels.cache.find(channel => channel.id === ticketChannelId);
        if (interaction.channel.id !== ticketChannelId) return interaction.reply({ content: `Você não pode utilizar esse comando nesse chat. Utilize ${ticketChannel}` });

        const embed = new discord.EmbedBuilder()
            .setTitle(ticketAuthor2)
            .setDescription(`${ticketDesc5} ${ticketDesc6}`)
            .setColor(ticketColor4)
            .setImage(ticketImg)

        const ticketRow = new discord.ActionRowBuilder()
            .addComponents(
                new discord.StringSelectMenuBuilder()
                    .setCustomId('ticketMenu')
                    .setPlaceholder('Selecione aqui o motivo')
                    .addOptions(
                        {
                            label: 'Dúvida',
                            description: 'Clique aqui para tirar sua dúvida.',
                            value: 'questionOption',
                        },
                        {
                            label: 'Compra',
                            description: 'Clique aqui para efetuar uma compra.',
                            value: 'buyOption',
                        },
                        {
                            label: 'Suporte',
                            description: 'Clique aqui para contatar o suporte.',
                            value: 'supportOption',
                        },
                        {
                            label: 'Parceria',
                            description: 'Clique aqui para falar sobre parceria.',
                            value: 'partnerOption',
                        },
                    )
            );

        interaction.deferReply();
        interaction.deleteReply();
        return await ticketChannel.send({ embeds: [embed], components: [ticketRow]});
    },
};