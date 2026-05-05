require('dotenv').config({ path: '../.env' }); // Load .env from root
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');

// Connect Database
connectDB();

const app = express();

// Middleware
app.use(helmet());
const allowedOrigins = [process.env.CLIENT_URL || 'http://localhost:5173'];
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    // and any localhost origin or the explicitly configured CLIENT_URL
    if (!origin || allowedOrigins.includes(origin) || /^http:\/\/localhost:\d+$/.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());

// Define Routes
// Define Routes
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/teams', require('./routes/teams.routes'));
app.use('/api/fixtures', require('./routes/fixtures.routes'));
app.use('/api/series', require('./routes/series.routes'));
app.use('/api/events', require('./routes/events.routes'));
app.use('/api/user', require('./routes/user.routes'));
app.use('/api/notifications', require('./routes/notifications.routes'));
app.use('/api/live', require('./routes/live.routes'));
app.use('/api/admin', require('./routes/admin.routes'));

const { initCronJobs } = require('./scheduler/cronJobs');
const liveEngine = require('./live/liveEngine');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
  initCronJobs();
  liveEngine.start();
});
