require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const Donor = require('../models/Donor');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/blood_management_system');
    console.log('MongoDB connected for seeding');

    await Donor.deleteMany({});
    console.log('Cleared existing records');

    const samples = [
      { name: 'John Doe', bloodGroup: 'O+', contact: '1234567890', address: 'New York, NY', gender: 'Male', lastDonationDate: new Date('2023-01-15') },
      { name: 'Jane Smith', bloodGroup: 'A-', contact: '2345678901', address: 'Los Angeles, CA', gender: 'Female', lastDonationDate: new Date('2023-05-20') },
      { name: 'Mike Ross', bloodGroup: 'B+', contact: '3456789012', address: 'Chicago, IL', gender: 'Male', lastDonationDate: new Date('2023-08-10') },
      { name: 'Sarah Connor', bloodGroup: 'AB+', contact: '4567890123', address: 'Austin, TX', gender: 'Female', lastDonationDate: new Date('2023-11-02') },
      { name: 'Chris Evans', bloodGroup: 'O-', contact: '5678901234', address: 'Boston, MA', gender: 'Male', lastDonationDate: new Date('2024-01-10') },
    ];

    for (const item of samples) {
      const doc = new Donor(item);
      await doc.save();
      console.log('Inserted:', JSON.stringify(doc));
    }

    console.log('Seeding complete. 5 records inserted.');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
}
seed();