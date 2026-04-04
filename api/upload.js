const { kv } = require('@vercel/kv');

export default async function handler(req, res) {

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method === 'POST') {
    const { html, id, clay_api_key, table_id, row_id } = req.body;

    if (!html) return res.status(400).json({ error: 'No HTML' });

    const reportId = id || Date.now().toString();

    await kv.set(reportId, html, { ex: 2592000 });

    const url = `https://${req.headers.host}/api/report?id=${reportId}`;

    if (clay_api_key && table_id && row_id) {
      await fetch(`https://api.clay.com/v1/tables/${table_id}/rows/${row_id}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${clay_api_key}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ report_url: url })
      });
    }

    return res.status(200).json({ url });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
