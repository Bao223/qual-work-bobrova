const { Sequelize } = require("sequelize");

function createSequelize() {
    const url = process.env.DATABASE_URL || "sqlite:./data/app.sqlite";
    return new Sequelize(url, {
        logging: false
    });
}

module.exports = { createSequelize };