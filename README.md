# Beacon Trust

Beacon Trust is a Next.js banking frontend with a separate Express API server.

## Run the frontend

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build for production

```bash
npm run build
npm start
```

## Run the API

Install the API dependencies and configure the root `.env` file:

```bash
cd server
npm install
npm run dev
```

Set `NEXT_PUBLIC_API_BASE_URL` to the deployed API URL, including `/api`, when the API is hosted separately from the frontend.

## Deploy on Vercel

Import the repository into Vercel. The root [vercel.json](./vercel.json) uses `npm run build`, and Vercel detects the Next.js output automatically.
