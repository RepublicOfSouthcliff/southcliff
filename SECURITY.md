# Security checklist

Everything below happens in the Firebase console or the Google Cloud console.
None of it can be done from this repository, and none of it is committed here.

Project: **southcliff-3352b** — <https://console.firebase.google.com/project/southcliff-3352b>

## 1. Publish the database rules

`database.rules.json` in this repository is the source of truth. It opens
`/announcements` for public reading, allows writes only from the one account
whose UID you paste in, and requires every post to have a non-empty `title`,
a non-empty `body` and a `date` shaped `YYYY-MM-DD`, with nothing else.

1. Open **Build → Realtime Database → Rules**.
2. Replace the whole editor contents with `database.rules.json`, first
   replacing `<FIREBASE_UID>` with your admin account's UID. The UID is in
   **Build → Authentication → Users**, in the *User UID* column. Keep the
   single quotes around it.
3. **Publish**.

Test it in the **Rules Playground** (the *Simulate* / *Rules Playground* panel
on the same Rules tab), location `/announcements/test`, type **write**.

| Simulation | Expected |
| --- | --- |
| Unauthenticated, body `{"title":"a","body":"b","date":"2026-12-06"}` | **Denied** |
| Authenticated, any UID other than yours | **Denied** |
| Authenticated, your UID, same body | **Allowed** |
| Authenticated, your UID, body missing `date` | **Denied** |
| Authenticated, your UID, `date` = `6/12/2026` | **Denied** |

The first three are the ones that matter. If the second one is allowed, the
placeholder was not replaced.

The maintenance switch has its own node: simulate a write at
`/settings/maintenance` with the value `true`. Your UID → **Allowed**;
unauthenticated or another UID → **Denied**; a string such as `"yes"` →
**Denied** (the rule accepts only a boolean).

The live rules also accept a second identity clause,
`auth.token.email === '<your address>'`, next to the UID. That is deliberate:
the UID is 28 characters of random text, and one mistyped `1` for an `l` denies
every write while reads keep working, which looks exactly like a rules bug.
Either clause is enough on its own; both together is belt and braces. This
repository keeps the UID form, and no addresses at all, so the file carries no
personal data and stays a template rather than a copy of production.

The published rules and this file now describe the same shape; the console copy
differs only in that its placeholders are filled in. Keep in mind that the rules
running are whatever was last published - editing the file here changes nothing
until you paste and publish.

## 2. Turn on App Check for Realtime Database

App Check makes the browser prove it is a real page on this site, not a script
holding a copied ID token.

1. Google reCAPTCHA admin console — <https://www.google.com/recaptcha/admin/create>:
   create a **reCAPTCHA v3** key. Add the domains
   `republicofsouthcliff.org`, `republic-of-southcliff-746s0k.freebuff.site` and
   `localhost`. Copy the **site key** and the **secret key**.
2. Firebase console → **Build → App Check → Apps → Add app**, choose the web app,
   provider **reCAPTCHA v3**, paste the secret key. (The site key goes in page
   code, not in this console step.)
3. **Build → App Check → APIs → Realtime Database → Enforce**.

Do not enforce before step 2 is registered, and note that enforcement will
**break announcements on the live site** until `announcements.html` and
`admin.html` send an App Check token. That is a small, separate change to both
pages (a `<script>` tag plus `firebase.appCheck().activate(...)` with your
public site key) — ask for it once you have the site key, and enforce after it
is deployed.

## 3. Restrict the public web API key

The key in `firebaseConfig` is a public identifier, not a secret. Restricting it
stops anyone using *your* key from *their* site to hammer the sign-in endpoint.

1. Google Cloud console, project **southcliff-3352b** →
   **APIs & Services → Credentials**.
2. Under *API keys*, open **Browser key (auto created by Firebase)** → **Edit**.
3. **Application restrictions → Websites**, add:
   - `https://republicofsouthcliff.org/*`
   - `https://www.republicofsouthcliff.org/*`
   - `https://republic-of-southcliff-746s0k.freebuff.site/*`
   - `https://republic-of-southcliff-746s0k-preview.freebuff.site/*`
   - `http://localhost:*` and `http://127.0.0.1:*` (local preview)
4. **API restrictions → Restrict key**, tick:
   - Identity Toolkit API
   - Token Service API
   - Firebase Installations API
5. **Save**, then wait five minutes and reload the site.

This key restriction protects the Firebase **Auth** endpoints. Realtime Database
is not protected by it — the rules in step 1 are what protect the data. Requests
with no `Referer` header (curl, scripts) are refused once referrers are
restricted; that is the point, but it also means you cannot test the database
with a bare command-line request any more.

## 4. Already done, do not undo

- **Authentication → Sign-in method → Email/Password**: enabled;
  sign-up is off (**Authentication → Settings → User actions**, untick
  *Enable create (sign-up)*). With the identity rule in place, a stranger who
  somehow created an account still cannot write - but leave sign-up off.
- **Every account in Authentication → Users can sign in; only the ones named in
  the rules can write.** Keep that list short, and give each account a strong,
  unique password. Two are in use today, both owned by the site's operator.
- **Authentication → Settings → Authorised domains**: only the domains above;
  remove anything you do not recognise.
- A strong, unique password on the admin account, and 2FA on the Google account
  that owns the project.

## Check it worked

- `announcements.html` still lists the existing posts with no console errors.
- `admin.html` signs in, and *Post Announcement* succeeds.
- From a signed-out browser, writing `/announcements/x.json` returns
  `401 Permission denied`.
- In the Rules Playground, an unauthenticated write is denied and a write from
  a different UID is denied.
