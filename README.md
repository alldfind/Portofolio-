# Aldy Firmansyah — Personal Portfolio

A personal portfolio website built to showcase projects, certificates, technical skills, and personal information. The site also includes a contact section, a moderated community comment feature, an administrator dashboard, and **Furina AI**, a chat companion powered by Google Gemini through Supabase Edge Functions.

> **Development status:** The portfolio is usable and prepared for deployment, while some features and integrations may still require project-specific configuration. The design, content, database schema, and AI model availability may change as the project evolves.

## Features

### Public portfolio

- Home and About sections with animated visual elements.
- Statistics section.
- Projects showcase with technology tags and optional live-demo / GitHub links.
- Individual project detail pages.
- Certificates showcase with an image viewer and previous / next navigation.
- Tech Stack showcase.
- Contact section with a `mailto:`-based contact form.
- Responsive layout for desktop, tablet, and mobile screens.

### Community comments

- Visitors can submit comments.
- New comments are stored with `pending` status.
- Only approved comments are displayed publicly.
- Administrators can moderate comments from the admin dashboard.

### Admin dashboard

- Supabase Auth-based administrator sign-in.
- Protected admin routes.
- Management pages for projects, certificates, tech stack, comments, and site settings.
- **Furina Chat Management** page for reviewing visitor conversations, reading message history, searching conversations, and deleting an individual conversation with its related messages.

### Furina AI chat

- A Furina-themed chat companion embedded in the public portfolio.
- Visitors do not need to register or sign in manually. The frontend creates a Supabase Anonymous Auth session for the chat.
- Conversations and messages are stored in Supabase PostgreSQL.
- AI requests are handled by the `furina-chat` Supabase Edge Function; the Gemini API key stays on the server.
- Ordered model fallback: the function tries the primary model first and then the configured backup models when the primary model is unavailable or hits a retryable limit/error.
- The currently configured model order is:
  1. `gemma-4-31b-it` — primary model.
  2. `gemini-3.5-flash-lite` — first fallback.
  3. `gemini-3.1-flash-lite` — second fallback.
- The model used for an assistant response is recorded in `furina_messages.model_id`.
- Administrators can inspect and delete conversations from the protected **Furina Chats** page.

