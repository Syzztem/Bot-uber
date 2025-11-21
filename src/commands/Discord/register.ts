import { Events, Message, SlashCommandBuilder, TextChannel } from "discord.js";
import { discordBot, registerDiscordCommand, setGuild } from "../../bot";
import { setupGuild } from "../../utils/Discord/setupGuild";

registerDiscordCommand("register", async (message: Message) => {
    const username = message.author.username;
    if (!message.guild) {
        await message.reply("This command can only be used in a server.");
        return;
    }
    const guildChannel = message.channel as TextChannel;
    if (username !== 'lucide23' && username !== 'd.darwin_00') {
        await message.reply("You are not allowed to register the bot.");
        return;
    }
    const guild = await setupGuild(guildChannel.guild, guildChannel);
    await message.reply(`Bot registered on the server ${message.guild.name}!`);
    setGuild(guild);
});
