import { ChannelType, Guild, TextChannel } from "discord.js";

export const createPrivateChannel = async (guild: Guild, channelName: string, userId: string, category?: string) : Promise<TextChannel> => {
  return await guild.channels.create({
    name: channelName,
    type: ChannelType.GuildText,
    permissionOverwrites: [
      {
        id: guild.roles.everyone, // Deny access to everyone
        deny: ['ViewChannel'],
      },
      {
        id: userId, // Allow access to the user
        allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory'],
      },
      {
        id: guild.members.me.user.id, // Allow access to the bot
        allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory', 'ManageMessages'],
      }
    ],
    parent: category, // Optional: set the parent category
  }).then(channel => {
    return channel as TextChannel;
  })
}