import 'reflect-metadata';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import morgan from 'morgan';
import { AppDataSource } from './config/database';
import { errorHandler } from './middleware/error-handler';
import userRoutes from './routes/user.routes';
import vacationRoutes from './routes/vacation.routes';
import { runSeed } from './seed';
import { logger } from './utils/logger';

dotenv.config();

export const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(
    morgan(':method :url :status :res[content-length] - :response-time ms', {
        stream: { write: msg => logger.http(msg.trim()) },
        skip: req => req.url === '/',
    })
);

app.use('/api/vacations', vacationRoutes);
app.use('/api/users', userRoutes);

app.get('/', (_req, res) => res.send('Vacation Management API'));

app.use(errorHandler);

// Only start listening when this file is the entry point, not when imported by tests
if (require.main === module) {
    logger.info('Connecting to database...');
    AppDataSource.initialize()
        .then(async () => {
            logger.info('Database connected successfully');
            await runSeed();
            app.listen(PORT, () =>
                logger.info(`Server is running on port ${PORT}`, { port: PORT })
            );
        })
        .catch(err => {
            logger.error('Failed to initialize data source', { err });
            process.exit(1);
        });
}
