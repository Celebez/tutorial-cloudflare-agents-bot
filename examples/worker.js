// Minimal Telegram echo bot — Cloudflare Workers
// Jalankan: wrangler deploy  (setelah set BOT_TOKEN via `wrangler secret put BOT_TOKEN`)
//
// Cara set webhook (sekali):
//   curl -X POST "https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<worker>.workers.dev/"
//
// Catatan: jangan lupa set BOT_TOKEN di wrangler.toml [vars] ATAU via secret.
// Di production, gunakan secret (wrangler secret put BOT_TOKEN) agar token tidak masuk git.

async function sendMessage(token, chatId, text) {
  const resp = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text }),
  });

  if (!resp.ok) {
    // Telegram kirim detail error di body (mis. 401 token salah, 403 bot diblokir)
    const detail = await resp.text().catch(() => "<no body>");
    throw new Error(`sendMessage gagal: ${resp.status} ${resp.statusText} — ${detail}`);
  }
}

export default {
  async fetch(request, env, ctx) {
    let update;
    try {
      update = await request.json();
    } catch (err) {
      // Telegram hanya kirim JSON; log request lain supaya tidak hilang tanpa jejak
      console.error("Body bukan JSON valid:", err);
      return new Response("bad request", { status: 400 });
    }

    // Hanya proses pesan teks
    const message = update?.message;
    if (message?.text) {
      if (!env.BOT_TOKEN) {
        // Misconfigurasi: gagal keras biar kelihatan di log/dashboard, bukan diam-diam no-op
        console.error("BOT_TOKEN belum diset (wrangler secret put BOT_TOKEN)");
        return new Response("misconfigured: BOT_TOKEN missing", { status: 500 });
      }

      // Balas pesan yang diterima (echo) di background, tapi tetap log kalau gagal —
      // error di dalam waitUntil() tidak otomatis muncul kalau tidak di-catch.
      ctx.waitUntil(
        sendMessage(env.BOT_TOKEN, message.chat.id, `Kamu bilang: ${message.text}`).catch(
          (err) => {
            console.error("Gagal balas ke Telegram:", err);
          }
        )
      );
    }

    // Telegram butuh 200 OK cepat
    return new Response("ok");
  },
};
