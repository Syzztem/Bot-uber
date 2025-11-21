import { Message } from "discord.js";
import { finalizeOrder, getOrderByDiscordChannelId, registerDiscordCommand, telegramBot } from "../../bot";

registerDiscordCommand("finalize", async (message: Message) => {
    const order = getOrderByDiscordChannelId(message.channel.id);
    if (!order || !order.discordChannel) {
        await message.reply("No active order found in this channel.");
        return;
    }
    // Finalize the order
    await telegramBot.sendMessage(order.telegramChatId, `Your order has been finalized. If you encountered any issue, please contact support.`);
    await finalizeOrder(order);
})