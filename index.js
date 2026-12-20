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
    GatewayIntentBits.GuildMembers
  ]
});

let transferRunning = false;
let transferStatus = "Nu a început";

const commands = [
  new SlashCommandBuilder()
    .setName("transfer")
    .setDescription("Pornește trimiterea invitațiilor")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  new SlashCommandBuilder()
    .setName("status")
    .setDescription("Verifică statusul transferului"),

  new SlashCommandBuilder()
    .setName("stop")
    .setDescription("Oprește transferul")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
].map(command => command.toJSON());

client.once("ready", async () => {
  console.log(`Conectat ca ${client.user.tag}`);

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  await rest.put(
    Routes.applicationCommands(client.user.id),
    { body: commands }
  );

  console.log("Comenzile au fost înregistrate!");
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "transfer") {
    if (!interaction.memberPermissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({
        content: "Nu ai permisiunea necesară.",
        ephemeral: true
      });
    }

    if (transferRunning) {
      return interaction.reply({
        content: "Transferul este deja pornit!",
        ephemeral: true
      });
    }

    const oldGuild = client.guilds.cache.get(OLD_SERVER);
    const newGuild = client.guilds.cache.get(NEW_SERVER);

    if (!oldGuild || !newGuild) {
      return interaction.reply({
        content: "Botul nu găsește unul dintre servere.",
        ephemeral: true
      });
    }

    await interaction.reply({
      content: "Serverele au fost identificate. Urmează configurarea invitațiilor voluntare.",
      ephemeral: true
    });

    transferStatus = "Serverele au fost identificate";
  }

  if (interaction.commandName === "status") {
    await interaction.reply({
      content: `Status: ${transferStatus}`,
      ephemeral: true
    });
  }

  if (interaction.commandName === "stop") {
    transferRunning = false;
    transferStatus = "Oprit";
    await interaction.reply({
      content: "Proces oprit.",
      ephemeral: true
    });
  }
});

if (!TOKEN) {
  console.error("Lipsește BOT_TOKEN!");
} else {
  client.login(TOKEN);
}