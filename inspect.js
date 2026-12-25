const fs = require('fs');
const env = fs.readFileSync('.env.local', 'utf8');
const anon = (env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.+)/)[1] || '').trim().replace(/"/g, '');
const URL = 'https://iiemzocumkgrlycensgy.supabase.co/rest/v1';

(async () => {
  const r = await fetch(URL + '/products?select=*&limit=1', { headers: { apikey: anon, Authorization: 'Bearer ' + anon } });
  const d = await r.json();
  if (d && d.error) { console.log('ERR', d.message); return; }
  console.log('COLS:', d[0] ? Object.keys(d[0]).join(', ') : 'no rows (table may be empty but columns exist)');
  console.log('COUNT check:', JSON.stringify(d).slice(0, 300));
  // try selecting specific inventory columns to see if they exist
  for (const cols of ['stock,sku,active,images,name,category,inr_price,low_stock_threshold']) {
    const rr = await fetch(URL + '/products?select=' + cols + '&limit=1', { headers: { apikey: anon, Authorization: 'Bearer ' + anon } });
    const j = await rr.json();
    console.log('select [' + cols + '] ->', rr.status, Array.isArray(j) ? 'ok rows=' + j.length : JSON.stringify(j).slice(0, 200));
  }
})();