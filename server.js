require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const guestRoutes = require('./routes/guestRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'OK', message: 'AI Confluence Guest API is running' });
});

// Routes — /api/guests/:shortcode, /api/guests/update/:shortcode, etc.
app.use('/api/guests', guestRoutes);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
