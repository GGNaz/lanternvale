// Deciding what to do with a character that is kept both on this device and online. No drawing and no network in it.

// the same text for the same character, whatever the order of its fields
export const canon = v => JSON.stringify(v, (_, o) => o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]])) : o);

// local: what this device has, or undefined. remote: { data, rev } from online, or undefined.
// base: { rev, text, next } as of the last time both were the same; `next` is a save that was sent but never answered.
// Answers with one of: same, adopt, add, update, pull, erase (online), drop (here), ask
export function decide(local, base, remote) {
  const text = local && canon(local);
  if (base?.next && remote?.rev === base.next.rev) base = base.next; // it did arrive
  if (!remote) return !local ? 'same' : base?.rev && text === base.text ? 'drop' : 'add';
  if (!local) return base?.rev === remote.rev ? 'erase' : 'pull';
  if (base?.rev === remote.rev) return text === base.text ? 'same' : 'update';
  if (text === canon(remote.data)) return 'adopt';
  return base?.rev && text === base.text ? 'pull' : 'ask';
}

// a character made as a guest on this device, when its player logs in: move, same or ask
export const welcome = (guest, own) => !own ? 'move' : canon(guest) === canon(own) ? 'same' : 'ask';

export const NAME = /^[a-z0-9_]{3,20}$/, HOUSE = '@players.lanternvale.invalid'; // the same rules as in accounts/setup.sql
export const addressOf = name => name.trim().toLowerCase() + HOUSE;
export const nameOf = user => user.email?.endsWith(HOUSE) ? user.email.slice(0, -HOUSE.length) : user.user_metadata?.full_name || user.user_metadata?.name || user.email || 'Player';
