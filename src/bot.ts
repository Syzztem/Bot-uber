import TgBot from 'node-telegram-bot-api';
import discord, { Events, Message } from 'discord.js';
import { Order } from './types/Order';
import { createPrivateChannel } from './utils/Discord/createPrivateChannel';
import { archiveChannel } from './utils/Discord/archiveChannel';
import { Guild } from './types/Discord/Guild';
import { newOrder } from './commands/Telegram/newOrder';

export const telegramToken = '8407854612:AAFIbcPbxsh3XRZ3t3rKqb7HWQV-KgRmxDw'
export const telegramBot = new TgBot(telegramToken, { polling: true });
export const discordBot = new discord.Client({ intents: [
  discord.GatewayIntentBits.Guilds,
  discord.GatewayIntentBits.GuildMessages,
  discord.GatewayIntentBits.MessageContent,
  discord.GatewayIntentBits.GuildMessageReactions,
  discord.GatewayIntentBits.MessageContent
], partials: [
  discord.Partials.Message,
  discord.Partials.Channel,
  discord.Partials.Reaction
]});
const discordCommandMap = new Map<string, Function>();
const currentOrders = new Array<Order>();
let guild: Guild | null = null;

export const registerDiscordCommand = (name: string, handler: Function) => {
  discordCommandMap.set(`!${name}`, handler);
}

export const setGuild = (g: Guild) => {
  guild = g;
}

export const getGuild = () : Guild | null => {
  return guild;
}

export const createOrder = (telegramChatId: number, imagePath: string) => {
  const order = new Order(telegramChatId, imagePath);
  currentOrders.push(order);
}

export const finalizeOrder = async (order: Order) => {
  await order.discordChannel.send(`The order has been finalized. Archiving this channel.`);
  order.forward = false;
  await archiveChannel(order.discordChannel);
  const index = currentOrders.findIndex(o => o.telegramChatId === order.telegramChatId);
  if (index !== -1) {
    currentOrders.splice(index, 1);
  }
}

export const getOrderByTelegramChatId = (telegramChatId: number) : Order | undefined => {
  return currentOrders.find(o => o.telegramChatId === telegramChatId);
}

export const getOrderByDiscordChannelId = (discordChannelId: string) : Order | undefined => {
  return currentOrders.find(o => o.discordChannel?.id === discordChannelId);
}

export const forwardToFeed = (message: string, picture?: string) : Promise<Message> => {
  if (!guild) {
    console.error('No guild set for forwarding to feed');
    return Promise.reject();
  }
  return guild.feedChannel.send({ content: message, files: picture ? [picture] : [] });
}

discordBot.once(discord.Events.ClientReady, (readyClient) => {
  console.log(`Discord bot is up! Registered on guilds ${readyClient.guilds.cache.map(g => g.name).join(', ')}`);
});

discordBot.login('MTQyNjY2MDQyMDEwNTY3MDcxOA.GXsiyo.lWQMEraWt5bom3JiHzGoZ5US-r-u7nhYsGV_tw');

import './commands/Telegram/start';
import './commands/Telegram/pay';
import './commands/Telegram/finalize';

import './commands/Discord/register';
import './commands/Discord/finalize';

telegramBot.onText(/[^\/]*/, (msg) => {
  const order = getOrderByTelegramChatId(msg.chat.id);
  if (order && order.forward && msg.text) {
    order.discordChannel.send(msg.text);
  }
});

discordBot.on(Events.MessageCreate, async (message) => {
    if (message.author.bot || !message.guild) return;
    if (!message.content.startsWith("!")) {
      const order = getOrderByDiscordChannelId(message.channel.id);
    if (message.attachments.size > 0) {
      const attachmentUrls = message.attachments.map(att => att.url);
      if (order && order.forward) {
        attachmentUrls.forEach(url => {
          telegramBot.sendPhoto(order.telegramChatId, url);
        });
      }
    }
      if (order && order.forward) {
        telegramBot.sendMessage(order.telegramChatId, message.content);
      }
      return
    };
    const args = message.content.slice(1).trim().split(/ +/);
    const command = args.shift().toLowerCase();
    const commandHandler = discordCommandMap.get(`!${command}`);
    if (commandHandler) {
        await commandHandler(message);
    }
});

discordBot.on(Events.MessageReactionAdd, async (reaction, user) => {
  if (!guild) {
    console.error('No guild set for handling reactions');
    return;
  }
  try {
    if (reaction.partial) await reaction.fetch();
    if (reaction.message.partial) await reaction.message.fetch();

    const message = reaction.message;
    const order = currentOrders.find(o => o.discordTicket?.id === message.id);
    if (!order) {
      console.error('No ticket found for reaction message');
      return;
    }
    const channel = await createPrivateChannel(reaction.message.guild, `ticket-${order.telegramChatId}`, user.id, guild.orderCategoryId);
    order.forward = true
    channel.send(`This is the start of the conversation with a customer. Every message will be forwarded to them on Telegram. Please be polite and professional.`);
    telegramBot.sendMessage(order.telegramChatId, 'Your order is being taken care of. You can now chat with an operator.');
    order.discordChannel = channel;
  } catch (err) {
    console.error('Error handling MessageReactionAdd:', err);
  }
});

telegramBot.on('photo', async (msg) => {
  const order = getOrderByTelegramChatId(msg.chat.id);
  if (!order) return newOrder(msg);
  if (!order.forward) return;
  const photos = msg.photo;
  if (!photos || photos.length === 0) return;
  const best = photos.pop();
  const fileId = best.file_id;
  const fileInfo = await telegramBot.getFile(fileId);
  const filePath = fileInfo.file_path;
  if (!filePath) return;
  const url = `https://api.telegram.org/file/bot${telegramToken}/${filePath}`;
  order.discordChannel.send({ files: [url] });
});