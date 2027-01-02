// Online accounts: logging in with Google or a username, and keeping the characters the same on every device.
// The game always saves on the device first; this sends the saves online a few seconds later and brings in newer ones.
import { ACCOUNTS } from './account-config.js';
import { canon, decide, welcome, NAME, addressOf, nameOf } from './sync.js';

const LIB = 'vendor/supabase.js', GOOGLE = 'https://accounts.google.com/o/oauth2/v2/auth', TRIP = 'lanternvale-trip';
const GUEST = 'lanternvale-heroes', WHO = 'lanternvale-account', boxOf = id => `${WHO}-${id}`, WAIT = 8000;
const read = key => { try { return JSON.parse(localStorage.getItem(key)) ?? null; } catch { return null; } }, write = (key, v) => { try { if (v == null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(v)); return true; } catch { return false; } };

// heroOf(kind, raw): a clean character from a saved one, or null. heroes(): the characters in the game now, by kind.
// put(kind, hero or null): the game takes this one over. swap(all): the game takes over another set. busy(): being played now. leave(): back to the start screen
export function makeAccount({ $, kinds, titles, heroOf, heroes, put, swap, busy, leave, onToggle, sound }) {
  const on = !!(ACCOUNTS.url && ACCOUNTS.key) && window.top === window, sheet = $('account'), button = $('login');
  let who = on ? read(WHO) : null, base = {}, online = null, state = '', timer = 0, running = null, again = false, asking = null, sure = false, working = false, back = null;
  const clean = all => { const out = Object.fromEntries(kinds.map(k => [k, all?.[k] && heroOf(k, all[k])]).filter(([, s]) => s)); if (out[all?.last]) out.last = all.last; return out; };
  const stored = () => { if (!who) { const all = read(GUEST) ?? {}, old = read('lanternvale-hero'); if (old && !all.sword) all.sword = { ...old, name: '' }; return all; } /* progress from before characters had names */ const box = read(boxOf(who.id)); base = box?.base ?? {}; return box?.heroes ?? {}; };
  const store = () => who ? write(boxOf(who.id), { heroes: { ...heroes() }, base }) : write(GUEST, heroes());
  const tell = s => { state = s; draw(); };

  // ── the login server, fetched only when it is needed ──
  let loading; const load = () => loading ??= new Promise((done, fail) => {
    const tag = Object.assign(document.createElement('script'), { src: LIB, onload: done, onerror: () => { tag.remove(); loading = null; fail(Object.assign(new Error('offline'), { status: 0 })); } }); document.head.append(tag);
  }).then(() => {
    online ??= window.supabase.createClient(ACCOUNTS.url, ACCOUNTS.key, { auth: { flowType: 'pkce' }, global: { fetch: (url, o) => fetch(url, { ...o, keepalive: document.hidden }) } }); // keepalive: the last save still goes out while the page closes
    return online;
  });
  const check = ({ data, error }) => { if (error) throw error; return data; };
  const words = e => {
    const c = e?.code || ''; if (c === 'user_banned') return 'This account is blocked.'; if (c === 'invalid_credentials') return 'Wrong username or password.'; if (c === 'user_already_exists' || c === 'email_exists') return 'That username is taken. Try another one.';
    if (c === 'weak_password') return 'That password is too easy. Use at least 8 characters.'; if (e?.status === 429) return 'Too many tries. Wait a few minutes.';
    if (e?.status === 0 || e?.name === 'AuthRetryableFetchError' || e instanceof TypeError || !navigator.onLine) return 'No connection. You can keep playing; it saves on this device.'; return 'That did not work. Try again later.';
  };

  // ── keeping both sides the same ──
  const rows = () => online.from('heroes');
  async function send(kind, was) { // false when someone else saved in between
    const hero = heroes()[kind], rev = crypto.randomUUID(), text = canon(hero), data = JSON.parse(text); base[kind] = { ...base[kind], next: { rev, text } }; store();
    const { data: got, error } = was ? await rows().update({ data, rev }).eq('kind', kind).eq('rev', was).select('rev') : await rows().insert({ kind, data, rev }).select('rev');
    if (error && error.code !== '23505') throw error; if (error || !got.length) return false; base[kind] = { rev, text }; return true;
  }
  const take = (kind, hero, rev) => { if (busy() === kind) { leave(); show('Newer progress from your other device was loaded.'); } put(kind, hero); if (hero) base[kind] = { rev, text: canon(hero) }; else delete base[kind]; };
  const ask = (kind, here, there, guest) => new Promise(done => { if (busy()) leave(); asking = { kind, here, there, guest, done }; show(); }).finally(() => { asking = null; });
  // a database set up before a character existed refuses it. That one then stays on this device, and the others are still saved
  let refused = []; const offer = async (kind, was) => { try { return await send(kind, was); } catch (e) { if (e?.code !== '23514') throw e; console.warn('accounts/setup.sql needs to be run again for:', kind); delete base[kind]; refused.push(kind); return true; } };
  async function round(mine) {
    refused = [];
    const list = check(await rows().select('kind,data,rev')); if (who?.id !== mine) return;
    for (const kind of kinds) {
      const row = list.find(r => r.kind === kind), fresh = row && heroOf(kind, row.data), there = fresh ? { data: fresh, rev: row.rev } : undefined; if (row && !fresh) continue; // not readable by this version: leave it alone
      if (base[kind]?.next && there?.rev === base[kind].next.rev) base[kind] = base[kind].next;
      const here = heroes()[kind]; let todo = decide(here, base[kind], there);
      if (todo === 'ask') { todo = await ask(kind, here, fresh) === 'here' ? 'update' : 'pull'; if (who?.id !== mine) return; }
      if (todo === 'adopt') base[kind] = { rev: there.rev, text: canon(here) };
      else if (todo === 'pull') take(kind, fresh, there.rev); else if (todo === 'drop') take(kind, null);
      else if (todo === 'erase') { check(await rows().delete().eq('kind', kind).eq('rev', there.rev)); delete base[kind]; }
      else if (todo === 'add' || todo === 'update') { if (!await offer(kind, todo === 'update' && there.rev)) again = true; }
      else if (!here) delete base[kind];
      if (who?.id !== mine) return; store();
    }
    // characters made on this device before logging in
    const guests = read(GUEST) ?? {}; for (const kind of kinds) {
      const raw = guests[kind], guest = raw && heroOf(kind, raw); if (!guest?.name || raw.kept === mine) continue;
      let todo = welcome(guest, heroes()[kind]); if (todo === 'ask') { const pick = await ask(kind, guest, heroes()[kind], true); if (who?.id !== mine) return; if (pick === 'here') todo = 'move'; else raw.kept = mine; } // kept: stays a guest and is not asked about again
      if (todo === 'move') { put(kind, guest); if (!store()) return; again = true; } if (todo !== 'ask') delete guests[kind]; write(GUEST, guests);
    }
  }
  function sync() { // one at a time; a wish that comes in the middle is done afterwards
    clearTimeout(timer); timer = 0; if (!on || !who) return Promise.resolve(false); if (running) { again = true; return running; } const mine = who.id;
    return running = (async () => {
      tell('Saving…');
      try { await load(); const { session } = check(await online.auth.getSession()); if (session?.user.id !== mine) { tell('Log in again to save online'); return false; } let n = 0; do { again = false; await round(mine); } while (again && who?.id === mine && ++n < 4); if (who?.id === mine) tell(refused.length ? `Saved online, but the ${refused.map(k => titles[k]).join(' and ')} only on this device` : 'Saved online'); return !again; }
      catch (e) { console.warn('saving online:', e); if (who?.id === mine) tell(e?.status === 401 || e?.code === 'PGRST301' ? 'Log in again to save online' : 'Saved on this device only'); return false; }
      finally { running = null; draw(); if (/online$/.test(state) && dirty() && !timer) timer = setTimeout(sync, WAIT); }
    })();
  }
  const dirty = () => !!who && kinds.some(k => { const h = heroes()[k]; return h ? canon(h) !== base[k]?.text : !!base[k]; });
  function hide() { // the page may be closing: send what is new without asking first
    if (!who || !online || running || asking || !dirty()) return; clearTimeout(timer); timer = 0;
    running = Promise.all(kinds.filter(k => heroes()[k] && base[k]?.rev && canon(heroes()[k]) !== base[k].text).map(k => send(k, base[k].rev))).then(() => { store(); }, () => {}).finally(() => { running = null; again = false; if (!document.hidden) sync(); });
  }

  // ── logging in and out ──
  async function enter(user) {
    await running; if (who?.id === user.id) { who.name = nameOf(user); write(WHO, who); } else { if (busy()) leave(); who = { id: user.id, name: nameOf(user) }; write(WHO, who); swap(clean(stored())); }
    say('Loading your characters…'); draw(); await sync(); show(state === 'Saved online' ? 'You are logged in. Your characters are saved online.' : ''); if (!asking) sound?.joined();
  }
  async function byName(make) { // make: a new account
    const name = $(make ? 'newName' : 'userName').value.trim().toLowerCase(), password = $(make ? 'newPass' : 'userPass').value;
    if (!NAME.test(name)) return fault('Usernames have 3 to 20 letters, numbers or _.', make ? 'newName' : 'userName'); if (make ? password.length < 8 : !password) return fault(make ? 'Use at least 8 characters for the password.' : 'Type your password.', make ? 'newPass' : 'userPass');
    if (make && password !== $('newPass2').value) return fault('The two passwords are not the same.', 'newPass2');
    await work(make ? 'Creating…' : 'Logging in…', async () => {
      const email = addressOf(name); await load(); const { user, session } = check(make ? await online.auth.signUp({ email, password }) : await online.auth.signInWithPassword({ email, password }));
      if (!session) throw new Error('"Confirm email" is still on in Supabase'); for (const id of SECRET) $(id).value = ''; await enter(user);
    });
  }
  const hex = bytes => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join(''), random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
  const byGoogle = () => work('Opening Google…', async () => {
    if (busy()) leave();
    if (ACCOUNTS.client && ACCOUNTS.home.startsWith(location.origin + '/')) { // straight back to the game with a signed ticket. Its state and nonce prove that this browser asked for it, just now
      const trip = { state: random(), nonce: random(), at: Date.now() }, nonce = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(trip.nonce))); if (!write(TRIP, trip)) throw new Error('no storage');
      location.assign(`${GOOGLE}?${new URLSearchParams({ client_id: ACCOUNTS.client, redirect_uri: ACCOUNTS.home, response_type: 'id_token', scope: 'openid email profile', state: trip.state, nonce, prompt: 'select_account' })}`); return;
    }
    await load(); check(await online.auth.signInWithOAuth({ provider: ACCOUNTS.google, options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } }));
  });
  const logout = () => work('Logging out…', async () => {
    if (busy()) leave(); const all = await sync() && !dirty(), old = who.id; try { await load(); await online.auth.signOut({ scope: 'local' }); } catch {}
    who = null; base = {}; write(WHO, null); if (all) write(boxOf(old), null); swap(clean(stored())); tell(''); show(all ? 'You are logged out.' : 'You are logged out. The newest progress could not be sent: it waits on this device until you log in here again.');
  });
  const erase = () => work('Deleting…', async () => {
    if (busy()) leave(); await running; await load(); check(await online.rpc('delete_my_account')); const old = who.id; try { await online.auth.signOut({ scope: 'local' }); } catch {}
    who = null; base = {}; write(WHO, null); write(boxOf(old), null); swap(clean(stored())); tell(''); show('Your account and its characters were deleted.');
  });
  async function work(text, job) { if (working) return; working = true; sure = false; say(text); draw(); try { await job(); } catch (e) { console.warn('account:', e); say(words(e)); sound?.fizzle(); } finally { working = false; draw(); } }

  // ── the window ──
  const say = t => { $('accountSay').textContent = t; }, FIELDS = ['userName', 'userPass', 'newName', 'newPass', 'newPass2'], SECRET = ['userPass', 'newPass', 'newPass2'], fault = (t, id) => { say(t); sound?.fizzle(); $(id).setAttribute('aria-invalid', 'true'); $(id).focus(); };
  const line = s => `${s.name}, Level ${s.level}, ₱${s.gold.toLocaleString('en-US')}`;
  function draw() {
    if (!on) return; button.lastElementChild.textContent = who ? /again|only/.test(state) ? 'Not online' : 'Account' : 'Log in'; button.title = who ? `${who.name}: ${state}` : 'Save your progress online';
    const view = asking ? 'ask' : who && !/again/.test(state) ? 'in' : who ? 'again' : 'out'; sheet.dataset.view = view; $('accountTitle').textContent = asking ? 'Which one do you want to keep?' : who ? 'Your account' : 'Log in or create an account';
    if (asking) { const { kind, here, there, guest } = asking; $('askText').textContent = guest ? `This device and your account both have a ${titles[kind]}. If you choose this device, it replaces the one in your account. If you choose your account, the other one waits on this device until you log out.` : `Your ${titles[kind]} was played on two devices. The one you do not choose is replaced.`; $('keepHere').lastElementChild.textContent = line(here); $('keepThere').lastElementChild.textContent = line(there); $('keepThere').firstElementChild.textContent = guest ? 'Your account' : 'Other device'; }
    $('whoName').textContent = who?.name ?? ''; $('whoState').textContent = state;
    $('eraseAccount').textContent = sure ? 'Yes, delete all' : 'Delete my account'; for (const b of sheet.querySelectorAll('button')) b.disabled = working && !asking; $('accountClose').hidden = !!asking;
  }
  function show(text = '') { back ??= document.activeElement; sheet.hidden = false; sure = false; say(text); draw(); onToggle(true); $(asking ? 'keepHere' : sheet.dataset.view === 'out' && !text && !matchMedia('(pointer:coarse)').matches ? 'userName' : 'accountClose').focus(); } // on a phone the keyboard waits until a field is touched
  function hidePass() { for (const b of sheet.querySelectorAll('.eye')) peek(b, false); }
  function peek(b, open) { $(b.getAttribute('aria-controls')).type = open ? 'text' : 'password'; b.setAttribute('aria-pressed', open); b.setAttribute('aria-label', open ? 'Hide password' : 'Show password'); }
  function close() { if (sheet.hidden || asking) return; sheet.hidden = true; sure = false; hidePass(); onToggle(false); back?.focus?.(); back = null; }
  if (on) {
    button.hidden = false; button.addEventListener('click', () => show()); $('accountClose').addEventListener('click', close); sheet.addEventListener('click', e => { if (e.target === sheet) close(); });
    sheet.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') close(); if (e.key !== 'Tab') return; const all = [...sheet.querySelectorAll('a, button, input')].filter(b => b.offsetParent && !b.disabled), a = all[0], z = all.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });
    $('google').addEventListener('click', byGoogle); $('enter').addEventListener('submit', e => { e.preventDefault(); hidePass(); byName(false); }); $('join').addEventListener('submit', e => { e.preventDefault(); hidePass(); byName(true); });
    for (const id of FIELDS) $(id).addEventListener('input', e => e.target.removeAttribute('aria-invalid')); for (const b of sheet.querySelectorAll('.eye')) b.addEventListener('click', () => peek(b, b.getAttribute('aria-pressed') !== 'true'));
    $('logout').addEventListener('click', logout); $('eraseAccount').addEventListener('click', () => { if (sure) return erase(); sure = true; draw(); say('This deletes your login and every character in it, on all devices. It cannot be undone.'); });
    $('keepHere').addEventListener('click', () => { const { done } = asking; asking = null; close(); done('here'); }); $('keepThere').addEventListener('click', () => { const { done } = asking; asking = null; close(); done('there'); });
    document.addEventListener('visibilitychange', () => document.hidden ? hide() : sync()); addEventListener('online', () => sync());
  }
  return {
    on, get open() { return !sheet.hidden; }, get who() { return who; }, get state() { return state; }, get dirty() { return dirty(); }, close, sync,
    first: () => clean(stored()),
    // the login of the player for a message to the game's maker; guests have none
    async token() { if (!who) return null; try { await load(); const { session } = check(await online.auth.getSession()); return session?.user.id === who.id ? session.access_token : null; } catch { return null; } },
    // after every change in the game
    keep() { store(); if (who && !timer && !running && dirty()) timer = setTimeout(sync, WAIT); },
    // once the game stands: back from Google, or a player who was logged in before
    async begin() {
      if (!on) return; const ticket = new URLSearchParams(location.hash.slice(1)), trip = read(TRIP);
      if (ticket.has('state') && (ticket.has('id_token') || ticket.has('error'))) { // back from Google; the ticket leaves the address bar at once and works only once
        history.replaceState(null, '', location.pathname); write(TRIP, null); if (!ticket.has('id_token') || trip?.state !== ticket.get('state') || Date.now() - trip.at > 9e5) { show('Google did not log you in. Try again.'); return; }
        show('Logging in…'); await work('Logging in…', async () => { await load(); await enter(check(await online.auth.signInWithIdToken({ provider: ACCOUNTS.google, token: ticket.get('id_token'), nonce: trip.nonce })).user); }); return;
      }
      const q = new URLSearchParams(location.search), code = q.has('code'), failed = q.get('error_description') || q.get('error'); if (failed) { history.replaceState(null, '', location.pathname); show('Google did not log you in. Try again.'); return; }
      if (!code) { draw(); if (who) sync(); return; } show('Logging in…');
      try { await load(); const { session } = check(await online.auth.getSession()); if (new URLSearchParams(location.search).has('code')) history.replaceState(null, '', location.pathname); if (!session) throw new Error('no session'); await enter(session.user); } catch (e) { console.warn('account:', e); show(words(e)); }
    },
  };
}
