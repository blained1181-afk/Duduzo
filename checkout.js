// Runs on Vercel (not in the browser). It re-checks the order, works out the price from products.js,
// signs the payment with your PayFast passphrase, and hands the fields back to checkout.html.
const crypto = require('crypto');
const PRODUCTS = require('../products.js');
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const enc = v => encodeURIComponent(v).replace(/%20/g, '+').replace(/[!'()*~]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
const clean = (v, max) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);

module.exports = (req, res) => {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Method not allowed' }); }
  const b = req.body || {};
  const p = has(PRODUCTS, b.item) ? PRODUCTS[b.item] : null;
  const qty = parseInt(b.qty, 10);
  if (!p || !has(p.colours, b.colour) || p.sizes.indexOf(String(b.size)) < 0 || !(qty >= 1 && qty <= 10))
    return res.status(400).json({ error: 'Invalid order. Please start again.' });
  const first = clean(b.first, 100), last = clean(b.last, 100), email = clean(b.email, 100), address = clean(b.address, 200);
  if (!first || !last || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !address)
    return res.status(400).json({ error: 'Please fill in your name, email and delivery address.' });

  const sandbox = process.env.PAYFAST_SANDBOX === 'true';
  const id = process.env.PAYFAST_MERCHANT_ID || (sandbox ? '10000100' : '');
  const key = process.env.PAYFAST_MERCHANT_KEY || (sandbox ? '46f0cd694581a' : '');
  const pass = process.env.PAYFAST_PASSPHRASE || '';
  if (!id || !key || (!sandbox && !pass)) return res.status(500).json({ error: 'Payments are not set up yet.' });

  const base = process.env.SITE_URL || 'https://' + (req.headers['x-forwarded-host'] || req.headers.host);
  let cell = String(b.cell || '').replace(/\D/g, '');
  if (/^27\d{9}$/.test(cell)) cell = '0' + cell.slice(2);

  const fields = [
    ['merchant_id', id], ['merchant_key', key],
    ['return_url', base + '/success.html'], ['cancel_url', base + '/cancel.html'],
    ['name_first', first], ['name_last', last], ['email_address', email],
    ['cell_number', /^0\d{9}$/.test(cell) ? cell : ''],
    ['m_payment_id', 'DUD-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase()],
    ['amount', (p.price * qty).toFixed(2)],
    ['item_name', (p.name + ' - ' + b.colour + ' - UK ' + b.size + ' x' + qty).slice(0, 100)],
    ['item_description', ('Deliver to: ' + address).slice(0, 255)]
  ].filter(f => f[1] !== '');

  let str = fields.map(f => f[0] + '=' + enc(f[1])).join('&');
  if (pass) str += '&passphrase=' + enc(pass);
  fields.push(['signature', crypto.createHash('md5').update(str).digest('hex')]);

  res.status(200).json({
    action: sandbox ? 'https://sandbox.payfast.co.za/eng/process' : 'https://www.payfast.co.za/eng/process',
    fields
  });
};
