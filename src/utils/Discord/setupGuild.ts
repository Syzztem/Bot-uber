import { Guild, GuildChannel, ChannelType, TextChannel } from "discord.js";
import { Guild as BotGuild } from "../../types/Discord/Guild";

export const setupGuild = async (guild: Guild, feedChannel: TextChannel) : Promise<BotGuild> => {
	// Ensure there's a category called 'Orders' and one called 'Archived'
	try {
		const existingCategories = guild.channels.cache.filter(
			(c) => c.type === ChannelType.GuildCategory
		);

		const ensureCategory = async (name: string) => {
			const found = existingCategories.find(
				(c) => c.name.toLowerCase() === name.toLowerCase()
			);
			if (found) return found as GuildChannel;
			// create the category
			const created = await guild.channels.create({
				name,
				type: ChannelType.GuildCategory,
			});
			return created;
		};

		const [ordersCategory, archivedCategory] = await Promise.all([
			ensureCategory("Orders"),
			ensureCategory("Archived"),
		]);
    const botGuild = new BotGuild(guild.name, feedChannel, ordersCategory.id, archivedCategory.id);
    return botGuild;
	} catch (err) {
		// Keep errors non-fatal for setup routines; caller can log if needed
		console.error(`setupGuild: failed to ensure categories: ${(err as Error).message}`);
    return Promise.reject(err);
	}
};