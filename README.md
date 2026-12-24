# misalgo

> The algorithms you missed.

A minimal DSA practice tracker for reviewing the problems that tripped you up, why they went wrong, and whether you needed a hint.

**Live site:** [misalgo.vercel.app](https://misalgo.vercel.app)  
**Version:** v0 (read-only database preview with local interactive state)

---

## Features (v0)

- **Live Supabase sync** — Server Component fetches fresh rows from PostgreSQL on every request using Next.js 16 `connection()` and `<Suspense>` streaming (Partial Prerendering).
- **Minimal monochrome workspace** — Hairline-bordered table UI built with Tailwind CSS v4 (light and dark mode aware).
- **Search & status filters** — Filter by `All`, `Solved`, or `Unsolved`, and search across problem names and mistake notes.
- **Interactive local preview** — Toggle `Solved` / `Unsolved` status pills, check off `hint_taken` boxes, and type directly inside `what_went_wrong` note fields.
- **Unsaved state indicator** — Displays the count of locally modified rows with a one-click `Reset` button to restore database values.

> **Why is v0 read-only?**  
> Row Level Security (RLS) is enabled with a `SELECT`-only policy so public visitors cannot alter or delete database rows before authentication is implemented. All toggle and note edits stay in your browser session and reset on refresh.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js 16.5 (App Router, Turbopack, Cache Components) |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS v4 |
| **Database** | Supabase (PostgreSQL + `@supabase/supabase-js`) |
| **Deployment** | Vercel |

---

## Project Structure

```text
misalgo/
├── src/
│   ├── app/
│   │   ├── globals.css              # Tailwind v4 styles
│   │   └── page.tsx                 # Server Component (Supabase query + Suspense shell)
│   ├── components/
│   │   └── ProblemsDashboard.tsx    # Client Component (table, filters, search, local state)
│   └── lib/
│       └── supabase.ts              # Supabase client initialization
└── .env.local                       # Local environment variables (gitignored)
```

---

## Database Setup (Supabase)

### 1. `problems` Table Schema

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `int8` / `uuid` | Primary key |
| `created_at` | `timestamptz` | Creation timestamp (displayed in `en-IN` / `Asia/Kolkata`) |
| `problem_name` | `text` | Problem title |
| `status` | `text` or `bool` | Parsed as `Solved` or `Unsolved` (empty values default to `Unsolved`) |
| `hint_taken` | `bool` | Whether a hint was used |
| `what_went_wrong` | `text` | Notes on the mistake or missed approach |

### 2. Row Level Security (RLS)

Keep RLS **enabled** on `public.problems` and add a single read-only policy for v0 (leaving `INSERT`, `UPDATE`, and `DELETE` blocked):

```sql
CREATE POLICY "Allow public read for v0"
ON public.problems
FOR SELECT
USING (true);
```

---

## Local Development

1. **Clone and install dependencies:**

   ```bash
   git clone [https://github.com/aayushmaangupta8a-star/misalgo.git](https://github.com/aayushmaangupta8a-star/misalgo.git)
   cd misalgo
   npm install
   ```

2. **Add environment variables:**

   Create a `.env.local` file in the project root:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=[https://your-project-id.supabase.co](https://your-project-id.supabase.co)
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   ```

3. **Run the dev server:**

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`.

4. **Verify a production build locally:**

   ```bash
   npm run build
   ```

---

## Deployment (Vercel)

1. Import the repository in Vercel.
2. Under **Settings → Environment Variables**, add both keys as **Config** for **Production**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
3. Every push to `main` automatically builds and deploys to production.

---

## Roadmap (v1)

- [ ] Supabase Auth for user accounts and sign-in
- [ ] Add `user_id` column to `problems` with scoped RLS (`auth.uid() = user_id`)
- [ ] Enable persistent `INSERT`, `UPDATE`, and `DELETE` operations
- [ ] Persist status toggles, `hint_taken` checkboxes, and `what_went_wrong` notes to PostgreSQL
- [ ] In-app UI to add and delete logged problems
