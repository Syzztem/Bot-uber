import { TextChannel } from "discord.js";
import { getGuild, getOrderByDiscordChannelId } from "../../bot";

export const archiveChannel = async (channel: TextChannel) =>{
  const guild = getGuild();
  if(!guild) console.error("No guild set");
  await channel.setParent(guild.archivedCategoryId); 
}