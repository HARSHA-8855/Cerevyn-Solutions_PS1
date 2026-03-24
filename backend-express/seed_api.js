const http = require('http');

const API_BASE = 'http://localhost:4000/api/v1';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Request failed: ${res.status} - ${text}`);
  }
  return res.json();
}

const customLeads = [
  { name: 'Roshitha', phone: '+10000000001', email: 'roshithakommana18@gmail.com', status: 'New', interestLevel: 9 },
  { name: 'Harsha', phone: '+10000000002', email: 'harshavardhan.vandranki@gmail.com', status: 'New', interestLevel: 10 },
  { name: 'Gojo Satoru', phone: '+10000000003', email: 'gojosatoru.unlimitedvoid07@gmail.com', status: 'New', interestLevel: 9 },
  { name: 'Michael Scott', phone: '+12025550101', email: 'michael@dundermifflin.com', status: 'New', interestLevel: 9 },
];

async function run() {
  console.log('Logging in as admin...');
  const { accessToken } = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@example.com', password: 'ChangeMe123!' })
  });
  
  for (const lead of customLeads) {
    try {
      await request('/leads', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}` },
        body: JSON.stringify(lead)
      });
      console.log(`Created lead and triggered workflow for: ${lead.name}`);
    } catch (e) {
      console.error(`Failed to create ${lead.name}: ${e.message}`);
    }
    await new Promise(r => setTimeout(r, 300));
  }
}

run().catch(console.error);
