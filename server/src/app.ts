/// <reference path="./types/session.d.ts" />
import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import session from 'express-session';
import pgSession from 'connect-pg-simple';
import pg from 'pg';
import pinoHttp from 'pino-http';
import router from './routes/index.js';
import { logger } from './lib/logger.js';
import { verifyToken } from './lib/jwt.js';

const app: Express = express();

// Trust Replit's reverse proxy so req.secure is true over HTTPS and
// SameSite=None; Secure cookies are issued correctly in production.
app.set('trust proxy', 1);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) { return { id: req.id, method: req.method, url: req.url?.split('?')[0] }; },
      res(res) { return { statusCode: res.statusCode }; },
    },
  }),
);

// CORS: reflect back whatever origin the browser sends so any static host
// (GO54, Netlify, Vercel, etc.) can call this API with credentials.
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin requests (origin === undefined) and all cross-origin.
      callback(null, origin ?? true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  }),
);

// Explicit OPTIONS preflight handler — required for cross-origin POST/PATCH/DELETE.
// Express 5 / path-to-regexp v8 requires /{*path} instead of bare *.
app.options('/{*path}', cors({
  origin: (origin, callback) => { callback(null, origin ?? true); },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const sessionSecret = process.env['SESSION_SECRET'];
if (!sessionSecret) {
  throw new Error('SESSION_SECRET environment variable is required but not set.');
}

// Resolve DB connection string (same logic as db.ts)
let _sessionConStr = process.env['NEON_DATABASE_URL'] || process.env['DATABASE_URL'] || '';
if (_sessionConStr && !/^postgres(ql)?:\/\//i.test(_sessionConStr) && _sessionConStr.includes('=')) {
  _sessionConStr = _sessionConStr.slice(_sessionConStr.indexOf('=') + 1);
}

// Use an explicit pg.Pool so we can pass SSL settings — Neon requires SSL and
// connect-pg-simple's built-in conString path doesn't enable it automatically.
const _sessionPool = new pg.Pool({
  connectionString: _sessionConStr || undefined,
  ssl: (_sessionConStr.includes('neon.tech') || _sessionConStr.includes('sslmode=require'))
    ? { rejectUnauthorized: false }
    : false,
  max: 3,
});

const PgStore = pgSession(session);

const isProduction = process.env['NODE_ENV'] === 'production';
// Replit always serves over HTTPS — use Secure + SameSite=None even in dev
// so cookies aren't silently dropped in the preview iframe or cross-origin.
const isReplit = !!process.env['REPL_ID'];
const useSecureCookie = isProduction || isReplit;

app.use(
  session({
    store: new PgStore({
      pool: _sessionPool,
      // Session table is created by initDb() in db.ts — no file lookup needed
      pruneSessionInterval: 60 * 60,
    }),
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      // SameSite=None + Secure required when the frontend is on a different
      // domain (GO54 → Replit API) OR when running in Replit's HTTPS preview.
      // Plain local dev without REPL_ID can use Lax + insecure.
      secure: useSecureCookie,
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      sameSite: useSecureCookie ? 'none' : 'lax',
    },
  }),
);

// JWT fallback middleware — runs after session middleware.
// If the session has no userId (cross-origin cookie blocked by browser),
// validate the Bearer token from the Authorization header and populate the
// session-compatible fields on the request so requireAuth/requireAdmin work.
app.use((req: Request, _res: Response, next: NextFunction) => {
  if (!req.session?.userId) {
    const auth = req.headers['authorization'];
    if (auth && auth.startsWith('Bearer ')) {
      const payload = verifyToken(auth.slice(7));
      if (payload) {
        req.session.userId = payload.userId;
        req.session.role = payload.role;
      }
    }
  }
  next();
});

app.use('/api', router);

export default app;
