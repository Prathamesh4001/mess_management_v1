require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const { sequelize } = require('./models/'); // sequelize-cli generated index
const authRoutes = require('./routes/auth.routes'); // create routes per earlier snippets

const app = express();
app.use(bodyParser.json());
app.use(cors({ origin: '*' }));

// Health
app.get('/', (req, res) => res.json({ ok: true }));

// Auth routes
app.use('/auth', authRoutes);

// Start server after DB connection
const PORT = process.env.PORT || 3000;
(async () => {
  try {
    await sequelize.authenticate();
    console.log('DB connected');
    // in dev you might want: await sequelize.sync(); // careful in prod
    app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
  } catch (err) {
    console.error('Failed to start:', err);
    process.exit(1);
  }
})();
