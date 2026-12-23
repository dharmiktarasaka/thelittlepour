# Deployment Guide (Render + Vercel)

## 1. Deploy Backend (`server/`) on Render
1. Push this repository to GitHub (`.gitignore` already excludes `node_modules/`, `dist/`, `.env`, and `server/data/`).
2. In **Render** → **New +** → **Web Service** (or use `render.yaml` Blueprint):
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
3. Add Environment Variable in Render:
   - `MONGODB_URI`: your MongoDB Atlas connection string (`mongodb+srv://...`)
   - `INSTAGRAM_ACCESS_TOKEN` *(optional, for live Instagram Reels)*: your Instagram Graph API / Basic Display access token
   - `INSTAGRAM_HANDLE` *(optional)*: `thelittlepour.in`
4. In **MongoDB Atlas** → **Network Access**, allow `0.0.0.0/0` so Render's dynamic IPs can connect.
5. Copy your deployed Render URL (e.g. `https://little-pour-server.onrender.com`).

## 2. Deploy Main Website (`client/`) on Vercel
1. In **Vercel** → **Add New Project** → import the same GitHub repo.
2. Set **Root Directory** to `client`.
3. Add Environment Variable:
   - `VITE_API_URL` = `https://little-pour-server.onrender.com` (no trailing slash)
4. Deploy!

## 3. Deploy Admin Panel (`admin/`) on Vercel
1. In **Vercel** → **Add New Project** → import the same GitHub repo again.
2. Set **Root Directory** to `admin`.
3. Add Environment Variable:
   - `VITE_API_URL` = `https://little-pour-server.onrender.com` (no trailing slash)
4. Deploy!
