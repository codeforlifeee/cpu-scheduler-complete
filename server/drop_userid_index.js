// Load environment explicitly from this file's directory
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
console.log('MONGODB_URI from env:', process.env.MONGODB_URI ? '[REDACTED]' : 'undefined');
const mongoose = require('mongoose');

async function run() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    const db = mongoose.connection.db;
    const collectionName = 'users';

    const indexes = await db.collection(collectionName).indexes();
    console.log('Existing indexes on', collectionName, ':', indexes.map(i => i.name));

    const idx = indexes.find(i => i.name === 'userId_1');
    if (!idx) {
      console.log('Index "userId_1" not found. Nothing to drop.');
    } else {
      await db.collection(collectionName).dropIndex('userId_1');
      console.log('Dropped index "userId_1" successfully.');
    }
  } catch (err) {
    console.error('Error while dropping index:', err);
  } finally {
    await mongoose.disconnect();
  }
}

run();
