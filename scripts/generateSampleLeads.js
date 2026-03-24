// scripts/generateSampleLeads.js
// Usage: node scripts/generateSampleLeads.js

const axios = require('axios');

const leads = [
  { name: 'Alice Example', phone: '1234567890', status: 'New', interestLevel: 8 },
  { name: 'Bob Demo', phone: '2345678901', status: 'New', interestLevel: 5 },
  { name: 'Charlie Test', phone: '3456789012', status: 'New', interestLevel: 9 },
  { name: 'Diana Sample', phone: '4567890123', status: 'New', interestLevel: 6 },
  { name: 'Eve QA', phone: '5678901234', status: 'New', interestLevel: 7 }
];

async function createLead(lead) {
  try {
    const res = await axios.post('http://localhost:4000/api/v1/leads', lead);
    console.log(`Created lead: ${lead.name} (ID: ${res.data.lead.id})`);
  } catch (err) {
    console.error(`Failed to create lead: ${lead.name}`, err.response?.data || err.message);
  }
}

(async () => {
  for (const lead of leads) {
    await createLead(lead);
  }
  console.log('Sample leads creation complete. Refresh your dashboard!');
})();
