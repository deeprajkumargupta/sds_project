const express = require('express');
const cors = require('cors');
const path = require('path');
const env = require('./config/env');
const connectDB = require('./config/db');
const { uploadsRoot } = require('./config/multer');
const { notFound, errorHandler } = require('./middleware/error.middleware');

const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/users/user.routes');
const eventRoutes = require('./modules/events/event.routes');
const registrationRoutes = require('./modules/registrations/registration.routes');
const attendanceRoutes = require('./modules/attendance/attendance.routes');
const notificationRoutes = require('./modules/notifications/notification.routes');
const announcementRoutes = require('./modules/notifications/announcement.routes');
const feedbackRoutes = require('./modules/feedback/feedback.routes');
const analyticsRoutes = require('./modules/analytics/analytics.routes');
const certificateRoutes = require('./modules/certificates/certificate.routes');

const app = express();

// Middleware
const allowedOrigins = [
  ...env.clientUrl.split(',').map((o) => o.trim()).filter(Boolean),
  'http://localhost:5173',
  'http://localhost:5174',
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Static file serving for local upload fallback
app.use('/uploads', express.static(path.resolve(uploadsRoot)));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ success: true, service: 'College Event Hub API', timestamp: new Date().toISOString() });
});

// Mount modular routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/admin', analyticsRoutes);
app.use('/api/certificates', certificateRoutes);

// Centralized error handling
app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  await connectDB();
  app.listen(env.port, () => {
    console.log(`College Event Hub API running on http://localhost:${env.port}`);
  });
};

if (require.main === module) {
  startServer();
}

module.exports = app;
