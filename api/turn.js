/* Bug Hunter's TURN relay credentials (Vercel serverless function, GET /api/turn).

   Two phones on mobile data usually sit behind their carrier's NAT and cannot reach each other directly, so the
   game's WebRTC link needs a TURN relay in between (see bug-hunter/src/net.ts). The relay is Cloudflare Realtime
   TURN: this function asks Cloudflare for short-lived credentials with the TURN key kept here, on the server, and
   hands the game only the temporary username and password. Nothing secret ever ships inside the game.

   Set in Vercel (Settings → Environment Variables), from Cloudflare dashboard → Realtime → TURN Server → Create:
     CLOUDFLARE_TURN_KEY_ID         the key's ID
     CLOUDFLARE_TURN_KEY_API_TOKEN  the key's secret (shown once, when the key is made)
   Without them the function answers an empty list and the game keeps its public STUN/TURN servers.

   Only the game's own pages may ask (the portfolio on Vercel, its previews, Bug Hunter on Render, localhost), so
   another site cannot spend the relay from its visitors' browsers. */

const TTL = 12 * 60 * 60; // seconds the credentials last (Cloudflare allows 60 to 172800)

const ALLOWED = [
  /^https:\/\/alvrich\.vercel\.app$/,
  /^https:\/\/my-personal-web[a-z0-9-]*-alvrichhs-projects\.vercel\.app$/,
  /^https:\/\/bug-hunter-game\.onrender\.com$/,
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/,
];

const isAllowed = (origin) => typeof origin === 'string' && ALLOWED.some((re) => re.test(origin));
const isIceUrl = (u) => typeof u === 'string' && /^(stun|turns?):/.test(u);

module.exports = async function turn(req, res) {
  const origin = req.headers.origin;
  // A same-origin GET carries no Origin header; the browser marks it as same-origin instead.
  const sameSite = !origin && req.headers['sec-fetch-site'] === 'same-origin';
  if (origin && isAllowed(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  }
  res.setHeader('Vary', 'Origin');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') { res.statusCode = isAllowed(origin) ? 204 : 403; res.end(); return; }
  if (req.method !== 'GET') { res.statusCode = 405; res.end(); return; }
  if (!sameSite && !isAllowed(origin)) { res.statusCode = 403; res.end(); return; }

  const send = (status, body) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(body));
  };
  const keyId = process.env.CLOUDFLARE_TURN_KEY_ID;
  const token = process.env.CLOUDFLARE_TURN_KEY_API_TOKEN;
  if (!keyId || !token) { send(200, { iceServers: [], ttl: 0 }); return; }

  try {
    const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${encodeURIComponent(keyId)}/credentials/generate-ice-servers`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ttl: TTL }),
    });
    if (!r.ok) { send(502, { iceServers: [], ttl: 0, error: `cloudflare ${r.status}` }); return; }
    const data = await r.json();
    // Only well-formed STUN/TURN entries go on to the game.
    const iceServers = (Array.isArray(data.iceServers) ? data.iceServers : [data.iceServers])
      .filter((s) => s && typeof s === 'object')
      .map((s) => ({ urls: (Array.isArray(s.urls) ? s.urls : [s.urls]).filter(isIceUrl), ...(s.username ? { username: String(s.username), credential: String(s.credential ?? '') } : {}) }))
      .filter((s) => s.urls.length);
    send(200, { iceServers, ttl: TTL });
  } catch {
    send(502, { iceServers: [], ttl: 0, error: 'unreachable' });
  }
};
