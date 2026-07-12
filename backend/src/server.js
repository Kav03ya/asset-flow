const express = require('express');
const cors = require('cors');
const routes = require('./routes');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Setup Middleware
app.use(cors());
app.use(express.json());

// Mount router under base path /api
app.use('/api', routes);

// Launch server listener
app.listen(PORT, () => {
  console.log(`[Server] AssetFlow Service listening on port ${PORT}`);
});
