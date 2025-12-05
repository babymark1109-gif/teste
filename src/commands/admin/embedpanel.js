const discord = require("discord.js");

module.exports = {
  name: "embedpanel",
  description: "Abra o painel para criar um embed personalizado!",
  type: discord.ApplicationCommandType.ChatInput,
  adminOnly: true,
  options: [],
  run: async (client, interaction) => {
    if (!interaction.member.permissions.has("Administrator")) {
      return interaction.reply({
        content: "Você não tem permissões para isso.",
        ephemeral: true,
      });
    }

    let embedData = {
      title: "",
      description: "",
      color: "#0099ff",
      imageUrl: "",
    };
    let targetChannelId = null;
    let outsideMessage = "";

    function createEmbed({ title, description, color, imageUrl }) {
      try {
        const embed = new discord.EmbedBuilder()
          .setTitle(title || "Título padrão")
          .setDescription(description || "Descrição padrão")
          .setColor(color || "#0099ff")
          .setTimestamp();
        if (imageUrl) embed.setImage(imageUrl);
        return embed;
      } catch (error) {
        console.error("Erro ao criar embed:", error);
        return null;
      }
    }

    const embedPreview = createEmbed(embedData);

    const actionRow1 = new discord.ActionRowBuilder().addComponents(
      new discord.ButtonBuilder().setCustomId("edit_title").setLabel("Editar Título").setStyle(discord.ButtonStyle.Primary),
      new discord.ButtonBuilder().setCustomId("edit_description").setLabel("Editar Descrição").setStyle(discord.ButtonStyle.Primary),
      new discord.ButtonBuilder().setCustomId("edit_color").setLabel("Editar Cor").setStyle(discord.ButtonStyle.Primary)
    );

    const actionRow2 = new discord.ActionRowBuilder().addComponents(
      new discord.ButtonBuilder().setCustomId("edit_image").setLabel("Adicionar Imagem/GIF").setStyle(discord.ButtonStyle.Primary),
      new discord.ButtonBuilder().setCustomId("input_channel_id").setLabel("Inserir ID do Canal").setStyle(discord.ButtonStyle.Secondary),
      new discord.ButtonBuilder().setCustomId("send_embed").setLabel("Enviar Embed").setStyle(discord.ButtonStyle.Success),
      new discord.ButtonBuilder().setCustomId("outside_message").setLabel("Adicionar Mensagem Fora do Embed").setStyle(discord.ButtonStyle.Secondary)
    );

    await interaction.reply({
      content: "Configure seu embed usando os botões abaixo!",
      embeds: [embedPreview],
      components: [actionRow1, actionRow2],
      ephemeral: true,
    });

    const collector = interaction.channel.createMessageComponentCollector({ componentType: discord.ComponentType.Button, time: 300_000 });

    collector.on("collect", async (buttonInteraction) => {
      if (buttonInteraction.user.id !== interaction.user.id) return;

      const showModalSafe = async (modal) => {
        try {
          await buttonInteraction.showModal(modal);
        } catch (err) {
          console.error("Erro ao mostrar modal:", err);
        }
      };

      const makeModal = (customId, title, inputId, label, style, placeholder, required = true) => {
        return new discord.ModalBuilder()
          .setCustomId(customId)
          .setTitle(title)
          .addComponents(
            new discord.ActionRowBuilder().addComponents(
              new discord.TextInputBuilder()
                .setCustomId(inputId)
                .setLabel(label)
                .setStyle(style)
                .setPlaceholder(placeholder)
                .setRequired(required)
            )
          );
      };

      switch (buttonInteraction.customId) {
        case "edit_title":
          await showModalSafe(makeModal("title_modal", "Editar Título do Embed", "title_input", "Título", discord.TextInputStyle.Short, "Digite o título do embed"));
          break;
        case "edit_description":
          await showModalSafe(makeModal("description_modal", "Editar Descrição do Embed", "description_input", "Descrição", discord.TextInputStyle.Paragraph, "Digite a descrição do embed"));
          break;
        case "edit_color":
          await showModalSafe(makeModal("color_modal", "Editar Cor do Embed", "color_input", "Cor Hexadecimal", discord.TextInputStyle.Short, "#0099ff"));
          break;
        case "edit_image":
          await showModalSafe(makeModal("image_modal", "Adicionar Imagem/GIF ao Embed", "image_input", "Link da Imagem/GIF", discord.TextInputStyle.Short, "Digite o URL da imagem", false));
          break;
        case "input_channel_id":
          await showModalSafe(makeModal("channel_modal", "Inserir ID do Canal", "channel_input", "ID do Canal", discord.TextInputStyle.Short, "Digite o ID do canal"));
          break;
        case "outside_message":
          await showModalSafe(makeModal("outside_message_modal", "Adicionar Mensagem Fora do Embed", "outside_message_input", "Mensagem", discord.TextInputStyle.Paragraph, "Digite a mensagem que será enviada fora do embed"));
          break;
        case "send_embed":
          if (!targetChannelId) return buttonInteraction.reply({ content: "Insira o ID do canal antes de enviar o embed.", ephemeral: true });
          const channel = buttonInteraction.guild.channels.cache.get(targetChannelId);
          if (!channel) return buttonInteraction.reply({ content: "ID de canal inválido.", ephemeral: true });
          const finalEmbed = createEmbed(embedData);
          await channel.send({ embeds: [finalEmbed] });
          if (outsideMessage) await channel.send({ content: outsideMessage });
          await buttonInteraction.reply({ content: "Embed e mensagem enviados com sucesso!", ephemeral: true });
          break;
      }
    });

    client.on("interactionCreate", async (modalInteraction) => {
      if (!modalInteraction.isModalSubmit()) return;
      if (modalInteraction.user.id !== interaction.user.id) return;

      switch (modalInteraction.customId) {
        case "title_modal":
          embedData.title = modalInteraction.fields.getTextInputValue("title_input");
          break;
        case "description_modal":
          embedData.description = modalInteraction.fields.getTextInputValue("description_input");
          break;
        case "color_modal":
          embedData.color = modalInteraction.fields.getTextInputValue("color_input");
          break;
        case "image_modal":
          embedData.imageUrl = modalInteraction.fields.getTextInputValue("image_input");
          break;
        case "channel_modal":
          targetChannelId = modalInteraction.fields.getTextInputValue("channel_input");
          await modalInteraction.reply({ content: `ID do canal inserido: <#${targetChannelId}>`, ephemeral: true });
          return;
        case "outside_message_modal":
          outsideMessage = modalInteraction.fields.getTextInputValue("outside_message_input");
          await modalInteraction.reply({ content: "Mensagem fora do embed configurada!", ephemeral: true });
          return;
      }

      const updatedEmbed = createEmbed(embedData);
await modalInteraction.update({ embeds: [updatedEmbed] });
    });
  },
};