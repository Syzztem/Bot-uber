import { finalizeOrder, getOrderByTelegramChatId, telegramBot } from "../../bot";

telegramBot.onText(/\/finalize/, async (msg) => {
  const order = getOrderByTelegramChatId(msg.chat.id);
  if (!order || !order.discordChannel) {
    telegramBot.sendMessage(msg.chat.id, `No active order found.`);
    return;
  }
  // Finalize the order
  telegramBot.sendMessage(msg.chat.id, `Your order has been finalized.`);
  await finalizeOrder(order);
});