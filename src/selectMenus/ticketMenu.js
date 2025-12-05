const discord = require('discord.js');
const { ticketWarn1, ticketCategory, ticketDesc1, ticketDesc2, ticketDesc3, ticketDesc4, ticketAuthor1, ticketColor1, ticketColor2, ticketColor3, NotifyRole1, NotifyRole2, NotifyRole3, NotifyColor1 } = require('../../config.json');

module.exports = {
    config: {
        customId: 'ticketMenu',
    },
    run: async (client, interaction) => {
        const guild = client.guilds.cache.get(interaction.guild.id);
        const guildChannels = guild.channels.cache;
        const ticketChannelName = `ticket-${interaction.user.username.toLowerCase()}`;

        const errorEmbed = new discord.EmbedBuilder()
            .setDescription(ticketWarn1)
            .setColor(ticketColor3)

        for (const channel of guildChannels.values()) {
            if (channel.name.startsWith('ticket')) {
                let ticketOwnerId = channel.topic;
                if (ticketOwnerId === interaction.user.id) {
                    return interaction.reply({ ephemeral: true, embeds: [errorEmbed] });
                }
            }
        }

        const ticketChannel = await guild.channels.create({
            name: `${ticketChannelName}`,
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


        let ticketOption = '';
        let tckDescrip = ticketDesc1

        if (interaction.values[0] === 'questionOption') {
            ticketOption = 'Dúvida';
        } else if (interaction.values[0] === 'buyOption') {
            ticketOption = 'Compra';
        } else if (interaction.values[0] === 'supportOption') {
            ticketOption = 'Suporte';
        } else if (interaction.values[0] === 'partnerOption') {
            ticketOption = 'Parceria';
        }

        if (ticketOption === 'Dúvida') {
            tckDescrip = ticketDesc2
        }

        const ticketMenuEmbed = new discord.EmbedBuilder()
            .setAuthor({ name: ticketAuthor1 })
            .setDescription(tckDescrip)
            .addFields([
                {
                    name: '**MOTIVO**',
                    value: `\`${ticketOption}\``,
                    inline: true,
                }
            ])
            .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true, size: 1024 }))
            .setColor(ticketColor1)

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

        const sucessEmbed = new discord.EmbedBuilder()
            .setDescription(ticketDesc3)
            .setColor(ticketColor2)

        const goToTicketChannelButton = new discord.ActionRowBuilder()
            .addComponents(
                new discord.ButtonBuilder()
                    .setLabel('Ir para Ticket')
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
                    .setColor(NotifyColor1);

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