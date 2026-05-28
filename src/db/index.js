const { Sequelize } = require('sequelize');
const { getSequelizeConfig } = require('./config');
const defineModels = require('./models');

const { url, options } = getSequelizeConfig();
const sequelize = url ? new Sequelize(url, options) : new Sequelize(options);

const models = defineModels(sequelize);

module.exports = {
  sequelize,
  Sequelize,
  models
};
