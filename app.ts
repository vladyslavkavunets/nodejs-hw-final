import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import authRoutes from './src/routes/auth.routes.js';
import announcementsRoutes from './src/routes/announcements.routes.js';
import { getOpenApiDocument } from './src/openapi.js';
import logger from './src/logger.js';

const app = express();

const allowedOrigins = process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : [];

app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  }
}));

app.use(pinoHttp({ logger }));
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(getOpenApiDocument()));
app.use('/auth', authRoutes);
app.use('/announcements', announcementsRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
});