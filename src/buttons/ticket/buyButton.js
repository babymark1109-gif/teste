const discord = require('discord.js');
const { guildId, ticketCategory, ticketAuthor3, ticketDesc3, ticketColor5, ticketColor6, ticketColor7, ticketAuthor4, ticketDesc8, ticketDesc9, ticketColor8, ticketDetails, ticketDesc4, NotifyColor2, NotifyRole1, NotifyRole2, NotifyRole3 } = require('../../../config.json');

module.exports = {
    config: {
        customId: 'buyButton',
    },
    run: async (client, interaction) => {
        const guild = client.guilds.cache.get(interaction.guild.id);
        const hasOpenTicket = checkForOpenTicket(interaction.user, client);

        if (hasOpenTicket) {
            const errorEmbed = new discord.EmbedBuilder()
                .setDescription('Você já possui um ticket aberto! Encerre o atual para comprar por aqui.')
                .setColor(ticketColor5);

            return interaction.reply({ ephemeral: true, embeds: [errorEmbed] });
        }

        const ticketChannel = await guild.channels.create({
            name: `ticket-compra-encaminhada`,
            type: discord.ChannelType.GuildText,
            parent: ticketCategory,
            topic: `${interaction.user.id}`,
            permissionOverwrites: [
				{
					id: interaction.user.id,
					allow: [discord.PermissionFlagsBits.SendMessages, discord.PermissionFlagsBits.ViewChannel],
				},
				{
					id: interaction.guild.roles.everyone,
					deny: [discord.PermissionFlagsBits.ViewChannel],
                },
            ],
        });

        const ticketMenuEmbed = new discord.EmbedBuilder()
            .setAuthor({ name: ticketAuthor3 })
            .setDescription(ticketDesc3)
            .addFields([
                {
                    name: '**MOTIVO**',
                    value: `\`${ticketDetails}\``,
                    inline: true,
                }
            ])
            .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true, size: 1024 }))
            .setColor(ticketColor6)

        const confirmPurchase = new discord.EmbedBuilder()
            .setAuthor({ name: ticketAuthor4 })
            .setDescription(ticketDesc8)
            .setColor(ticketColor7)

        const ticketButtonsPainel = new discord.ActionRowBuilder()
            .addComponents(
                new discord.ButtonBuilder()
                    .setCustomId('endTicket')
                    .setLabel('Encerrar Ticket')
                    .setStyle('Secondary'),
                new discord.ButtonBuilder()
                    .setCustomId('addUserTicket')
                    .setLabel('Adicionar Usuário')
                    .setStyle('Primary'),
                new discord.ButtonBuilder()
                    .setCustomId('removeUserTicket')
                    .setLabel('Remover Usuário')
                    .setStyle('Danger')
            )

        await ticketChannel.send({ embeds: [ticketMenuEmbed], content: `||<@${interaction.user.id}>||`, components: [ticketButtonsPainel] });
        await ticketChannel.send({ embeds: [confirmPurchase] });

        const sucessEmbed = new discord.EmbedBuilder()
            .setDescription(ticketDesc9)
            .setColor(ticketColor8)

        const goToTicketChannelButton = new discord.ActionRowBuilder()
            .addComponents(
                new discord.ButtonBuilder()
                    .setLabel('Ir para Compra')
                    .setURL(ticketChannel.url)
                    .setStyle('Link')
            )

        await interaction.reply({embeds: [sucessEmbed], components: [goToTicketChannelButton], ephemeral: true});
        
        const targetRoles = [NotifyRole1, NotifyRole2, NotifyRole3];

        for (const roleName of targetRoles) {
            const targetRole = interaction.guild.roles.cache.find(role => role.name === roleName);
            
            if (targetRole) {
                const membersWithRole = targetRole.members.map(member => member.user);
                const notificationEmbed = new discord.EmbedBuilder()
                    .setDescription(`${ticketDesc4} <@${interaction.user.id}>.`)
                    .setColor(NotifyColor2);

                for (const memberWithRole of membersWithRole) {
                    try {
                        await memberWithRole.send({ embeds: [notificationEmbed] });
                    } catch (error) {
                        console.error(`Erro ao enviar mensagem para ${memberWithRole}: ${error.message}`);
                    }
                }
            }
        }
    },
};

function checkForOpenTicket(user, client) {
    const guild = client.guilds.cache.get(guildId);
    const guildChannels = guild.channels.cache;

    for (const channel of guildChannels.values()) {
        if (channel.name.startsWith('ticket')) {
            let ticketOwnerId = channel.topic;
            if (ticketOwnerId === user.id) {
                return true;
            }
        }
    }

    return false;
}
