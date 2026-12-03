# Supabase contact form setup

1. Create a Supabase project.
2. In the Supabase SQL Editor, run [`schema.sql`](./schema.sql). The table allows anonymous inserts only; visitors cannot read submissions.
3. In the project API settings, copy the Project URL and public publishable (or legacy anon) key.
4. Copy `.env.example` to `.env` in the project root and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
5. Restart the Vite dev server. Submit a test request from `/contact/` and confirm it appears in `contact_submissions`.

Never put a `service_role` or other secret key in a `VITE_` variable. Values prefixed with `VITE_` are included in browser code.
