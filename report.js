// What the game tells its maker: that somebody is playing (without a name), and what players write under "Feedback".
// The answer to the first brings the announcement. The database side is database/admin.sql of the admin panel; without it, all of this stays quiet.
import { ACCOUNTS } from './account-config.js';

const EVERY = 3e5, VISIT = 'lanternvale-visit', SEEN = 'lanternvale-news';
const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } }, write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* private window */ } };
// one of a few words, so it does not point at a person
export function deviceOf(ua, fingers = 0) {
  if (/iPhone|iPod/.test(ua)) return 'iPhone'; if (/iPad/.test(ua) || /Macintosh/.test(ua) && fingers > 1) return 'iPad'; // iPads call themselves a Mac
  if (/Android/.test(ua)) return /Mobile/.test(ua) ? 'Android phone' : 'Android tablet'; return /Windows/.test(ua) ? 'Windows' : /Macintosh/.test(ua) ? 'Mac' : /Linux|CrOS/.test(ua) ? 'Linux' : 'Other';
}
// for a message about a problem: the system and the browser with their versions
export function systemOf(ua) {
  const os = ua.match(/(?:iPhone )?OS (\d+[_.]\d+)/)?.[1]?.replace('_', '.'), droid = ua.match(/Android (\d+)(?:[^;)]*; ([^;)]+?)(?: Build[^;)]*)?[;)])?/), web = [/(SamsungBrowser|Edg|OPR|Firefox|FxiOS|CriOS)\/(\d+)/, /(Chrome)\/(\d+)/, /(Version)\/(\d+)/].reduce((m, r) => m ?? ua.match(r), null); // Edge and Opera also call themselves Chrome
  return [droid ? `Android ${droid[1]}${droid[2] && droid[2] !== 'K' ? ` ${droid[2]}` : ''}` : os && /iP/.test(ua) ? `iOS ${os}` : '', web ? `${{ Edg: 'Edge', OPR: 'Opera', CriOS: 'Chrome', FxiOS: 'Firefox', Version: 'Safari', SamsungBrowser: 'Samsung Internet' }[web[1]] ?? web[1]} ${web[2]}` : ''].filter(Boolean).join(', ');
}

// state(): { playing, kind, level, graphics } now. details(): more about the game for a message
export function makeReport({ $, account, state, details, onToggle }) {
  const on = account.on, version = $('version').textContent.slice(1), device = deviceOf(navigator.userAgent, navigator.maxTouchPoints), sheet = $('report'); let back = null, working = false, timer = 0;
  const call = async (name, body, token) => {
    const r = await fetch(`${ACCOUNTS.url}/rest/v1/rpc/${name}`, { method: 'POST', keepalive: document.hidden, headers: { apikey: ACCOUNTS.key, 'Content-Type': 'application/json', ...token && { Authorization: `Bearer ${token}` } }, body: JSON.stringify(body) });
    if (!r.ok) throw Object.assign(new Error(`${name}: ${r.status}`), await r.json().catch(() => ({}))); return r.status === 204 ? null : r.json().catch(() => null);
  };
  const visitor = () => { const day = new Date(Date.now() + 288e5).toISOString().slice(0, 10), old = read(VISIT); if (old?.day === day) return old.id; const id = crypto.randomUUID(); write(VISIT, { day, id }); return id; }; // another one every day in the Philippines, as in the database
  async function ping() {
    clearTimeout(timer); timer = setTimeout(() => { if (!document.hidden && state().playing) ping(); }, EVERY); const { playing, kind, level, graphics } = state();
    try { news(await call('game_ping', { visitor: visitor(), info: { device, version, graphics, member: !!account.who, ...playing && { played: true, kind, level } } })); } catch { /* counting never gets in the way of playing */ }
  }
  function news(n) { const text = n && read(SEEN) !== n.id ? String(n.message) : ''; $('news').hidden = !text; if (text && $('newsText').textContent !== text) $('newsText').textContent = text; $('newsClose').onclick = () => { write(SEEN, n.id); $('news').hidden = true; }; }

  const say = t => { $('reportSay').textContent = t; };
  function close() { if (sheet.hidden) return; sheet.hidden = true; onToggle(false); back?.focus?.(); back = null; }
  function open() { back = $('gear'); sheet.hidden = false; say(''); onToggle(true); (matchMedia('(pointer:coarse)').matches ? $('reportClose') : $('reportText')).focus(); }
  async function send() {
    const box = $('reportText'), message = box.value.trim(); if (working) return; if (message.length < 3) { say('Write a few words first.'); box.focus(); return; } working = true; $('reportSend').disabled = true; say('Sending…');
    const info = { version, device, system: systemOf(navigator.userAgent), screen: `${innerWidth}×${innerHeight}`, ...details() };
    try { await call('game_feedback', { topic: sheet.querySelector('input[name=topic]:checked').value, message, info }, await account.token()); box.value = ''; say('Thank you! Your message was sent.'); }
    catch (e) { console.warn('feedback:', e); say(e.code === 'P0429' ? 'Too many messages today. Please try again tomorrow.' : 'That could not be sent. Check your connection and try again.'); } finally { working = false; $('reportSend').disabled = false; }
  }
  if (on) {
    $('tell').hidden = false; $('tell').addEventListener('click', open); $('reportClose').addEventListener('click', close); $('reportSend').addEventListener('click', send); sheet.addEventListener('click', e => { if (e.target === sheet) close(); });
    sheet.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') close(); if (e.key !== 'Tab') return; const all = [...sheet.querySelectorAll('a, button, input:checked, textarea')].filter(b => !b.disabled), a = all[0], z = all.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });
    document.addEventListener('visibilitychange', () => { if (state().playing) ping(); });
  }
  return { get open() { return !sheet.hidden; }, begin() { if (on) ping(); } };
}

// A page that stays open, as in a Home Screen app, would keep an old game for days. This asks the website for its version when the player comes back,
// and loads the new one as soon as idle() says that nobody is playing or typing. Each version is tried once, so a website that lags behind cannot make the page load forever.
export const versionIn = page => page.match(/id="version">v(\d+\.\d+\.\d+)</)?.[1] ?? '';
export function makeFresh({ $, idle }) {
  const mine = versionIn($('version').outerHTML), TRIED = 'lanternvale-tried'; let next = '', asked = 0;
  function go() {
    if (!next || !idle()) return; try { if (sessionStorage.getItem(TRIED) === next) return; sessionStorage.setItem(TRIED, next); } catch { return; } location.reload();
  }
  async function check() {
    if (window.top !== window || document.hidden) return; if (next || Date.now() - asked < 6e4) return go(); asked = Date.now();
    try { const r = await fetch(location.pathname, { cache: 'no-cache' }), there = r.ok ? versionIn(await r.text()) : ''; if (there && there !== mine) next = there; } catch { /* no connection: another time */ } go();
  }
  document.addEventListener('visibilitychange', check); return { check, go };
}
