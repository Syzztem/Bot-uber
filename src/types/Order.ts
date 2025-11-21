import { Message, TextChannel } from "discord.js";

export class Order {
  telegramChatId: number;
  imagePath: string;
  txid: string;
  discordTicket?: Message;
  discordChannel?: TextChannel
  status : 'new' | 'paid' | 'processing' | 'shipped' | 'completed' = 'new';
  forward = false

  constructor(telegramChatId: number, imagePath: string) {
    this.telegramChatId = telegramChatId;
    this.imagePath = imagePath;
  }
}