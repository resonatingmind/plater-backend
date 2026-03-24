const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json()); // Allows the server to accept JSON data

// Basic Route
app.get('/', (req, res) => {
  res.send('Express server is running!');
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is moving on http://localhost:${PORT}`);
});