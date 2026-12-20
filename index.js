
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
  console.log("ID bot:", readyClient.user.id);

  try {
    const rest = new REST({ version: "10" }).setToken(TOKEN);

    await rest.put(
      Routes.applicationGuildCommands(
        readyClient.user.id,
        NEW_SERVER
      ),
      { body: commands }
    );

    console.log("Comenzile au fost înregistrate!");
  } catch (error) {
    console.error("Eroare comenzi:", error);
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

    // Răspuns public
    await interaction.deferReply({ ephemeral: false });

    try {
      const guild = await client.guilds.fetch(NEW_SERVER);
      const channels = await guild.channels.fetch();

      const channel = channels.find(c =>
        c &&
        c.isTextBased() &&
        typeof c.createInvite === "function" &&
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

      console.log("Invitație generată:", inviteLink);

      return interaction.editReply({
        content:
          "@everyone\n\n" +
          "🚀 **TRANSFER OG RPGV!**\n\n" +
          "Vino pe noul nostru server!\n\n" +
          "🔗 " + inviteLink + "\n\n" +
          "Te așteptăm! ❤️",
        allowedMentions: {
          parse: ["everyone"]
        }
      });

    } catch (error) {
      console.error("Eroare transfer:", error);

      return interaction.editReply(
        "Nu am putut crea invitația. Verifică dacă botul este pe serverul OG RPGV și are permisiunea Create Instant Invite."
      );
    }
  }

  if (interaction.commandName === "status") {
    return interaction.reply({
      content:
        "**RPGV Members Transfer**\n" +
        "Status: " + (transferStarted ? "Activ" : "Inactiv") + "\n" +
        "Invitație: " + (inviteLink || "Nu a fost generată încă"),
      ephemeral: true
    });
  }
});

if (!TOKEN) {
  console.error("EROARE: Nu există BOT_TOKEN în Render!");
  process.exit(1);
}

client.login(TOKEN).catch(error => {
  console.error("Eroare conectare:", error);
  process.exit(1);
});



