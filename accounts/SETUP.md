# Turning on online accounts

The game has no login until the two values in `account-config.js` are filled in. Menu names on the websites below can change a little over time.

## 1. Make the Supabase project

1. Go to <https://supabase.com>, sign up and choose **New project** on the **Free** plan. Pick a region near your players, such as Singapore.
2. Supabase asks for a database password. Make a strong one and keep it in a password manager. The game never needs it.

## 2. Add the table and its rules

1. Open **SQL Editor** and start a new query.
2. Paste everything from `accounts/setup.sql` and press **Run**. It should answer "Success". Running it again is safe. Do that whenever this file changes, for example after a new kind of character is added: until then the new kind is only saved on the player's own device.

## 3. Settings for usernames

Under **Authentication → Sign In / Providers → Email**:

1. Keep **Email** on.
2. Turn **Confirm email** off. Username accounts have no real email, so nothing could be confirmed. `setup.sql` refuses password accounts on real email addresses, so run step 2 first.
3. Set the minimum password length to **8**.

## 4. Where players return after logging in

Under **Authentication → URL Configuration**:

1. **Site URL**: `https://lanternvale-kappa.vercel.app`
2. **Redirect URLs**: add `https://lanternvale-kappa.vercel.app/**`

## 5. Google login

1. In Supabase, open **Authentication → Sign In / Providers → Google** and copy the **Callback URL**.
2. Go to <https://console.cloud.google.com>, make a project called Lanternvale and open **Google Auth Platform**.
3. Fill in the app name and your email, and choose **External** as the audience.
4. Under **Clients**, create one of the type **Web application**:
   - Authorized JavaScript origins: `https://lanternvale-kappa.vercel.app`
   - Authorized redirect URIs: the Callback URL from Supabase, and `https://lanternvale-kappa.vercel.app/` with the slash at the end
5. Copy the **Client ID** and **Client Secret** straight into the Google page in Supabase, turn Google on and save. Do not put the secret in the game or send it to anyone.
6. Under **Branding**, add the home page `https://lanternvale-kappa.vercel.app`, the privacy policy `https://lanternvale-kappa.vercel.app/privacy.html` and the authorised domain `lanternvale-kappa.vercel.app`.
7. Under **Audience**, press **Publish app**. Before that, only the test users you list there can log in.

## 6. Connect the game

1. In Supabase, open **Project Settings → API Keys** and copy the **publishable** key. Copy the project URL too; it looks like `https://abcdefgh.supabase.co`.
2. Put both into `account-config.js`:

```js
export const ACCOUNTS = { url: 'https://abcdefgh.supabase.co', key: 'sb_publishable_…', google: 'google',
  client: '….apps.googleusercontent.com', home: 'https://lanternvale-kappa.vercel.app/' };
```

`client` is the Google **Client ID**, which is public too. With `client` and `home`, Google sends players straight back to the game and shows its address. Leave them empty to go through Supabase, whose address Google then shows.

These two are meant to be public. The **secret** key (also called `service_role`) and the database password are not: never put them in the game.

## 7. The admin panel

The separate repository `lanternvale-admin` has a private page with players, feedback and announcements. Its `database/admin.sql` also holds the functions the game uses to count visits, take feedback and show the announcement. Until it has been run in this Supabase project, the game plays as usual but feedback cannot be sent.

## Good to know

- **Lost passwords.** A username account has no email, so nobody can get a reset link. You can set a new password in the SQL Editor once you are sure who is asking:

  ```sql
  update auth.users set encrypted_password = extensions.crypt('a-new-password', extensions.gen_salt('bf'))
  where email = 'theirusername@players.lanternvale.invalid';
  ```

- **Quiet projects.** The free plan pauses a project that nobody used for about a week. Wake it from the Supabase dashboard. Meanwhile the game still works and saves on each device.
- **Cheating.** The game runs on the player's device, so a skilled person can change their own level or pesos. They cannot reach anybody else's characters. Solve this before adding rankings or trading.
