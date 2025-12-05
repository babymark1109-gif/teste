const discord = require('discord.js');
const { payUser1, payUser2, payData1, payData2, payQR1, payQR2, payColor1, payColor2 } = require('../../../config.json');

module.exports = {
    name: 'pay',
    description: 'Enviar informações de pagamento.',
    type: discord.ApplicationCommandType.ChatInput,
    adminOnly: true,
    options: [
        {
            name: 'cobrador',
            description: 'Usuário a ser pago.',
            type: discord.ApplicationCommandOptionType.User,
            required: true,
        },
        {
            name: 'metodo',
            description: 'Método de pagamento.',
            type: discord.ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: 'Pix', value: 'PIX' },
            ],
        },
        {
            name: 'valor',
            description: 'Valor do produto (utilize . para n° decimais)',
            type: discord.ApplicationCommandOptionType.String,
            required: true,
        },
        {
            name: 'pacote',
            description: 'Pacote escolhido.',
            type: discord.ApplicationCommandOptionType.String,
            required: true,
        },
    ],
    run: async (client, interaction) => {
        const cobrador = interaction.options.getUser('cobrador');
        const metodo = interaction.options.getString('metodo');
        const valor = interaction.options.getString('valor');
        const pacote = interaction.options.getString('pacote');
        let dados = "";

        const specificUser1 = payUser1;
        const specificUser2 = payUser2;

        if (metodo === 'PIX' && cobrador.id === specificUser1){
            dados = payData1;

            const embed = new discord.EmbedBuilder()
            .setTitle(`PAGAMENTO POR ${metodo}`)
            .setDescription(`Você estará pagando R$${valor} para: <@${cobrador.id}>.`)
            .addFields(
                { name: 'Produto:', value: `${pacote}` },
		        { name: '**DADOS**', value: `${dados}`, inline: true },
            )
            .setImage(payQR1)
            .setColor(payColor1);

            await interaction.reply({ embeds: [embed] });

        } else if (metodo === 'PIX' && cobrador.id === specificUser2) {
            dados = payData2;

            const embed = new discord.EmbedBuilder()
            .setTitle(`> PAGAMENTO POR ${metodo}`)
            .setDescription(`Você estará pagando R$${valor} para: <@${cobrador.id}>.`)
            .addFields(
                { name: 'Produto:', value: `${pacote}` },
                { name: 'Dados', value: `${dados}`, inline: true },
            )
            .setImage(payQR2)
            .setColor(payColor2);
            

            await interaction.reply({ embeds: [embed] });
        } else {
            await interaction.reply({ content: 'Cobrador invalido.', ephemeral: true });
        }
    },
};
