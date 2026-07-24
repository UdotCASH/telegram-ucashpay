'use strict';

const { Telegraf } = require('telegraf');

const AGENT_BASE = (process.env.UCASH_AGENT_BASE || 'https://agents.u.cash').replace(/\/+$/, '');
const UXC_API_KEY = process.env.UXC_API_KEY || '';
const BASE = (process.env.UCASH_BASE_URL || 'https://pay.u.cash').replace(/\/+$/, '');

let CLOUD = process.env.UCASH_CLOUD_TOKEN || '';

async function loadCreds() {
	let botToken = process.env.BOT_TOKEN || '';
	if (UXC_API_KEY) {
		try {
			const res = await fetch(`${AGENT_BASE}/v1/integrations`, { headers: { 'X-Api-Key': UXC_API_KEY } });
			const j = await res.json();
			if (j && j.telegram) {
				botToken = j.telegram.bot_token || botToken;
			}
		} catch (e) {
			console.error('Could not read Telegram creds from pay.u.cash /v1/integrations:', e.message);
		}
	}
	return botToken;
}

(async () => {
	const token = await loadCreds();
	if (!token) {
		console.error('No Telegram token. Set BOT_TOKEN (env) or store it in pay.u.cash Settings and set UXC_API_KEY.');
		process.exit(1);
	}

	const bot = new Telegraf(token);

	// /pay <amount> [currency] [title...]
	bot.command('pay', (ctx) => {
		if (!CLOUD) {
			return ctx.reply('Not configured: set the store Cloud Token (UCASH_CLOUD_TOKEN) or configure it in pay.u.cash.');
		}
		const args = ctx.message.text.split(/\s+/).slice(1);
		const amount = args[0];
		const currency = args[1] || 'USD';
		const title = args.slice(2).join(' ');
		if (!amount) {
			return ctx.reply('Usage: /pay <amount> [currency] [title]\nExample: /pay 10 USD Pro plan');
		}
		const params = new URLSearchParams({ cloud: CLOUD, amount, currency });
		if (title) params.set('title', title);
		return ctx.reply(`Pay with U.CASH (${amount} ${currency}):\n${BASE}/embed.php?${params.toString()}`);
	});

	bot.start((ctx) => ctx.reply('Send /pay <amount> [currency] [title] to create a U.CASH Pay link.'));

	bot.launch();
	console.log('telegram-ucashpay running');

	process.once('SIGINT', () => bot.stop('SIGINT'));
	process.once('SIGTERM', () => bot.stop('SIGTERM'));
})();
