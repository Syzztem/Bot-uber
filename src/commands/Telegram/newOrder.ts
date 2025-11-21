import TelegramBot from "node-telegram-bot-api";
import { forwardToFeed, createOrder, telegramBot } from "../../bot";
import { telegramToken as token } from "../../bot";

const approvedMessage = " Paiement\n\nMerci de ta confiance.\n\nTu peux effectuer ton paiement en Litecoin (LTC) ou en Solana (SOL). Une fois le paiement réalisé, envoie-moi le TXID (preuve de transaction) avec /pay [txid] pour que je puisse valider ton accès.\n\nAdresse Solana (SOL)\n\n9iF3kmmHQj92Ycw5CNzkMW5mkHfJZRVPthyFvrkejZRu\n\nAdresse Litecoin (LTC)\n\nLZkufNjQAEigmm1aVkrsCwufz2HBaQQF72\n\n9iF3kmmHQj92Ycw5CNzkMW5mkHfJZRVPthyFvrkejZRu\n\nAdresse Litecoin (LTC)\n\nLZkufNjQAEigmm1aVkrsCwufz2HBaQQF72"

export const newOrder = async (msg: TelegramBot.Message) => {
    try {
        const chatId = msg.chat.id;
        // Photos are sent as an array of PhotoSize objects, last one is highest resolution
        const photos = msg.photo;
        if (!photos || photos.length === 0) {
            await telegramBot.sendMessage(chatId, 'No photo found in the message.');
            return;
        }

        const best = photos.pop();
        const fileId = best.file_id;

        // Get file info to obtain the file path on Telegram servers
        const fileInfo = await telegramBot.getFile(fileId);
        const filePath = fileInfo.file_path;
        if (!filePath) {
            await telegramBot.sendMessage(chatId, 'Could not retrieve file path.');
            return;
        }

        // Prepare local download path
        const fs = require('fs');
        const path = require('path');
        const downloadsDir = path.resolve(__dirname, '..', 'downloads');
        if (!fs.existsSync(downloadsDir)) fs.mkdirSync(downloadsDir, { recursive: true });

        const localFilename = `${chatId}.jpg`;
        const localPath = path.join(downloadsDir, localFilename);

        const url = `https://api.telegram.org/file/bot${token}/${filePath}`;

        const https = require('https');
        const fileStream = fs.createWriteStream(localPath);
        await new Promise((resolve, reject) => {
            https.get(url, (res) => {
                if (res.statusCode !== 200) return reject(new Error(`Failed to get file: ${res.statusCode}`));
                res.pipe(fileStream);
                fileStream.on('finish', () => {
                    fileStream.close();
                    resolve(null);
                });
            }).on('error', (err) => reject(err));
        });

        console.log(`Photo saved to ${localPath}`);
        createOrder(chatId, localPath);
        await telegramBot.sendMessage(chatId, approvedMessage);
    } catch (err) {
        console.error('Photo handler error', err);
        if (msg && msg.chat && msg.chat.id) {
            await telegramBot.sendMessage(msg.chat.id, 'Sorry, there was an error processing your image.');
        }
    }
}