> **Model and quota note:** Model availability, free-tier eligibility, rate limits, and quotas are controlled by Google and can change. The three IDs above are the configured IDs in this codebase; check the [Gemini API model documentation](https://ai.google.dev/gemini-api/docs/models) and [rate limits](https://ai.google.dev/gemini-api/docs/rate-limits) before changing or deploying the model list. The displayed quota is not a guaranteed daily capacity; RPM, input TPM, and RPD limits may all apply.

## Tech Stack

| Technology | Purpose |
| --- | --- |
| [React](https://react.dev/) | User interface |
| [Vite](https://vite.dev/) | Development server and build tooling |
| [Tailwind CSS](https://tailwindcss.com/) | Styling and responsive layouts |
| [React Router](https://reactrouter.com/) | Client-side routing |
| [Supabase](https://supabase.com/) | PostgreSQL database, Auth, Row Level Security (RLS), and file storage |
| [Supabase Edge Functions](https://supabase.com/docs/guides/functions) | Server-side TypeScript functions for chat and admin operations |
| [Deno](https://deno.com/) | Runtime and tooling for Supabase Edge Functions |
| [Google Gemini API](https://ai.google.dev/gemini-api/docs) | AI responses for Furina chat, with ordered model fallback |
| [Lucide React](https://lucide.dev/) | Interface icons |
| [Vercel](https://vercel.com/) | Hosting and deployment |

## Getting Started

### Requirements

- Node.js and npm.
- Git.
- A Supabase project.
- Deno 2.x for checking and working with Edge Function TypeScript locally.
- A Google AI Studio / Gemini API key for the AI chat feature.
- Supabase CLI for linking and deploying Edge Functions.

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd <YOUR_PROJECT_FOLDER>
```

### 2. Install dependencies

```bash
npm install
```

If the Supabase client is not already listed in `package.json`, install it with:

```bash
npm install @supabase/supabase-js
```

### 3. Configure frontend environment variables

Create `.env.local` in the project root:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Ensure `src/lib/supabase.js` initializes the client using the same variable names:

```javascript
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Supabase environment variables are missing.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

If `src/lib/supabase.js` already exports `supabase`, keep the existing file and make sure its environment variable names match. Use only a Supabase publishable key or legacy `anon` key in browser code, with RLS enabled.

**Never** place any of the following in React code or a `VITE_` variable:

- Supabase secret key / legacy `service_role` key.
- `GEMINI_API_KEY`.
- `FURINA_ADMIN_USER_IDS`.
- Any other private server credential.

Do not commit `.env`, `.env.local`, or real credentials to GitHub. A placeholder `.env.example` is safe to commit.

## Supabase Database Setup

The application uses these public tables:

| Table | Purpose |
| --- | --- |
| `projects` | Project content, links, technology tags, thumbnails, and publication state |
| `certificates` | Certificate details, issuer, issue date, image, and certificate link |
| `tech_stack` | Technology name, category, icon, and publication order |
| `comments` | Visitor comments, moderation status, and pinned state |
| `site_settings` | Portfolio identity, profile images, contact details, social links, and website metadata |
| `admin_users` | Allow-list of Supabase Auth user IDs that are permitted to administer portfolio content |
| `furina_conversations` | Furina chat conversation metadata and owner ID |
| `furina_messages` | Visitor messages and Furina assistant replies, including the model ID used for a reply |

The complete bootstrap schema is stored at [`supabase/schema.sql`](supabase/schema.sql). It creates the portfolio and Furina chat tables, enables RLS, defines the relevant policies, creates the `project-images` and `comment-avatars` Storage buckets, and defines the administrator-check and chat-deletion database functions.

An incremental Furina chat migration is also provided at [`supabase/furina-chat-schema-migration.sql`](supabase/furina-chat-schema-migration.sql) for an existing database that already contains the portfolio tables. Review the migration and existing database policies before applying it. Keep SQL files in the repository as source-controlled database documentation; do not assume that committing a SQL file applies it to the hosted database.

### Apply the schema to a new Supabase project

1. Create a Supabase project.
2. Open **SQL Editor** in the Supabase Dashboard.
3. Open `supabase/schema.sql` from this repository and review it.
4. Run the script in the new / empty project.
5. Check **Table Editor**, **Authentication**, and **Storage** to confirm that the expected resources were created.

### Existing Supabase project

If the database already contains data, **do not run the full bootstrap schema blindly**. Back up important data first. Review existing table columns, grants, triggers, foreign keys, and RLS policies. Existing permissive RLS policies can combine with newly added policies and unintentionally widen access.

For an existing portfolio database, review and apply the incremental Furina migration where appropriate. The migration is not a substitute for reviewing the current database state; reconcile policy names and grants with the policies already installed in the project.

### Enable Anonymous Auth for Furina

Public visitors do not need a visible login form for the chat. The frontend calls `supabase.auth.signInAnonymously()` to create an anonymous Auth session.

1. Open **Authentication** in the Supabase Dashboard.
2. Find the sign-in provider settings.
3. Enable **Allow anonymous sign-ins**.
4. Keep RLS enabled on `furina_conversations` and `furina_messages`.

Anonymous Auth users receive the `authenticated` database role, so policies must still restrict access to rows whose `owner_id` matches `auth.uid()`. Do not grant the `anon` database role unrestricted access to chat tables.

### Admin account setup

Admin login credentials are managed by **Supabase Auth**, not stored as plain text in a custom table. Supabase stores the account in its protected `auth.users` schema. The `public.admin_users` table associates an Auth user's UUID with administrator permission; it does not store passwords.

1. In Supabase Dashboard, open **Authentication → Users**.
2. Create the administrator account.
3. Copy that user's **UID**.
4. Add the UID to `public.admin_users`:

```sql
insert into public.admin_users (user_id)
values ('PASTE-AUTH-USER-UUID-HERE');
```

5. Keep public sign-ups disabled if the portfolio should have admin-only accounts. Create additional administrator accounts manually and add their UIDs to the allow-list.

The current `furina-admin` Edge Function also uses a server-side allow-list secret named `FURINA_ADMIN_USER_IDS`. Add the administrator Auth UID as its value. For multiple administrators, separate UUIDs with commas. Keep this secret in Supabase Edge Function Secrets; never place it in frontend code. Keep the `public.admin_users` allow-list and `FURINA_ADMIN_USER_IDS` synchronized when administrators are added or removed.

The React `ProtectedRoute` is a frontend navigation guard, not the only security layer. The admin Edge Function independently validates the signed-in user's JWT and checks the server-side administrator allow-list before using privileged database access.

## Furina AI Edge Functions

Two Edge Functions have separate responsibilities:

| Function | Purpose | Caller |
| --- | --- | --- |
| `furina-chat` | Validates a visitor session, validates conversation ownership, calls the Gemini model fallback chain, and saves the assistant response | A visitor with a valid Supabase Auth session, including Anonymous Auth |
| `furina-admin` | Lists conversations, reads messages, and deletes a conversation with its related messages | An authenticated administrator whose UID is in `FURINA_ADMIN_USER_IDS` |

Both functions should keep JWT verification enabled in `supabase/config.toml`:

```toml
[functions.furina-chat]
verify_jwt = true

[functions.furina-admin]
verify_jwt = true
```

### Edge Function secrets

In Supabase Dashboard, open **Edge Functions → Secrets** and configure the following production secrets:

| Secret | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Server-side key used by `furina-chat` to call the Google Gemini API |
| `FURINA_ADMIN_USER_IDS` | Comma-separated Supabase Auth user UUIDs allowed to use `furina-admin` |

Supabase injects project configuration values such as `SUPABASE_URL`, publishable key dictionaries, and secret key dictionaries into the Edge Function runtime. The function uses the Supabase secret/service key only on the server, after validating the caller. Do not manually copy the secret key into React, Vite environment variables, GitHub, or public documentation.

For local Edge Function development, Supabase documents `supabase/functions/.env` as the local Edge Function secrets file. Keep it out of Git. Local and production secrets are configured separately. See [Supabase Edge Function Secrets](https://supabase.com/docs/guides/functions/secrets).

### Deploy Edge Functions

Install and authenticate the Supabase CLI, then link the local repository to the correct Supabase project:

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
```

Deploy each function separately:

```bash
npx supabase functions deploy furina-chat
npx supabase functions deploy furina-admin
```

A successful CLI deployment confirms that the function code was uploaded. It does not by itself verify that secrets, database policies, admin UID allow-lists, or frontend calls are configured correctly. After deploying, inspect the function logs and test each function through the application.

## Furina Chat Management

The **Furina Chats** admin page is available at `/admin/furina-chats` after it is registered in the admin router and sidebar.

The current page supports:

- Listing up to 200 recent conversations.
- Searching by conversation title, visitor ID, or conversation ID.
- Opening a conversation and viewing up to 500 messages.
- Viewing the model ID recorded for assistant replies.
- Deleting one conversation after a confirmation prompt. The related user and assistant messages are deleted with it.

There is no bulk-delete-all action in the current page. Deletion is permanent. The admin page calls `furina-admin`; it must be deployed and its secret allow-list and SQL function must be configured before the page can load data or delete conversations.

## Storage Buckets

The SQL schema creates:

- `project-images`: public image URLs for project thumbnails; admin-only upload, update, and delete; maximum 5 MB per image.
- `comment-avatars`: public image URLs for visitor comment avatars; visitor uploads are limited by the bucket to JPG, PNG, or WEBP and 1 MB, with filenames beginning `visitor-`.

A public bucket means its files can be viewed by anyone who has the URL. Do not upload private images or documents to these buckets.

## Run Locally

Start the Vite development server:

```bash
npm run dev
```

Vite prints the local development URL in the terminal, usually `http://localhost:5173`.

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

### Check Edge Function TypeScript locally

Deno is used by Supabase Edge Functions. To check the Furina chat function from the project root:

```bash
deno check supabase/functions/furina-chat/index.ts
```

To check the admin function:

```bash
deno check supabase/functions/furina-admin/index.ts
```

The VS Code Deno extension can be enabled for `supabase/functions` only, so it does not change the TypeScript tooling used by the React / Vite frontend.

## Deployment to Vercel

1. Push the project to a GitHub repository.
2. In Vercel, import that GitHub repository.
3. Select the Vite framework preset, or configure the build settings manually:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Project Settings → Environment Variables**.
5. Deploy the project.

After the repository is connected, pushes to the configured production branch can trigger new Vercel deployments automatically. A Git push does **not** automatically deploy Supabase Edge Functions unless a separate CI/CD workflow has been configured. Deploy Edge Functions with the Supabase CLI or a secured deployment workflow.

## Security Notes

- Keep RLS enabled on every table exposed through the Supabase Data API.
- Keep visitor chat rows scoped to `owner_id = auth.uid()`.
- Only the backend Edge Function should save assistant messages using its server-side privileged client.
- Never put a Supabase secret key / `service_role` key or Gemini API key in React code, `VITE_` variables, or a public repository.
- Keep `verify_jwt = true` for `furina-chat` and `furina-admin`.
- The `furina-admin` function must check the authenticated user's UID against its server-side allow-list before it uses privileged database access.
- Render chat content as text in React. Do not render untrusted visitor or AI content with `dangerouslySetInnerHTML` unless it is properly sanitized for the exact rendering context.
- Anonymous Auth is not a replacement for rate limiting. The chat function includes a basic per-user request limit; production deployments should monitor usage and consider additional abuse prevention.
- Google Gemini quotas and model availability may change. Review current Google documentation before modifying the fallback list.

## Project Structure

A simplified overview of the source structure:

```text
src/
├── admin/
│   ├── components/
│   │   ├── AdminSidebar.jsx
│   │   └── ProtectedRoute.jsx
│   ├── layouts/
│   │   └── AdminLayout.jsx
│   └── pages/
│       ├── Certificates.jsx
│       ├── Comments.jsx
│       ├── Dashboard.jsx
│       ├── FurinaChats.jsx
│       ├── Login.jsx
│       ├── Projects.jsx
│       ├── Settings.jsx
│       └── TechStack.jsx
├── components/
│   ├── About.jsx
│   ├── BubbleBackground.jsx
│   ├── Contact.jsx
│   ├── FurinaCompanion2D.jsx
│   ├── Footer.jsx
│   ├── Home.jsx
│   ├── Navbar.jsx
│   ├── Portfolio.jsx
│   ├── ProjectDetailPage.jsx
│   └── StatsSection.jsx
├── hooks/
├── lib/
│   └── supabase.js
└── App.jsx

supabase/
├── functions/
│   ├── furina-admin/
│   │   ├── deno.json
│   │   └── index.ts
│   └── furina-chat/
│       ├── deno.json
│       └── index.ts
├── config.toml
├── furina-chat-schema-migration.sql
└── schema.sql
```

Your local project may contain additional files as it evolves. Keep schema and migration files aligned with the actual database changes applied to your Supabase project.

## Credits & Inspiration

Some ideas and visual references for this portfolio were inspired by the work of **Eki Zulfar Rachman**.

- Website: [EkiZR](https://ekizr.com/)
- GitHub: [EkiZR](https://github.com/EkiZR)

The implementation, content, and customizations in this repository have been adapted for this portfolio. Thank you for sharing work that can serve as inspiration.

## Author

**Aldy Firmansyah**

This is a personal project that will continue to receive updates as I learn, build, and explore new ideas.
