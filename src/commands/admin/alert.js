const discord = require('discord.js');

module.exports = {
    name: 'alerta',
    description: 'Mandar um alerta.',
    type: discord.ApplicationCommandType.ChatInput,
    adminOnly: true,
    options: [
        {
            name: 'titulo',
            description: 'Titulo do alerta.',
            type: discord.ApplicationCommandOptionType.String,
            required: true,
        },
        {
            name: 'mensagem',
            description: 'Mensagem do alerta.',
            type: discord.ApplicationCommandOptionType.String,
            required: true,
        },
        {
            name: 'imagem',
            description: 'URL da imagem do alerta.',
            type: discord.ApplicationCommandOptionType.String,
            required: false,
        },
        {
            name: 'cor',
            description: 'Cor do embed (hexadecimal).',
            type: discord.ApplicationCommandOptionType.String,
            required: false,
        },
    ],
    run: async (client, interaction) => {
        if (!interaction.member.permissions.has('Administrator')) return interaction.reply({ content: 'Você não tem permissões para isso.', ephemeral: true });

        let titulo = interaction.options.getString("titulo")
        let desc = interaction.options.getString("mensagem")
        let img = interaction.options.getString("imagem");
        let cor = interaction.options.getString("cor") || "#000000";
        let nome = interaction.member.user.tag

        if (cor && !/^#([0-9A-Fa-f]{6})$/.test(cor)) {
            return interaction.reply({ content: 'Cor inválida. Certifique-se de fornecer um código hexadecimal de seis dígitos começando com #.', ephemeral: true });
        }

        if (img && !isValidURL(img)) {
            return interaction.reply({ content: 'URL de imagem inválida.', ephemeral: true });
        }

        const embed = new discord.EmbedBuilder()
            .setColor(cor)
            .setTitle(titulo)
            .setDescription(desc)
            .setImage(img)
            .setTimestamp()
	        .setFooter({ text: `Enviado por ${nome}` });

        interaction.deferReply();
        interaction.deleteReply();
        try {
            return await interaction.channel.send({ embeds: [embed]});
        } catch (error) {
            console.error(`Erro ao enviar mensagem o alerta: ${error.message}`);
        }
    },
};

function isValidURL(string) {
    try {
        new URL(string);
        return true;
    } catch (error) {
        return false;
    }
}