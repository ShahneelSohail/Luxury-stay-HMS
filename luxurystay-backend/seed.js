require('dotenv').config();
const mongoose = require('mongoose');
const { seedBase } = require('./utils/seedData');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  await seedBase();

  console.log('\nSeed complete.');
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
