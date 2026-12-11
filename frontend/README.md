# Frontend

The Vite development server proxies `/api` requests to the backend using the
repository-root `PORT` setting (default `4000`). Set `VITE_API_PROXY_TARGET` in
the frontend environment if the backend is listening at another URL.

Run the backend and frontend in separate terminals:

```sh
cd backend
npm install
npm run dev
```

```sh
cd frontend
npm install
npm run dev
```

The backend needs `MONGO_URI` and `JWT_SECRET` in `backend/.env` or the
repository-root `.env`. The same-origin Vite proxy forwards authentication
cookies and API requests during development.

## API URL

The frontend API base URL is centralized in `src/config.js`. For deployment
with a separately hosted backend, set `VITE_API_BASE_URL` in the frontend
hosting environment to the backend URL ending in `/api` (for example,
`https://your-backend.example.com/api`). If it is unset, the frontend uses
`/api`, which works with the local Vite development proxy.
