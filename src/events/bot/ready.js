const discord = require('discord.js');
const { guildId, clientesRoleId, welcomeChannelId, welcomeRoleId, botStatus, welcomeMsgImg, welcomeMsgDesc1, welcomeMsgDesc2, welcomeMsgColor, welcomeMsgFooter } = require('../../../config.json');

module.exports = async (client) => {
	const updateStatus = async () => {
		let list = client.guilds.cache.get(guildId);
		try {
			await list.members.fetch();
			let role1 = list.roles.cache.get(clientesRoleId).members.map(m => m.user.id);
			const memberCount = role1.length;
			const { ActivityType } = require('discord.js')
			client.user.setPresence({ 
				activities: [{ 
					name: `${memberCount} ${botStatus}`, 
					type: ActivityType.Watching, 
				}], 
				status: 'online' 
			});		
			console.log(`${client.user.username} atualizou o status!`);
		} catch (err) {
			console.error(err);
		}
	};
	await updateStatus();
	setInterval(updateStatus, 30 * 60 * 1000);

	client.on('guildMemberAdd', async (member) => {
		const welcomeChannel = member.guild.channels.cache.get(welcomeChannelId);
		const welcomeRole = member.guild.roles.cache.get(welcomeRoleId);
		
		let name = member.user.tag
		let usericon = member.user.displayAvatarURL()
		const totalMembers = member.guild.memberCount;

		if (welcomeChannel) {

		  const embed = new discord.EmbedBuilder()
		  	.setAuthor({ name: name, iconURL: usericon })
			.setDescription(`${welcomeMsgDesc1} ${totalMembers} ${welcomeMsgDesc2}`)
			.setColor(welcomeMsgColor)
			.setImage(welcomeMsgImg)
			.setFooter({ text: welcomeMsgFooter });

		  welcomeChannel.send({ embeds: [embed]});

		  try {
			await member.roles.add(welcomeRole);
			console.log(`Adicionou tag ${welcomeRole.name} para ${member.user.tag}`);
		  } catch (error) {
			console.error(`Erro ao adicionar tag para ${member.user.tag}: ${error.message}`);
		  }

		}
	});
};