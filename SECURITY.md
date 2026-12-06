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

## 2. Turn on the captcha (App Check for Authentication)

App Check is the captcha on the sign-in form. It is invisible - no puzzle, no
checkbox - and it is verified by Google rather than by the page, which is the
only kind that means anything on a static site. A visible checkbox would not:
anyone can post straight to Firebase's sign-in endpoint and never load the form.

Classic reCAPTCHA v3 is deprecated, and its App Check panel refuses to accept a
key on a phone, so this uses the Enterprise (Fraud Defense) provider instead. It
has no secret key at all: Google verifies the key against the project.

1. Google Cloud console → **Security → Fraud Defense**
   (<https://console.cloud.google.com/security/recaptcha?project=southcliff-3352b>).
   Create a **Web**, score-based key with the domains
   `republicofsouthcliff.org` and `republic-of-southcliff-746s0k.freebuff.site`,
   and leave **"Use checkbox challenge" unselected**.
2. Firebase console → **Security → App Check → Apps → Register**, pick
   **Fraud Defense (formerly reCAPTCHA Enterprise)**, paste that key, save.
3. Put the same key in `admin.html` as `RECAPTCHA_SITE_KEY`. The activation
   call uses `new firebase.appCheck.ReCaptchaEnterpriseProvider(key)`. While the
   key is empty nothing is sent and the attribution line under the form stays
   hidden, so an empty key cannot break sign-in.
4. Check **Security → App Check → APIs → Authentication** shows verified
   requests, then **Enforce** there.

**Enforce Authentication only.** Do not enforce Realtime Database: the public
announcements page reads it anonymously, so enforcement there would blank the
announcements for every visitor. Authentication enforcement touches sign-in
only, and it can take up to 15 minutes to take effect.

If enforcement is ever turned on before the key is in the page, sign-in fails
for everyone including you. The way back is the Firebase console: turn
enforcement off again, or sign in there directly.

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
