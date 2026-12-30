# Correções de segurança do VIP

- api/_lib.js: VIP_SECRET obrigatório (32+ caracteres), falha fechada; e-mail sem < > " ' ; codeSig centralizada; limitador hit().
- api/vip-code.js: 3 envios por e-mail e 10 por IP a cada 10 min (429).
- api/vip-restore.js: 15 tentativas por e-mail a cada 10 min (429).
- api/pix-status.js: não devolve mais o token assinado.
- index.html: setNote escapa a mensagem (função esc).
- .env.example: VIP_SECRET com aviso de tamanho mínimo.

Pendente (decisão de arquitetura): VIP e itens pagos ainda são controlados pelo localStorage nos jogos.
Limitador é por instância da função; para garantia, usar Upstash/Vercel KV.

## Cartão (Checkout Pro)
- api/card-create.js (novo): cria preferência no Mercado Pago só com cartão, à vista, somente VIP total. Usa PUBLIC_URL.
- index.html: botão "Pagar com cartão" no passo de e-mail; ao voltar do Mercado Pago, confere o pagamento pelo payment_id (usa pix-status).
- Título e rodapé do hub atualizados para "RUDNIK | Game Lab" e "©2026 RUDNIK | Game Lab".

## Serraria Express e capa nova
- Novo jogo serraria-express/ (primeiro da vitrine, com badge LANÇAMENTO).
- Produtos no servidor: serraria-express (VIP, R$ 4,90) e se-turbo3, se-frete3, se-grana3, se-combo (itens).
- Capa nova da Ponte Zumbi em capas/ponte-zumbi.webp.

## Cartão em todos os jogos
- api/card-create.js: aceita cartão para qualquer VIP (total ou de jogo). Reforços continuam só no Pix.
- Ponte Zumbi e Serraria Express: botão "Pagar com cartão" no passo de e-mail da compra do VIP (vsCardGo).
- vip.js (usado por Muralha de Ouro e Atacarejo Bom Preço): botão "Pagar com cartão" no passo de e-mail da compra do VIP.
- Ao voltar do Mercado Pago, o hub confere o pagamento, libera o VIP (total ou do jogo) e devolve o cliente para o jogo de origem (rgl_return).

## Fog Lab (app separado)
- fog-lab/index.html: app em /fog-lab/, título "Fog Lab - RUDNIK | Game Lab".
- Produto no servidor: fog-lab (VIP, R$ 9,90, compra única).
- Hub: faixa larga do Fog Lab (capas/fog-lab-wide.webp e fog-lab-wide-mobile.webp) inserida após o 2º jogo.

## Fog Lab: cartão
- fog-lab/index.html: botão "Pagar com cartão · R$ 9,90" no passo de e-mail do PRO (vsCardGo), usando /api/card-create.
- Hub: ao confirmar o pagamento do fog-lab, ativa o foglab_pro e volta para /fog-lab/.

## Layout e navegação
- Hub: grade de 4 colunas no desktop (≥900px) e 2 no restante. A faixa do Fog Lab entra depois da 1ª linha: após o 4º jogo no desktop e após o 2º no mobile.
- Logos dos jogos (Ponte, Muralha, Atacarejo, Serraria) e do Fog Lab levam ao hub.

## Hub: fundo, VIP e selos
- Fundo aleatório (um de 4 a cada carregamento): pontos em deslocamento, ícones flutuantes, brilhos de cor ou pontos que seguem o mouse. Só no hub.
- Botão flutuante "ATIVE SEU VIP JÁ!" piscando, some quando o VIP já está ativo.
- Faixa do VIP sem o preço no título.
- Selo LANÇAMENTO 50% maior; selo vermelho na faixa do Fog Lab.

## Correção: hub em branco
- O fundo aleatório agora roda só depois da renderização do hub e dentro de try/catch. Um erro no fundo não impede mais a página de aparecer.

