require('dotenv').config();
const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.DirectMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.DirectMessages,
    ], 
    partials: [
        Partials.Message, 
        Partials.GuildMember, 
        Partials.Reaction, 
        Partials.User, 
        Partials.Channel, 
        Partials.GuildScheduledEvent,
    ],
});

// Sistema de Status alternando
client.on("ready", () => {
    const activities = [
        { name: `https://www.twitch.tv/tenazgamer`, type: 3 }, // Assistindo
        { name: `Império Gamer`, type: 0 }, // Jogando
        { name: `Ten Years Gone - Led Zeppelin`, type: 2 }, // Ouvindo
    ];

    let i = 0;
    setInterval(() => {
        if (i >= activities.length) i = 0;
        client.user.setActivity(activities[i]);
        console.log(`Atualizando status para: ${activities[i].name}`);
        i++;
    }, 10 * 500); // Atualiza a cada 5 segundos
});

['commands'].forEach(f => client[f] = new Collection());
['node', 'discord'].forEach(f => require(`./src/node_module/${f}`)(client));

client.login(process.env.TOKEN);