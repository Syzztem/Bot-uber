import { TextChannel } from "discord.js"

export class Guild {
  name: string
  feedChannel: TextChannel
  orderCategoryId: string
  archivedCategoryId: string

  constructor(name: string, feedChannel: TextChannel, orderCategoryId: string, archivedCategoryId: string) {
    this.name = name
    this.feedChannel = feedChannel
    this.orderCategoryId = orderCategoryId
    this.archivedCategoryId = archivedCategoryId
  }
}