# Contoh Runnable — Telegram Echo Bot

Folder ini berisi kode yang **beneran bisa di-deploy** ke Cloudflare Workers, melengkapi tutorial di `../README.md`.

## Isi
- `worker.js` — bot Telegram minimal (echo pesan) pakai ES Modules + `ctx.waitUntil()`
- `wrangler.toml` — config Worker + contoh binding (KV/D1/R2, dikomentari)

## Cara jalanin

```bash
# 1. Install wrangler
npm install -g wrangler

# 2. Login (browser)
npx wrangler login

# 3. Set token bot sebagai SECRET (aman, tidak masuk git)
npx wrangler secret put BOT_TOKEN
# lalu paste token dari @BotFather

# 4. Set secret buat verifikasi webhook (wajib — URL Worker itu publik)
openssl rand -hex 32                  # generate, simpan sementara
npx wrangler secret put WEBHOOK_SECRET

# 5. Deploy
npx wrangler deploy

# 6. Set webhook + secret_token (pakai env var, jangan tulis token di command)
export BOT_TOKEN=...   # sekali, di shell (hindari masuk history: `set +o history`)
export WEBHOOK_SECRET=...
curl -X POST "https://api.telegram.org/bot${BOT_TOKEN}/setWebhook" \
  -d "url=https://<worker>.workers.dev/" \
  -d "secret_token=${WEBHOOK_SECRET}"

# 7. Tes: kirim pesan ke bot di Telegram, dia akan mem-balas "Kamu bilang: ..."
```

## Catatan
- **Jangan** taruh `BOT_TOKEN`/`WEBHOOK_SECRET` di `wrangler.toml` `[vars]` — file itu ter-commit. Pakai `wrangler secret put` (production) atau `.dev.vars` (lokal, sudah di-gitignore).
- Worker menolak request yang bukan `POST` atau tanpa header `X-Telegram-Bot-Api-Secret-Token` yang cocok. Tanpa ini, siapa pun yang tahu URL Worker bisa mengirim update Telegram palsu.
- Payload dari Telegram tetap divalidasi bentuknya (`chat.id` number, `text` string) dan dipotong panjangnya sebelum dikirim balik.
- Worker harus balas `200 OK` dengan cepat; kirim balasan Telegram lewat `ctx.waitUntil()` (background) supaya tidak kena timeout.
