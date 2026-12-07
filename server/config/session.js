import 'dotenv/config';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';

const PgSession = connectPgSimple(session);

const sessionMiddleware = session({
    store: new PgSession({
        conString: process.env.DATABASE_URL,
        createTableIfMissing: true,
        ttl: 7 * 24 * 60 * 60,
        pruneSessionInterval: 60 * 15,
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
    },
});

export default sessionMiddleware;