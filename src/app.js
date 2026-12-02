const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const AppError = require('./utils/AppError');
const errorMiddleware = require('./middlewares/error.middleware');
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const eventRoutes = require('./routes/event.routes');
const subscriptionRoutes = require('./routes/subscription.routes');
const certificateRoutes = require('./routes/certificate.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ message: 'API de Eventos no ar' }));

app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, { swaggerOptions: { persistAuthorization: true } })
);
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));

app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/events', eventRoutes);
app.use('/subscriptions', subscriptionRoutes);
app.use('/certificates', certificateRoutes);

app.use((req, res) => {
  throw new AppError('Rota não encontrada', 404);
});

app.use(errorMiddleware);

module.exports = app;