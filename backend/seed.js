require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

async function seed() {
  await connectDB();

  const existingHubs = await Hub.countDocuments();
  if (existingHubs === 0) {
    await Hub.insertMany([
      { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
      { name: 'Surat Diamond Hub', city: 'Surat', pincode: '395001', isOperational: true },
      { name: 'Vadodara Express Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
      { name: 'Rajkot West Hub', city: 'Rajkot', pincode: '360001', isOperational: false },
    ]);
    console.log('Seeded 4 hubs (3 operational, 1 non-operational)');
  } else {
    console.log(`Hub collection already has ${existingHubs} document(s)`);
  }

  const agentEmail = 'agent@swiftparcel.com';
  if (!(await Customer.findOne({ email: agentEmail }))) {
    const hashedPassword = await bcrypt.hash('Agent@123', 10);
    await Customer.create({
      name: 'Delivery Agent',
      email: agentEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'agent',
    });
    console.log('Seeded agent account: agent@swiftparcel.com / Agent@123');
  }

  const customerEmail = 'prisha@swiftparcel.com';
  if (!(await Customer.findOne({ email: customerEmail }))) {
    const hashedPassword = await bcrypt.hash('Customer@123', 10);
    await Customer.create({
      name: 'Prisha Kalola',
      email: customerEmail,
      password: hashedPassword,
      phone: '9876501234',
      role: 'customer',
    });
    console.log('Seeded customer account: prisha@swiftparcel.com / Customer@123');
  }

  await mongoose.disconnect();
  console.log('Database seeding complete.');
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
