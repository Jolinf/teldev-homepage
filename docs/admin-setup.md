# TELDEV admin: setup

The admin at teldev.org/admin signs people in with their Microsoft 365 accounts. Roles, sessions and the activity log live in their own Neon database.

Until steps 1 to 3 are done (the Microsoft variables plus a connected database), the old shared `ADMIN_PASSWORD` still works ("setup mode", Owner only, no Admins/Inbox/Profile/Activity pages). As soon as Microsoft sign-in is configured, the password login switches off.

## 1. App registration (Microsoft Entra admin centre)

1. Entra ID > App registrations > New registration. Name: `TELDEV admin sign-in`. Supported account types: **Accounts in this organizational directory only** (single tenant).
2. Redirect URI: platform **Web**, `https://teldev.org/api/admin/auth/callback`. If the site is also served from www, add `https://www.teldev.org/api/admin/auth/callback` too. For local testing add `http://localhost:3000/api/admin/auth/callback`.
3. Certificates & secrets > New client secret. Copy the **Value**.
4. API permissions > Add a permission > Microsoft Graph > **Delegated**: `User.Read`, `offline_access`, `openid`, `profile`, `email`, `Mail.ReadWrite`, `Mail.Send`, `Mail.ReadWrite.Shared`, `Mail.Send.Shared`. Then **Grant admin consent for TELDEV**.
   Use a separate registration from the one the website uses to send contact-form email; that one has application permissions and should keep only `Mail.Send`.
5. Optional but recommended: Enterprise applications > TELDEV admin sign-in > Properties > **Assignment required = Yes**, then assign only the people who should be admins. Conditional Access policies (MFA, compliant device) apply automatically.

## 2. Database

Connect Neon to the teldev.org project from Vercel (Storage). The integration adds `DATABASE_URL` by itself, and the admin uses it. Tables are created on first sign-in. Set `ADMIN_DATABASE_URL` only if you want the admin to use a different database from the one connected.

## 3. Vercel environment variables (teldev.org project)

| Variable | Value |
|---|---|
| `AUTH_ENTRA_TENANT_ID` | Directory (tenant) ID of the registration |
| `AUTH_ENTRA_CLIENT_ID` | Application (client) ID |
| `AUTH_ENTRA_CLIENT_SECRET` | The secret value from step 1.3 |
| `ADMIN_OWNER_EMAILS` | Your address, e.g. `joshua@teldev.org`. Listed people become Owners on their first sign-in. You can remove it once you are in. |
| `ADMIN_SESSION_SECRET` | Already set. It also encrypts the stored mail tokens, so changing it signs everyone out. |
| `AUTH_ENTRA_REDIRECT_URI` | Optional: only if the callback URL differs from `<site>/api/admin/auth/callback` |
| `VERCEL_ANALYTICS_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_TEAM_ID` | For the Analytics tab: a Vercel access token (Account settings > Tokens), the project id or name, and the team id if the project is in a team |

Redeploy. Sign in at teldev.org/admin with Microsoft.

## 4. Shared mailboxes in the Inbox

1. As an Owner, add the mailbox on the Admins page (for example contact@teldev.org).
2. In the Exchange admin centre > Recipients > Mailboxes > the mailbox > Delegation, give each admin who should use it **Full Access** (read) and **Send As** (send). Changes can take up to an hour to apply.

An admin sees a shared mailbox in the Inbox only when Microsoft 365 gives them access. Removing them in Exchange removes it from the admin too.

## Roles

| Role | Can |
|---|---|
| Owner | Everything, including adding and removing admins and the activity log |
| Editor | Blog, analytics |
| Trainer | AI training (companies, staff lists, results, leads), analytics |
| Viewer | AI training results and analytics, read only |

Everyone has their own Inbox and Profile. Sessions end after 60 minutes without use and after 12 hours in total. Owners can sign any admin out everywhere; everyone can end their own other sessions from Profile.
