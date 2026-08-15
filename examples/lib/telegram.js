// Utilitas Telegram Bot API yang dipakai bersama oleh contoh-contoh Worker.
// Satu-satunya tempat URL API, header, dan pola parsing update didefinisikan.

const API_BASE = "https://api.telegram.org";

// Panggil method Bot API apa pun (sendMessage, sendPhoto, setWebhook, ...).
export function callApi(env, method, payload) {
  return fetch(`${API_BASE}/bot${env.BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function sendMessage(env, chatId, text, extra = {}) {
  return callApi(env, "sendMessage", { chat_id: chatId, text, ...extra });
}

// Telegram selalu kirim JSON; request lain (health check, browser) dianggap bukan update.
export async function parseUpdate(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

// Ambil pesan teks dari update, atau null kalau bukan pesan teks.
export function textMessage(update) {
  const message = update?.message;
  if (!message?.text) return null;
  return { chatId: message.chat.id, text: message.text };
}

// Telegram butuh 200 OK yang cepat, isi body-nya tidak dipakai.
export function ok() {
  return new Response("ok");
}
