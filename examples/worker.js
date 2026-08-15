// Minimal Telegram echo bot — Cloudflare Workers
// Jalankan: wrangler deploy  (setelah set BOT_TOKEN via `wrangler secret put BOT_TOKEN`)
//
// Cara set webhook (sekali):
//   curl -X POST "https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<worker>.workers.dev/"
//
// Catatan: jangan lupa set BOT_TOKEN di wrangler.toml [vars] ATAU via secret.
// Di production, gunakan secret (wrangler secret put BOT_TOKEN) agar token tidak masuk git.

import { ok, parseUpdate, sendMessage, textMessage } from "./lib/telegram.js";

export default {
  async fetch(request, env, ctx) {
    const update = await parseUpdate(request);
    const message = textMessage(update);

    if (message) {
      // Balas pesan yang diterima (echo) di background supaya webhook cepat balas 200
      ctx.waitUntil(sendMessage(env, message.chatId, `Kamu bilang: ${message.text}`));
    }

    return ok();
  },
};
