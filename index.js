const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  PermissionFlagsBits
} = require("discord.js");

const TOKEN = process.env.BOT_TOKEN;

const OLD_SERVER = "1426996878372769885";
const NEW_SERVER = "1479959757438845101";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    
  ]
});

let transferStarted = false;
let joinedCount = 0;
let inviteLink = null;

const commands = [
  new SlashCommandBuilder()
    .setName("transfer")
    .setDescription("Generează invitația OG RPGV")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  new SlashCommandBuilder()
    .setName("status")
    .setDescription("Verifică progresul invitațiilor")
].map(command => command.toJSON());

client.once("ready", async () => {
  console.log(`Bot conectat: ${client.user.tag}`);

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  await rest.put(
    Routes.applicationGuildCommands(client.user.id, NEW_SERVER)
    { body: commands }
  );

  console.log("Comenzile au fost înregistrate!");
});

client.on("guildMemberAdd", member => {
  if (member.guild.id === NEW_SERVER && transferStarted) {
    joinedCount++;
    console.log(`Membru nou în OG RPGV! Total: ${joinedCount}`);
  }
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "transfer") {
    if (!interaction.memberPermissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({
        content: "Nu ai permisiune!",
        ephemeral: true
      });
    }

    const oldGuild = await client.guilds.fetch(OLD_SERVER);
    const newGuild = await client.guilds.fetch(NEW_SERVER);

    if (!oldGuild || !newGuild) {
      return interaction.reply({
        content: "Nu găsesc serverele!",
        ephemeral: true
      });
    }

    const channel = newGuild.channels.cache.find(
      c => c.isTextBased() && c.permissionsFor(client.user).has("CreateInstantInvite")
    );

    if (!channel) {
      return interaction.reply({
        content: "Nu găsesc un canal unde pot crea invitații!",
        ephemeral: true
      });
    }

    const invite = await channel.createInvite({
      maxAge: 1000,
      maxUses: 1000,
      unique: true,
      reason: "Invitație pentru OG RPGV"
    });

    inviteLink = invite.url;
    transferStarted = true;
    joinedCount = 0;

    await interaction.reply({
      content:
        `**Invitația OG RPGV este pregătită!**\n${https://discord.gg/r8zS4WYfA}\n\n` +
        `Server vechi: ${oldGuild.name}\n` +
        `Server nou: ${newGuild.name}\n` +
        `Distribuie invitația membrilor care doresc să se alăture.`,
      ephemeral: true
    });
  }

  if (interaction.commandName === "status") {
    await interaction.reply({
      content:
        `**RPGV Members Transfer**\n` +
        `Status: ${transferStarted ? "Activ" : "Oprit"}\n` +
        `Membri noi înregistrați de la pornire: ${joinedCount}`,
      ephemeral: true
    });
  }
});

if (!TOKEN) {
  console.error("Lipsește BOT_TOKEN!");
} else {
  client.login(TOKEN);
}
