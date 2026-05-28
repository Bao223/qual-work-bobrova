const path = require('path');

function getSequelizeConfig() {
  const logging = process.env.DB_LOGGING === 'true' ? console.log : false;

  if (process.env.DATABASE_URL) {
    return {
      url: process.env.DATABASE_URL,
      options: {
        logging,
        dialectOptions: {
          ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined
        }
      }
    };
  }

  const dialect = process.env.DB_DIALECT || 'sqlite';
  const storage = process.env.DB_STORAGE || path.join(__dirname, '../../data/database.sqlite');

  return {
    url: undefined,
    options: {
      dialect,
      storage: dialect === 'sqlite' ? storage : undefined,
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      logging
    }
  };
}

module.exports = { getSequelizeConfig };
