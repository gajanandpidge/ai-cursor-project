require('dotenv').config({ path: '../.env' });
const request  = require('supertest');
const mongoose = require('mongoose');
const app      = require('../server');

let createdId = null;
let passed    = 0;
let failed    = 0;

function pass(name) { passed++; console.log('  PASS  ' + name); }
function fail(name, reason) { failed++; console.log('  FAIL  ' + name + ' — ' + reason); }

async function runTests() {
  console.log('\n============================');
  console.log('   RUNNING API TESTS');
  console.log('============================\n');

  try {
    const res = await request(app).get('/api/donors');
    res.status === 200 && Array.isArray(res.body)
      ? pass('GET all donors')
      : fail('GET all donors', 'status ' + res.status);
  } catch(e) { fail('GET all donors', e.message); }

  try {
    const res = await request(app)
      .post('/api/donors')
      .send({ 
        name: 'Test Donor', 
        bloodGroup: 'O+', 
        contact: '0000000000', 
        address: 'Test City', 
        gender: 'Male' 
      });
    if (res.status === 201 && res.body._id) {
      createdId = res.body._id;
      pass('POST create donor');
    } else fail('POST create donor', 'status ' + res.status);
  } catch(e) { fail('POST create donor', e.message); }

  try {
    const res = await request(app)
      .put('/api/donors/' + createdId)
      .send({ name: 'Updated Name' });
    res.status === 200 ? pass('PUT update donor') : fail('PUT update donor', 'status ' + res.status);
  } catch(e) { fail('PUT update donor', e.message); }

  try {
    const res = await request(app).delete('/api/donors/' + createdId);
    res.status === 200 ? pass('DELETE donor') : fail('DELETE donor', 'status ' + res.status);
  } catch(e) { fail('DELETE donor', e.message); }

  console.log('\n============================');
  console.log('  RESULTS: ' + passed + '/4 passed, ' + failed + '/4 failed');
  console.log('============================\n');

  await mongoose.disconnect();
  process.exit(failed > 0 ? 1 : 0);
}

runTests();