## Correção: erro "Cannot set properties of null (vipFloat)"
- O botão flutuante estava depois do script; agora fica logo no início do body, antes do script.

## Selo LANÇAMENTO no mobile
- Em telas até 600px, o selo fica 5% menor (1.08rem).
- Selo LANÇAMENTO no mobile reduzido mais 5% (1.03rem).

## Selo LANÇAMENTO: mobile
- Selo em uma linha só (nowrap) em todos os cards.
- No mobile (até 600px): fonte 0.9rem, padding menor e emoji 🚀 em tamanho reduzido.

## Botão de pausa
- Ponte Zumbi: "II" trocado por ❚❚, igual à Muralha de Ouro. A Serraria já usa ícone SVG; Atacarejo e Fog Lab não têm botão de pausa.

## Serraria: desktop, cenários e clima
- Desktop (≥900px): área do jogo com largura de até 1180px, para ocupar mais a tela.
- Cenários que trocam a cada 5 níveis: campo (1-5), deserto (6-10), neve (11-15), noite (16-20). O chão é redesenhado ao mudar de bloco.
- Clima sorteado a cada partida: limpo, chuva, névoa ou calor forte (apenas visual).

## Segurança e LGPD
- vercel.json: Content-Security-Policy, X-Frame-Options (DENY), X-Content-Type-Options (nosniff), Referrer-Policy, Permissions-Policy e HSTS.
- Google Consent Mode v2: analytics e anúncios começam negados; o cookies.js libera após "Aceitar".
- cookies.js: aviso com "Aceitar" e "Só essenciais" nas páginas que usam o Google.
- privacidade.html: política de privacidade, com links no rodapé do hub e do Fog Lab.
- Pendente: nenhum campo obrigatório. Ao ter CNPJ, atualizar o responsável na política.
- privacidade.html: responsável preenchido como Jeferson Rudnik (pessoa física) e contato rudniklabs@gmail.com. Sem CNPJ por enquanto.
- Imagens de compartilhamento (og:image) adicionadas em Ponte Zumbi, Serraria Express e Fog Lab, que não tinham as meta tags.
- Botão "Pagar com cartão" na Ponte Zumbi e na Serraria: fundo branco e texto escuro, para aparecer sobre a tela de VIP.

## Aceleradores com cartão (Ponte Zumbi e Serraria Express)
- api/card-create.js: aceita itens (aceleradores e pacotes). Itens voltam para a página do jogo; VIP continua voltando ao hub.
- Ponte e Serraria: botão "Pagar com cartão" na compra de aceleradores. Ao voltar do Mercado Pago, o jogo confere o pagamento e libera o item uma vez só.

## Cartão em Muralha de Ouro e Atacarejo
- vip.js: botão "Pagar com cartão" também nas compras de itens (pacotes de moedas e de caixa).
- vip.js: ao voltar do Mercado Pago com payment_id, entrega o item uma vez só.
- api/card-create.js: aceita o retorno para /atacarejo/ e /muralha-de-ouro/.

## Serraria: névoa e calor
- Névoa: bancos de névoa com bordas suaves que se movem devagar, no lugar do véu branco liso.
- Calor: brilho do sol no alto, ondas de ar quente subindo e leve calor no chão, no lugar do filtro laranja liso.
- Neve: flocos brancos, redondos e lentos, que balançam de lado. Diferente da chuva (rápida e em diagonal). Entra no sorteio do clima.

## Textos de pagamento
- Textos que diziam "apenas Pix" passam a dizer "Pix ou cartão" (VIP, PRO, itens e lojas) em Ponte, Serraria, Muralha, Atacarejo, Fog Lab e vip.js.

## Atacarejo: three.js bloqueado pela CSP
- O Atacarejo carrega o three.js do cdnjs, e a Content-Security-Policy não permitia esse domínio. Liberado cdnjs.cloudflare.com em script-src (vercel.json).
