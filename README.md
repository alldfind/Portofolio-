# Aldy Firmansyah — Personal Portfolio

A personal portfolio website built to showcase projects, certificates, technical skills, and personal information. It also includes a contact section, a moderated community comment feature, and an administrator dashboard.

> **Development status:** The portfolio is already usable and published-ready, but it is still a work in progress. The design, content, and features may continue to receive updates.

## Features

- Home and About sections with animated visual elements.
- Statistics section.
- Projects showcase with technology tags and optional live-demo / GitHub links.
- Individual project detail pages.
- Certificates showcase with an image viewer and previous / next navigation.
- Tech Stack showcase.
- Contact section with a mailto-based contact form.
- Community comments with moderation. Visitors can submit comments, but only approved comments are displayed publicly.
- Admin dashboard for managing projects, certificates, tech stack, comments, and portfolio settings.
- Responsive layout for desktop, tablet, and mobile screens.

## Tech Stack

| Technology | Purpose |
| --- | --- |
| [React](https://react.dev/) | User interface |
| [Vite](https://vite.dev/) | Development server and build tooling |
| [Tailwind CSS](https://tailwindcss.com/) | Styling and responsive layouts |
| [React Router](https://reactrouter.com/) | Client-side routing |
| [Supabase](https://supabase.com/) | PostgreSQL database, authentication, and file storage |
| [Lucide React](https://lucide.dev/) | Interface icons |
| [Vercel](https://vercel.com/) | Hosting and deployment |

## Getting Started

### Requirements

- Node.js and npm
- A Supabase project
- Git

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

### 3. Configure environment variables

Create `.env.local` in the project root:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Then ensure `src/lib/supabase.js` initializes the client using those variable names:

```javascript
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Supabase environment variables are missing.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

If the existing `src/lib/supabase.js` already exports `supabase`, keep it and make sure the environment variable names match. Use a Supabase publishable key or legacy `anon` key in the browser. **Never** put a `service_role` key or Supabase secret key in frontend code or in a `VITE_` variable. Do not commit `.env`, `.env.local`, or real credentials to GitHub. A placeholder `.env.example` is safe to commit.

## Supabase Database Setup

The application uses these public tables:

| Table | Purpose |
| --- | --- |
| `projects` | Project content, links, technology tags, thumbnails, and publication state |
| `certificates` | Certificate details, issuer, issue date, image, and certificate link |
| `tech_stack` | Technology name, category, icon, and publication order |
| `comments` | Visitor comments, moderation status, and pinned state |
| `site_settings` | Portfolio identity, profile images, contact details, social links, and website metadata |
| `admin_users` | Allow-list of Supabase Auth user IDs that are permitted to administer the database |

The full SQL bootstrap script is included at [`supabase/schema.sql`](supabase/schema.sql). It creates the tables, enables Row Level Security (RLS), defines public/admin policies, creates the `project-images` and `comment-avatars` Storage buckets, and defines the administrator-check function.

### Apply the SQL

1. Create a new Supabase project.
2. Open **SQL Editor** in the Supabase Dashboard.
3. Open `supabase/schema.sql` from this repository and copy its contents.
4. Paste the SQL into the editor and run it.
5. Check the **Table Editor** and **Storage** pages to confirm that the tables and buckets were created.

> **Important:** `supabase/schema.sql` is a starter schema for a new / empty Supabase project. If you already have a database containing data, do not run it blindly. Compare the existing columns and policies first. Existing permissive RLS policies can combine with new policies and unintentionally widen access. Back up important data before changing your database.

### Admin account setup — read this carefully

Admin login credentials are managed by **Supabase Auth**, not stored as plain text in a custom `admins` table. Supabase keeps the account record in its protected `auth.users` schema. The `public.admin_users` table in this repository only associates an Auth user's UUID with administrator permission; it does not store passwords.

1. In Supabase Dashboard, open **Authentication → Users**.
2. Choose **Add user** and create the administrator account with the email and password you want to use on `/admin/login`.
3. Copy that user's **UID** from the Users list.
4. In SQL Editor, run the following after replacing the placeholder with the real UID:

```sql
insert into public.admin_users (user_id)
values ('PASTE-AUTH-USER-UUID-HERE');
```

5. Keep public sign-ups disabled if the site is intended to have only administrator accounts. Create additional admin accounts manually in Supabase Auth and add their UIDs to `public.admin_users`.

The RLS policies in `schema.sql` allow public visitors to read only published projects, published certificates, published tech stack items, the public settings row, and approved comments. Visitors can submit comments only with `pending` status and `is_pinned = false`. Only user IDs listed in `admin_users` can manage portfolio content and moderate comments.

> The SQL database allow-list secures database operations. The React `ProtectedRoute` should also verify that the signed-in user is an administrator, not merely that a session exists. Confirm that behavior in `src/admin/components/ProtectedRoute.jsx` before deploying this setup. The authentication source and the exact current implementation of that file should be checked against the SQL configuration.

### Storage buckets

The SQL script creates:

- `project-images`: public image URLs for published project thumbnails; admin-only upload, update, and delete; maximum 5 MB per image.
- `comment-avatars`: public image URLs for visitor comment avatars; visitor uploads are limited by the bucket to JPG, PNG, or WEBP and 1 MB, with filenames beginning `visitor-`.

A public bucket means its files can be viewed by anyone who has the URL. Do not upload private images or documents to these buckets.

### Database schema summary

The primary columns used by the React components include:

- `projects`: `title`, `slug`, `description`, `long_description`, `category`, `technologies`, `image_url`, `live_url`, `github_url`, `sort_order`, `is_featured`, `is_published`.
- `certificates`: `title`, `issuer`, `description`, `image_url`, `certificate_url`, `issued_at`, `sort_order`, `is_published`.
- `tech_stack`: `name`, `category`, `icon_url`, `sort_order`, `is_published`.
- `comments`: `name`, `avatar_url`, `message`, `status`, `is_pinned`, `created_at`.
- `site_settings`: `full_name`, `profession`, `bio`, `profile_image_url`, `profile_front_image_url`, `profile_back_image_url`, `email`, `location`, `github_url`, `linkedin_url`, `instagram_url`, `site_title`, `site_description`.

## Run Locally

```bash
npm run dev
```

Vite will print the local development URL in the terminal, usually `http://localhost:5173`.

Create a production build with:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Deployment to Vercel

1. Push the project to a GitHub repository.
2. In Vercel, import that GitHub repository.
3. Select the Vite framework preset, or configure the build settings manually:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Project Settings → Environment Variables**.
5. Deploy the project.

After the repository is connected, pushes to the configured production branch can trigger new deployments automatically. Preview deployments can be used to check changes before merging them into the production branch. Vercel environment variables must be configured for the environments in which the app is deployed.

## Project Structure

A simplified overview of the source structure:

```text
src/
├── admin/
│   ├── components/
│   ├── layouts/
│   └── pages/
├── components/
│   ├── About.jsx
│   ├── BubbleBackground.jsx
│   ├── Contact.jsx
│   ├── Footer.jsx
│   ├── Home.jsx
│   ├── Navbar.jsx
│   ├── Portfolio.jsx
│   ├── ProjectDetailPage.jsx
│   └── StatsSection.jsx
├── hooks/
├── lib/
└── App.jsx

supabase/
└── schema.sql
```

Your local project may contain additional files as it evolves.

## Credits & Inspiration

Some ideas and visual references for this portfolio were inspired by the work of **Eki Zulfar Rachman**.

- Website: [eki.my.id](https://eki.my.id)
- GitHub: [EkiZR](https://github.com/EkiZR)

The implementation, content, and customizations in this repository have been adapted for this portfolio. Thank you for sharing work that can serve as inspiration.

## Author

**Aldy Firmansyah**

This is a personal project that will continue to receive updates as I learn, build, and explore new ideas.
