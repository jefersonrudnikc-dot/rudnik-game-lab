// POST /api/card-create { email, product } → cria um pagamento no Checkout Pro do Mercado Pago (cartão à vista).
// Os dados do cartão são digitados na página segura do Mercado Pago; este site não os recebe.
const { PRODUCTS, normEmail, okEmail, ref, mp, owns, fail, hit, clientIp } = require('./_lib');

const BASE = process.env.PUBLIC_URL || 'https://rudnik-game-lab.vercel.app';

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' });
  const email = normEmail(req.body && req.body.email);
  const product = String((req.body && req.body.product) || 'all');
  // Páginas de jogo que recebem o retorno de compra de itens (aceleradores)
  const BACK_OK = ['/ponte-zumbi/', '/serraria-express/', '/muralha-de-ouro/', '/atacarejo/'];
  if (!okEmail(email)) return res.status(400).json({ error: 'Confira o e-mail digitado.' });
  if (!PRODUCTS[product]) return res.status(400).json({ error: 'Produto inválido.' });
  const isItem = PRODUCTS[product].kind === 'item';
  const back = String((req.body && req.body.back) || '');
  // VIP volta sempre ao hub; item volta para a página do jogo que comprou
  const backUrl = isItem ? (BACK_OK.includes(back) ? BASE + back : null) : BASE + '/#vip';
  if (!backUrl) return res.status(400).json({ error: 'Retorno de pagamento inválido.' });
  if (!hit('card-create:' + email, 5, 10 * 60000) || !hit('card-ip:' + clientIp(req), 20, 10 * 60000)) {
    return res.status(429).json({ error: 'Muitas tentativas. Espere alguns minutos e tente de novo.' });
  }
  try {
    if (!isItem && (await owns(email, 'all') || (product !== 'all' && await owns(email, product)))) return res.json({ status: 'owned', product });
    const pref = await mp('/checkout/preferences', {
      method: 'POST',
      body: {
        items: [{ title: PRODUCTS[product].name, quantity: 1, unit_price: PRODUCTS[product].price, currency_id: 'BRL' }],
        payer: { email },
        external_reference: ref(product, email),
        // O Mercado Pago volta para cá com payment_id; o hub confere o pagamento sozinho
        back_urls: { success: backUrl, failure: backUrl, pending: backUrl },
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
