# Bible Championship — Organization Website (v1.1)

Official seal embedded (nav, hero, footer, admin, favicon).
Motto: "Promoting Biblical Literacy".

Single-file website (index.html) — Notepad++-editable, Netlify-deployable.
7 public pages + full admin with roles. Team Thinkers.

## Public pages (all content editable in Admin → Pages)
Home · About Us · Meet Our Team · Online Registration · Partnership ·
News · Events · Gallery · Contact Us
- Home hero features the gilded № selector — the site's signature.
- Registration and Contact forms save into the database for the office.
- News & Events lists are managed in the admin and appear newest-first.
- Meet Our Team: members with photo, title, bio and contacts — managed
  in Admin → Team (photos auto-resized; reorder with ↑↓).
- GAMES ARE POSTED AUTOMATICALLY: when the website and QuizMaster share
  the same Firebase project, every game created in the Control Panel
  appears on the home page by itself — a red LIVE badge with watcher
  count and a "Watch live" button while it runs (needs the game URL in
  Admin → Settings), then the final standings and date afterward. No
  manual posting.
- Sensible default content is built in, so the site looks complete even
  before anything is edited.

## Roles (assigned by the Superadmin only)
| Role       | Access                                                    |
|------------|-----------------------------------------------------------|
| superadmin | Everything, plus Users & Roles. Hidden from all lists.    |
| admin      | Pages, News, Events, Registrations, Messages, Game, Settings |
| webeditor  | Pages, News, Events                                       |
| moderator  | Game section only                                         |
| finance    | Registrations + Finance ledger (collected/spent/balance)  |

- Credentials are created ONLY by the Superadmin (Admin → Users & Roles).
- The Superadmin account never appears in the user list; no one can see,
  edit or disable it. The Superadmin sees and controls everything.
- Accounts can be disabled/re-enabled and sent password-reset emails.

## Setup (one time, ~10 minutes)
1. **Firebase project** — console.firebase.google.com → create project →
   Build → Authentication → Sign-in method → enable **Email/Password**.
   Then Build → Realtime Database → Create database.
2. **Create the Superadmin login** — Authentication → Users → Add user
   (choose the email + a strong password).
3. **Edit index.html** (Notepad++), near the top:
   - paste your Firebase config into `FIREBASE_CONFIG`
   - put the same email into `SUPERADMIN_EMAIL`
4. **Deploy to Netlify** (drag the folder or `netlify deploy --prod`).
5. Open the site → Admin (bottom of the menu) → sign in as Superadmin →
   create your team's accounts under Users & Roles.

## Recommended Realtime Database rules
Paste in Firebase → Realtime Database → Rules (protects writes so only
the right roles can change things; public can read the site and submit
forms):

```json
{
  "rules": {
    "site": {
      ".read": true,
      ".write": "auth != null && (root.child('users').child(auth.uid).child('role').val() === 'superadmin' || root.child('users').child(auth.uid).child('role').val() === 'admin' || root.child('users').child(auth.uid).child('role').val() === 'webeditor')"
    },
    "registrations": {
      ".read": "auth != null && (root.child('users').child(auth.uid).child('role').val() === 'superadmin' || root.child('users').child(auth.uid).child('role').val() === 'admin' || root.child('users').child(auth.uid).child('role').val() === 'finance')",
      ".write": true
    },
    "subscriptions": {
      ".read": "auth != null && (root.child('users').child(auth.uid).child('role').val() === 'superadmin' || root.child('users').child(auth.uid).child('role').val() === 'admin' || root.child('users').child(auth.uid).child('role').val() === 'finance')",
      ".write": true
    },
    "messages": {
      ".read": "auth != null && (root.child('users').child(auth.uid).child('role').val() === 'superadmin' || root.child('users').child(auth.uid).child('role').val() === 'admin')",
      ".write": true
    },
    "games": { ".read": true, ".write": true },
    "finance": {
      ".read": "auth != null && (root.child('users').child(auth.uid).child('role').val() === 'superadmin' || root.child('users').child(auth.uid).child('role').val() === 'admin' || root.child('users').child(auth.uid).child('role').val() === 'finance')",
      ".write": "auth != null && (root.child('users').child(auth.uid).child('role').val() === 'superadmin' || root.child('users').child(auth.uid).child('role').val() === 'admin' || root.child('users').child(auth.uid).child('role').val() === 'finance')"
    },
    "users": {
      ".read": "auth != null",
      "$uid": {
        ".write": "auth != null && (root.child('users').child(auth.uid).child('role').val() === 'superadmin' || auth.uid === $uid)"
      }
    }
  }
}
```
(Site settings such as the game URL live under `site/settings`, covered
by the `site` rule. Tighten `registrations`/`messages` writes with App
Check later if spam ever becomes a problem.)

## Dashboard & Finance
- Dashboard: registration totals (registered / paid / awaiting review),
  money collected, spent and balance, upcoming-events count, messages,
  a month calendar with event dots, upcoming-events list and latest
  registrations. Each role sees only the numbers it has access to.
- Finance: dual currency (US$ and L$). Set both registration fees and
  an optional exchange rate in Settings; every
  registration marked "Paid US$" or "Paid L$" counts as income in that
  currency automatically. Totals, balance and CSV report per currency,
  plus a combined balance at the exchange rate. Other
  income and expenses are recorded in the ledger (CSV export included).

## One-site package
game.html in this folder IS the QuizMaster Bible Edition app — the whole
system deploys as ONE Netlify site. The website finds the game at
game.html automatically (Settings → game URL can override it). Live
games auto-post to the home page.

## Connecting the game
Admin → Settings → paste the deployed QuizMaster URL. Moderators (and
admins) then get a "▶ Open QuizMaster Control Panel" button in the Game
section — the only section moderators can see.

## Notes
- Without Firebase configured, the public site still works with the
  default content; forms and admin explain what's missing.
- User creation uses a secondary Firebase app instance so the Superadmin
  stays signed in while creating accounts.
- All content editing is field-by-field per page; blank lines in body
  fields become new paragraphs on the public site.
