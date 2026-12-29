// POST /api/vip-code { email } → manda um código de 6 dígitos para o e-mail de quem já comprou.
// Não guarda nada: devolve uma assinatura que só confere com o código certo (válida por 10 min).
const crypto = require('crypto');
const { normEmail, okEmail, ownedProducts, codeSig, hit, clientIp } = require('./_lib');
const { sendCode } = require('./_mail');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' });
  const email = normEmail(req.body && req.body.email);
  if (!okEmail(email)) return res.status(400).json({ error: 'Confira o e-mail digitado.' });
  // no máximo 3 envios por e-mail a cada 10 min, e 10 por IP
  if (!hit('code-mail:' + email, 3, 10 * 60000) || !hit('code-ip:' + clientIp(req), 10, 10 * 60000)) {
    return res.status(429).json({ error: 'Muitos pedidos de código. Espere alguns minutos e tente de novo.' });
  }
  try {
    const products = await ownedProducts(email);
    if (!products.length) return res.status(404).json({ error: 'Não achamos um VIP pago com esse e-mail.' });
    const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
    const exp = Date.now() + 10 * 60000;
    await sendCode(email, code);
    res.json({ sent: true, exp, sig: codeSig(email, code, exp) });
  } catch (e) {
    console.error('[vip-code]', e.message);
    res.status(e.http || 500).json({ error: 'Não conseguimos enviar o código agora. Tente de novo em instantes.' });
  }
};
