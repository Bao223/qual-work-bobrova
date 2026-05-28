const http = require('http');

const app = require('./app');
const { sequelize } = require('./db');

const PORT = process.env.PORT || 3002;

const server = http.createServer(app);

(async () => {
  let dbReady = false;

  try {
    await sequelize.authenticate();
    await sequelize.sync();
    dbReady = true;
    console.log('Database connection established.');
  } catch (error) {
    console.warn('Database init failed; starting server without DB.', error);
  } finally {
    server.listen(PORT, () => {
      const dbStatus = dbReady ? 'ready' : 'unavailable';
      console.log(`GB Diplome2Store API is running on port ${PORT} (db: ${dbStatus})`);
    });
  }
})();

module.exports = server;
