/**
 * Optional production alert webhooks (Discord / Telegram / email relay).
 * Never embed secrets — use env vars only.
 */

async function postJson(url, payload) {
  if (!url) return { ok: false, skipped: true };
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return { ok: res.ok, status: res.status };
  } catch (error) {
    return { ok: false, error: error?.message || "alert failed" };
  }
}

export async function sendDiscordAlert({ title, message, level = "error", meta = {} }) {
  const url = process.env.ALERT_DISCORD_WEBHOOK_URL;
  if (!url) return { ok: false, skipped: true };
  const color = level === "critical" ? 0xff0000 : level === "warning" ? 0xffa500 : 0x0d9488;
  return postJson(url, {
    embeds: [
      {
        title: `[Tawlah] ${title}`,
        description: message,
        color,
        fields: Object.entries(meta).slice(0, 8).map(([name, value]) => ({
          name,
          value: String(value).slice(0, 1024),
          inline: true,
        })),
        timestamp: new Date().toISOString(),
      },
    ],
  });
}

export async function sendTelegramAlert({ title, message, level = "error" }) {
  const token = process.env.ALERT_TELEGRAM_BOT_TOKEN;
  const chatId = process.env.ALERT_TELEGRAM_CHAT_ID;
  if (!token || !chatId) return { ok: false, skipped: true };
  const text = `*${title}*\n[${level}] ${message}`.slice(0, 4000);
  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  return postJson(url, { chat_id: chatId, text, parse_mode: "Markdown" });
}

export async function sendEmailAlert({ title, message, level = "error" }) {
  const url = process.env.ALERT_EMAIL_WEBHOOK_URL;
  if (!url) return { ok: false, skipped: true };
  return postJson(url, { title, message, level, source: "tawlah-frontend" });
}

export async function dispatchProductionAlert(payload) {
  const results = await Promise.allSettled([
    sendDiscordAlert(payload),
    sendTelegramAlert(payload),
    sendEmailAlert(payload),
  ]);
  return results;
}
