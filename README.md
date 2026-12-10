# Beacon Trust

Beacon Trust is a Next.js banking frontend with a separate Express API server.

## Run the frontend

```bash
npm install
npm run dev
```

This starts both the Next.js frontend and the Express API. Open `http://localhost:3000`.

## Build for production

```bash
npm run build
npm start
```

## Run the API separately

Install the API dependencies and configure the root `.env` file:

```bash
cd server
npm install
npm run dev
```

When running the frontend separately, use `npm run web:dev` from the repository root.

Set `API_SERVER_URL` to the deployed API origin, without `/api`, when the API is hosted separately from the frontend. `NEXT_PUBLIC_API_BASE_URL=https://your-api.example.com/api` is also supported.

## Deploy on Vercel

Import the repository into Vercel. The root [vercel.json](./vercel.json) uses `npm run build`, and Vercel detects the Next.js output automatically.
