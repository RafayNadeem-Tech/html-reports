const { kv } = require('@vercel/kv');

export default async function handler(req, res) {

  if (req.method === 'GET') {
    const { id } = req.query;
    if (!id) return res.status(400).send('No ID');

    const html = await kv.get(id);

    if (!html) return res.status(404).send(`
      <html><body style="font-family:sans-serif;text-align:center;padding:60px">
      <h2>Report not found</h2>
      <p>Link may have expired.</p>
      </body></html>
    `);

    res.setHeader('Content-Type', 'text/html');
    return res.status(200).send(html);
  }
}
