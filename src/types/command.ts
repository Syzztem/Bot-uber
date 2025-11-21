import discord from 'discord.js';

export default class Command {
  constructor(
    public name: string,
    public description: string,
    public execute: (interaction: discord.Interaction) => Promise<void>
  ) {}
}
