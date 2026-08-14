import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import authRoutes from './src/routes/auth.routes.js';
import announcementsRoutes from './src/routes/announcements.routes.js';
import { getOpenApiDocument } from './src/openapi.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(getOpenApiDocument()));

app.use('/auth', authRoutes);
app.use('/announcements', announcementsRoutes);

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});