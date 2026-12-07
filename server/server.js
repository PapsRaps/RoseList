import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import prisma from './config/database.js';
import sessionMiddleware from './config/session.js';
import authRoutes from './routes/authRoutes.js';
import accountRoutes from './routes/accountRoutes.js';
import listRoutes from './routes/listRoutes.js';
import itemRoutes from './routes/itemRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true,
}));
app.use(express.json());
app.use(sessionMiddleware);
app.use('/api/auth', authRoutes);
app.use('/api/account', accountRoutes);
app.use('/api/lists', listRoutes);
app.use('/api/items', itemRoutes);

app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        data: {
            message: 'RoseList API is running!',
        },
    });
});

app.get('/api/test-db', async (req, res) => {
    try {
        await prisma.$connect();

        res.json({
            success: true,
            message: 'Successfully connected to PostgreSQL!',
        });
    } catch (error) {
        console.error('Database connection failed:', error);

        res.status(500).json({
            success: false,
            message: 'Database connection failed.',
        });
    }
});


app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});