const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  PermissionFlagsBits,
  PermissionsBitField,
  Events
} = require("discord.js");

const TOKEN = process.env.BOT_TOKEN;

const NEW_SERVER = "1479959757438845101";

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

let inviteLink = null;
let transferStarted = false;

const commands = [
  new SlashCommandBuilder()
    .setName("transfer")
    .setDescription("Generează invitația pentru OG RPGV")
    .setDefaultMemberPermissions(
      PermissionFlagsBits.Administrator
    ),

  new SlashCommandBuilder()
    .setName("status")
    .setDescription("Verifică statusul transferului")
].map(command => command.toJSON());

client.once(Events.ClientReady, async readyClient => {
  console.log(`Bot conectat: ${readyClient.user.tag}`);

  try {
    const rest = new REST({ version: "10" }).setToken(TOKEN);

    const registered = await rest.put(
      Routes.applicationGuildCommands(
        readyClient.user.id,
        NEW_SERVER
      ),
      { body: commands }
    );

    console.log(
      console.log(`Bot conectat: ${readyClient.user.tag}`);
console.log("ID bot:", readyClient.user.id);
console.log("ID aplicație:", readyClient.application.id);
    );
  } catch (error) {
    console.error("Eroare la înregistrarea comenzilor:", error);
  }
});

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "transfer") {
    if (
      !interaction.memberPermissions?.has(
        PermissionFlagsBits.Administrator
      )
    ) {
      return interaction.reply({
        content: "Nu ai permisiunea necesară!",
        ephemeral: true
      });
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      const guild = await client.guilds.fetch(NEW_SERVER);
      const channels = await guild.channels.fetch();

      const channel = channels.find(c =>
        c &&
        c.isTextBased() &&
        c.permissionsFor(client.user)?.has([
          PermissionsBitField.Flags.ViewChannel,
          PermissionsBitField.Flags.CreateInstantInvite
        ])
      );

      if (!channel) {
        return interaction.editReply(
          "Nu găsesc un canal unde pot crea invitații. Verifică permisiunile botului."
        );
      }

      const invite = await channel.createInvite({
        maxAge: 0,
        maxUses: 0,
        unique: true,
        reason: "Invitație OG RPGV"
      });

      inviteLink = invite.url;
      transferStarted = true;

      return interaction.editReply(
        `**Invitația OG RPGV este pregătită!**\n\n${inviteLink}\n\n` +
        `Membrii trebuie să intre singuri folosind invitația.`
      );
    } catch (error) {
      console.error("Eroare transfer:", error);

      return interaction.editReply(
        "Nu am putut crea invitația. Verifică dacă botul este în OG RPGV și are permisiunile necesare."
      );
    }
  }

  if (interaction.commandName === "status") {
    return interaction.reply({
      content:
        `**RPGV Members Transfer**\n` +
        `Status: ${transferStarted ? "Activ" : "Inactiv"}\n` +
        `Invitație: ${inviteLink || "Nu a fost generată încă"}`,
      ephemeral: true
    });
  }
});

if (!TOKEN) {
  console.error("EROARE: Nu există BOT_TOKEN în Render!");
} else {
  client.login(TOKEN).catch(error => {
    console.error("Eroare la conectarea botului:", error);
  });
}
