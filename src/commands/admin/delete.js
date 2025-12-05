const discord = require('discord.js');

module.exports = {
    name: 'deletar',
    description: 'Deleta mensagens.',
    type: discord.ApplicationCommandType.ChatInput,
    adminOnly: true,
    options: [
        {
            name: 'quantidade',
            description: 'Quantidade de mensagens',
            type: discord.ApplicationCommandOptionType.Integer,
            required: true,
        },
    ],
    run: async (client, interaction) => {
        if (!interaction.member.permissions.has('Administrator')) return interaction.reply({ content: 'Você não tem permissões para isso.', ephemeral: true });

        const amount = interaction.options.getInteger('quantidade') || 1;

        if (amount < 1 || amount > 100) {
            return interaction.reply({ content: 'Por favor coloque um número entre 1 e 100.', ephemeral: true });
        }

        try {
            const messages = await interaction.channel.bulkDelete(amount, true);
            interaction.reply({ content: `Deletou ${messages.size} mensagens.`, ephemeral: true });
        } catch (error) {
            console.error('Erro ao deletar mensagens:', error);
            interaction.reply({ content: 'Um erro ocorreu enquanto deletava as mensagens.', ephemeral: true });
        }
    },    
};
