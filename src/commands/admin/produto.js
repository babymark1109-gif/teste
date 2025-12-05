const discord = require('discord.js');
const { lojaChannelId, prodFooter } = require('../../../config.json');

module.exports = {
    name: 'produto',
    description: 'Anúnciar um produto.',
    type: discord.ApplicationCommandType.ChatInput,
    adminOnly: true,
    options: [
        {
            name: 'titulo',
            description: 'Titulo do produto.',
            type: discord.ApplicationCommandOptionType.String,
            required: true,
        },
        {
            name: 'mensagem',
            description: 'Descrição do Produto.',
            type: discord.ApplicationCommandOptionType.String,
            required: true,
        },
        {
            name: 'preco',
            description: 'Preço do produto.',
            type: discord.ApplicationCommandOptionType.String,
            required: true,
        },
        {
            name: 'imagem',
            description: 'URL da imagem do produto.',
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
        const lojaChannel = client.channels.cache.find(channel => channel.id === lojaChannelId);
        if (interaction.channel.id !== lojaChannelId) return interaction.reply({ content: `Você não pode utilizar esse comando nesse chat. Utilize ${lojaChannel}` });

        let titulo = interaction.options.getString("titulo")
        let desc = interaction.options.getString("mensagem")
        let img = interaction.options.getString("imagem")
        let preco = interaction.options.getString("preco")
        let cor = interaction.options.getString("cor") || "#000000";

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
            .setThumbnail(img)
            .addFields(
                { name: '**PREÇO:**', value: `${preco}` }
            )    
	        .setFooter({ text: prodFooter });
        
        const buyButtonsPainel = new discord.ActionRowBuilder()
        .addComponents(
            new discord.ButtonBuilder()
                .setCustomId('buyButton')
                .setLabel('COMPRAR')
                .setStyle('Success')
        )
        interaction.deferReply();
        interaction.deleteReply();
        return await interaction.channel.send({ embeds: [embed], components: [buyButtonsPainel]});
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