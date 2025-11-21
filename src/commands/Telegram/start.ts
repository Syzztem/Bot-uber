import { telegramBot } from "../../bot";

telegramBot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id
    telegramBot.sendMessage(chatId, `Welcome ${msg.from.first_name}`, {
        "reply_markup": {
            "keyboard": [
                [
                    { text: "Commander"},
                ],
            ]
    }});
});
