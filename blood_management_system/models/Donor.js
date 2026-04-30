const mongoose = require('mongoose');

const DonorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  bloodGroup: { type: String, required: true },
  contact: { type: String, required: true },
  address: { type: String, required: true },
  lastDonationDate: { type: Date },
  gender: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Donor', DonorSchema);