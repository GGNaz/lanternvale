// The Supabase project that keeps online accounts. While these are empty the game has no login and saves only in the browser.
// Both values are public by design: the rules in accounts/setup.sql protect the players. Never put the secret (service_role) key here.
export const ACCOUNTS = { url: 'https://gwexjsiqvoszrvjsdmtq.supabase.co', key: 'sb_publishable_kiJNCAqUOUR4IwrBbSH3vw_0iW5-ymY', google: 'google',
  // Google shows players the address the login returns to. With these two it is the game's own address, `home`, which must be listed
  // under "Authorised redirect URIs" of the Google client. On any other address the login goes through Supabase instead.
  client: '293362088398-m9onvo682clnht0ak7kmgsrm5nq8p880.apps.googleusercontent.com', home: 'https://lanternvale-kappa.vercel.app/' };
