import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import prisma from './config/database.js';
import sessionMiddleware from './config/session.js';
import authRoutes from './routes/authRoutes.js';
import accountRoutes from './routes/accountRoutes.js';
import listRoutes from './routes/listRoutes.js';
import itemRoutes from './routes/itemRoutes.js';

import 'dotenv/config';
import allowedOrigins from './config/allowedOrigins.js';
import verifyOrigin from './middleware/verifyOrigin.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
}));
app.use(verifyOrigin);
app.use(express.json());
app.use(sessionMiddleware);
app.use('/api/auth', authRoutes);
app.use('/api/account', accountRoutes);
app.use('/api/lists', listRoutes);
app.use('/api', itemRoutes);

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});