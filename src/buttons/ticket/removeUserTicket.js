const discord = require('discord.js');

module.exports = {
    config: {
        customId: 'removeUserTicket',
    },
    run: async (client, interaction) => {
        if (!interaction.member.permissions.has('Administrator')) return interaction.reply({ content: 'Você não tem permissões para isso.', ephemeral: true });

        const mentionEmbed = new discord.EmbedBuilder()
            .setDescription('Forneça o ID do usuário que deseja remover do ticket.')
            .setColor('#000000');

        await interaction.deferReply({ ephemeral: true });
        await interaction.followUp({ embeds: [mentionEmbed] });

        const filter = (msg) => msg.author.id === interaction.user.id && msg.content.trim();
        const collector = interaction.channel.createMessageCollector({ filter, time: 30000, max: 1 });

        collector.on('collect', async (collected) => {

            if (collected.channel.id !== interaction.channelId) {
                return;
            }

            const userId = collected.content.trim();

            try {
                const mentionedMember = await interaction.guild.members.fetch(userId);

                if (mentionedMember) {

                    const ticketChannelName = interaction.channel.name;

                    const ticketChannel = interaction.guild.channels.cache.find(channel => channel.name === ticketChannelName && channel.type === discord.ChannelType.GuildText);

                    const allTextChannels = interaction.guild.channels.cache.filter(channel => channel.type === discord.ChannelType.GuildText);

                    if (ticketChannel && ticketChannel.type === discord.ChannelType.GuildText) {

                        const existingPermissions = ticketChannel.permissionsFor(mentionedMember);

                        if (existingPermissions && (existingPermissions.has(discord.PermissionFlagsBits.ViewChannel) || existingPermissions.has(discord.PermissionFlagsBits.SendMessages))) {
                            try {
                                await ticketChannel.permissionOverwrites.create(mentionedMember.id, {
                                    ViewChannel: false,
                                    SendMessages: false,
                                });
                        
                                await interaction.followUp(`Usuário <@${mentionedMember.user.id}> foi removido do ticket.`);
                            } catch (error) {
                                console.error(`Error removing user to ticket: ${error}`);
                                await interaction.followUp('Ocorreu um erro ao remover o usuário do ticket.');
                            }
                        } else {
                            await interaction.followUp('O usuário mencionado não está adicionado ao ticket.');
                        }
                    } else {
                        await interaction.followUp('Canal do ticket não encontrado.');
                    }
                }
            } catch (error) {
                console.error(`Erro ao procurar membro: ${error}`);
                await interaction.followUp('Ocorreu um erro ao processar o usuário.');
            }
        });

        collector.on('end', (collected, reason) => {
            if (reason === 'time') {
                interaction.followUp('Tempo expirado. Execute o comando novamente.');
            }
        });
    },
};
