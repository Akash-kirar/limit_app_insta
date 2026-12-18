# Pixora

A premium, responsive photo-sharing social app inspired by the supplied visual references.

## Run locally

```powershell
npm run install:all
npm run server
# in a second terminal
npm run dev
```

The frontend runs at `http://localhost:5173` and the API runs at `http://localhost:5000`.

## Supabase image storage

Uploaded post images are sent to the API as data URLs and written to the
`post-images` Supabase Storage bucket. Signed-in uploads use the user's access
token and are stored under a folder named with that user's id. If guest uploads
should also be persisted in Storage, set `SUPABASE_SERVICE_ROLE_KEY` in
`backend/.env`. Keep that key server-only and never add it to `frontend/.env`.

Apply the SQL files in `backend/supabase/migrations/` to the Supabase project
before publishing posts. The migrations create the bucket and its ownership
policies.

## Deploy to Netlify

The root `netlify.toml` configures Netlify to build the Vite app from `frontend/`
and publish `frontend/dist`. Connect the repository to Netlify and trigger a new
deploy after pushing this configuration.

## Architecture

- `frontend/` — React + Vite UI, responsive from desktop down to mobile.
- `backend/` — Express REST API with an in-memory development data store. Routes are designed so a database layer can be added without changing the client contract.

## Main capabilities

- Feed with likes, saves, comments, sharing, filters and trending tags
- Create post modal, photo link/upload-preview flow and post visibility
- Stories, profile card, follow suggestions and saved posts
- Search overlay, notifications and direct-message drawer
- Mobile-first bottom navigation and adaptive layouts
