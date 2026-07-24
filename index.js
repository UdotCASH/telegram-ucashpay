'use strict';

const { Telegraf } = require('telegraf');

const BOT_TOKEN = process.env.BOT_TOKEN;
const CLOUD = process.env.UCASH_CLOUD_TOKEN;
const BASE = (process.env.UCASH_BASE_URL || 'https://pay.u.cash').replace(/\/+$/, '');

if (!BOT_TOKEN || !CLOUD) {
	console.error('Set BOT_TOKEN (Telegram) and UCASH_CLOUD_TOKEN in the environment.');
	process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);

// /pay <amount> [currency] [title...]
bot.command('pay', (ctx) => {
	const args = ctx.message.text.split(/\s+/).slice(1);
	const amount = args[0];
	const currency = args[1] || 'USD';
	const title = args.slice(2).join(' ');
	if (!amount) {
		return ctx.reply('Usage: /pay <amount> [currency] [title]\nExample: /pay 10 USD Pro plan');
	}
	const params = new URLSearchParams({ cloud: CLOUD, amount, currency });
	if (title) params.set('title', title);
	const url = `${BASE}/embed.php?${params.toString()}`;
	return ctx.reply(`Pay with U.CASH (${amount} ${currency}):\n${url}`);
});

bot.start((ctx) => ctx.reply('Send /pay <amount> [currency] [title] to create a U.CASH Pay link.'));

bot.launch();
console.log('telegram-ucashpay running');

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
