require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Dermatology',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Kulkarni',
    specialization: 'Orthopedics',
    consultationFee: 750,
    isAvailable: true,
  },
  {
    name: 'Dr. Sneha Patel',
    specialization: 'General Medicine',
    consultationFee: 500,
    isAvailable: false, // Required: at least one doctor must have isAvailable: false
  },
];

const SEED_USERS = [
  {
    name: 'Dr. Aarav Mehta',
    email: 'doctor@medislot.com',
    password: 'password123',
    phone: '9876543210',
    role: 'doctor',
  },
  {
    name: 'Riya Sharma',
    email: 'patient@medislot.com',
    password: 'password123',
    phone: '9123456780',
    role: 'patient',
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    // Seed doctors if collection is empty
    const existingDoctorsCount = await Doctor.countDocuments();
    if (existingDoctorsCount === 0) {
      const insertedDoctors = await Doctor.insertMany(SEED_DOCTORS);
      console.log(`Seeded ${insertedDoctors.length} doctors (including unavailable doctor).`);
    } else {
      console.log(`Doctors collection already has ${existingDoctorsCount} records. Skipping doctor seed.`);
    }

    // Seed demo doctor and patient accounts if they don't exist yet
    for (const userData of SEED_USERS) {
      const exists = await User.findOne({ email: userData.email });
      if (!exists) {
        await User.create(userData);
        console.log(`Seeded ${userData.role} user: ${userData.email}`);
      } else {
        console.log(`User ${userData.email} already exists. Skipping.`);
      }
    }

    console.log('Database seeding completed successfully.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedDatabase();
