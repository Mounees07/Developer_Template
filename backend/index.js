const express = require('express');
const cors = require('cors');
const path = require('path');
const sampleRoutes = require('./sampleRoutes');
const { pool } = require('./config/db');

require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend requests
app.use(cors());

// Parse JSON bodies
app.use(express.json());

// Routes
app.use('/api/sample', sampleRoutes);

// Endpoint to fetch departments
app.get('/api/departments', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM master_departments');
    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    next(error);
  }
});

// Basic check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

const { errorHandler } = require('./middlewares/errorMiddleware');
const logger = require('./utils/logger');

// Centralized error handling middleware
app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`Backend server is running on http://localhost:${PORT}`);
});
