const mongoose = require('mongoose');
const config = require('./env');

async function connectDb() {
  mongoose.connection.on('connected', () => {
    console.log(`[db] connected to ${mongoose.connection.name}`);
  });
  mongoose.connection.on('error', (err) => {
    console.error('[db] connection error:', err.message);
  });

  await mongoose.connect(config.mongoUri);
}

module.exports = connectDb;
