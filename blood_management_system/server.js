require('dotenv').config();
const express  = require('express');
const mongoose = require('mongoose');
const path     = require('path');
const app      = express();
const PORT     = process.env.PORT     || 3030;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/blood_management_system';

mongoose.connect(MONGO_URI)
.then(() => console.log('MongoDB connected'))
.catch(err => { console.error('MongoDB error:', err.message); process.exit(1); });

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/donors', require('./routes/donors'));

if (require.main === module) {
  app.listen(PORT, () => console.log('Server running at http://localhost:' + PORT));
}
module.exports = app;