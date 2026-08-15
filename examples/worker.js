// Minimal Telegram echo bot — Cloudflare Workers
// Jalankan: wrangler deploy
//
// Set dua secret dulu (jangan taruh di wrangler.toml):
//   wrangler secret put BOT_TOKEN        # token dari @BotFather
//   wrangler secret put WEBHOOK_SECRET   # string acak, mis. `openssl rand -hex 32`
//
// Set webhook + secret token (sekali):
//   curl -X POST "https://api.telegram.org/bot$BOT_TOKEN/setWebhook" \
//     -d "url=https://<worker>.workers.dev/" \
//     -d "secret_token=$WEBHOOK_SECRET"
//
// Webhook URL itu publik, jadi tanpa verifikasi secret_token siapa pun bisa
// mengirim update palsu ke Worker ini.

const MAX_TEXT_LENGTH = 1000;

export default {
  async fetch(request, env, ctx) {
    if (request.method !== "POST") {
      return new Response("method not allowed", { status: 405 });
    }

    if (!env.BOT_TOKEN || !env.WEBHOOK_SECRET) {
      return new Response("misconfigured", { status: 500 });
    }

    if (
      request.headers.get("x-telegram-bot-api-secret-token") !==
      env.WEBHOOK_SECRET
    ) {
      return new Response("forbidden", { status: 403 });
    }

    let update;
    try {
      update = await request.json();
    } catch {
      return new Response("bad request", { status: 400 });
    }

    // Hanya proses pesan teks, dan validasi bentuknya sebelum dipakai
    const message = update?.message;
    const chatId = message?.chat?.id;
    const text = message?.text;
    if (typeof chatId === "number" && typeof text === "string") {
      const url = `https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`;
      ctx.waitUntil(
        fetch(url, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text: `Kamu bilang: ${text.slice(0, MAX_TEXT_LENGTH)}`,
          }),
        })
      );
    }

    // Telegram butuh 200 OK cepat
    return new Response("ok");
  },
};
