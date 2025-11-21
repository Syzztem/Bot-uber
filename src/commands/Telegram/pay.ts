import { forwardToFeed, getOrderByTelegramChatId, telegramBot } from "../../bot";

telegramBot.onText(/\/pay (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const resp = match[1];
    const order = getOrderByTelegramChatId(chatId);
    if (!order) {
      telegramBot.sendMessage(chatId, `No order found. Please send an image first.`);
      return;
    }
    const discordMessage = await forwardToFeed(`New Order, txid: ${resp}`, order.imagePath);
    if (order && discordMessage) {
      order.discordTicket = discordMessage;
    }
    await telegramBot.sendMessage(chatId, `Thank you! Your order is being processed.`);
})