// POST /api/card-create { email, product } → cria um pagamento no Checkout Pro do Mercado Pago (cartão à vista).
// Os dados do cartão são digitados na página segura do Mercado Pago; este site não os recebe.
const { PRODUCTS, normEmail, okEmail, ref, mp, owns, fail, hit, clientIp } = require('./_lib');

const BASE = process.env.PUBLIC_URL || 'https://rudnik-game-lab.vercel.app';

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' });
  const email = normEmail(req.body && req.body.email);
  // Cartão vende só VIP (total ou de um jogo). Reforços continuam só no Pix.
  const product = String((req.body && req.body.product) || 'all');
  if (!okEmail(email)) return res.status(400).json({ error: 'Confira o e-mail digitado.' });
  if (!PRODUCTS[product] || PRODUCTS[product].kind !== 'vip') return res.status(400).json({ error: 'No cartão, só o VIP está disponível.' });
  if (!hit('card-create:' + email, 5, 10 * 60000) || !hit('card-ip:' + clientIp(req), 20, 10 * 60000)) {
    return res.status(429).json({ error: 'Muitas tentativas. Espere alguns minutos e tente de novo.' });
  }
  try {
    if (await owns(email, 'all') || (product !== 'all' && await owns(email, product))) return res.json({ status: 'owned', product });
    const pref = await mp('/checkout/preferences', {
      method: 'POST',
      body: {
        items: [{ title: PRODUCTS[product].name, quantity: 1, unit_price: PRODUCTS[product].price, currency_id: 'BRL' }],
        payer: { email },
        external_reference: ref(product, email),
        // O Mercado Pago volta para cá com payment_id; o hub confere o pagamento sozinho
        back_urls: { success: BASE + '/#vip', failure: BASE + '/#vip', pending: BASE + '/#vip' },
        auto_return: 'approved',
        // só cartão, à vista (sem Pix, boleto ou lotérica)
        payment_methods: {
          excluded_payment_types: [{ id: 'bank_transfer' }, { id: 'ticket' }, { id: 'atm' }],
          installments: 1
        },
        statement_descriptor: 'RUDNIK GAME LAB'
      }
    });
    res.json({ status: 'created', id: String(pref.id), url: pref.init_point });
  } catch (e) { fail(res, e); }
};
