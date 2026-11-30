// Vercel serverless: Telegram webhook adapter for Pancho/LibreChat
// Authenticates Telegram updates, allows only Malcolm's private chat,
// deduplicates by update_id, then forwards to the LibreChat backend.

const ALLOWED_CHAT_ID = process.env.TELEGRAM_ALLOWED_CHAT_ID;
const WEBHOOK_SECRET = process.env.TELEGRAM_WEBHOOK_SECRET;
const LIBRECHAT_API_URL = process.env.LIBRECHAT_API_URL;
const LIBRECHAT_INTERNAL_SECRET = process.env.LIBRECHAT_INTERNAL_SECRET;

// In-process dedup ring buffer (survives within one cold-start lifetime)
const seen = new Set();

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).end();
  }

  // 1. Verify Telegram webhook secret header
  const secret = req.headers['x-telegram-bot-api-secret-token'];
  if (!WEBHOOK_SECRET || secret !== WEBHOOK_SECRET) {
    return res.status(403).end();
  }

  const update = req.body;
  if (!update || typeof update.update_id !== 'number') {
    return res.status(400).end();
  }

  // 2. Allow only Malcolm's private chat
  const chatId = String(update?.message?.chat?.id ?? update?.callback_query?.message?.chat?.id ?? '');
  if (!ALLOWED_CHAT_ID || chatId !== ALLOWED_CHAT_ID) {
    return res.status(403).end();
  }

  // 3. Deduplicate
  const uid = String(update.update_id);
  if (seen.has(uid)) {
    return res.status(200).json({ ok: true, duplicate: true });
  }
  seen.add(uid);
  if (seen.size > 500) {
    // Keep ring buffer small
    const first = seen.values().next().value;
    seen.delete(first);
  }

  // 4. Acknowledge immediately (Telegram requires a fast 200)
  res.status(200).json({ ok: true });

  // 5. Forward to LibreChat asynchronously
  if (!LIBRECHAT_API_URL) return;
  try {
    await fetch(`${LIBRECHAT_API_URL}/api/pancho/telegram`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Telegram-Update-Id': uid,
        'X-Internal-Secret': LIBRECHAT_INTERNAL_SECRET ?? '',
      },
      body: JSON.stringify({ update }),
      signal: AbortSignal.timeout(8000),
    });
  } catch (err) {
    console.error('LibreChat forward failed', err?.message);
  }
}
