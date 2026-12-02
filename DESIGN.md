# Design System: EAN Images

Tokens em `src/app/globals.css`, expostos ao Tailwind em `tailwind.config.ts`.

## 1. Mundo
- **Material:** etiqueta de gôndola e cupom de caixa (papel, código de barras, picote).
- **Luz:** borda de 1px. Sem sombra, vidro, brilho ou gradiente decorativo.
- **Ação:** um azul (`--acao`), da marca. Estados (ok, alerta, erro) só para estado.
- **Voz:** Archivo em tudo; IBM Plex Mono só para códigos e números de passo.
- Dois temas; o padrão é o escuro (decisão do dono), sem seguir o tema do sistema. O botão do cabeçalho
  (`ThemeToggle`) troca e salva `tema=claro` no localStorage; o script no `<head>` aplica antes da pintura.
  Nunca use `dark:` nem hex solto.

## 2. Simplicidade que não se perde
- A home abre com o campo de EAN pronto. O botão aparece na primeira dobra a 360x640.
- Sequência fixa: EANs, e-mail, resultado, checkout, PIX. Sem conta e sem passo extra.
- Um botão de ação por tela.

## 3. Regras
- Moldura: rótulo curto em maiúsculas (`.rotulo`), título com ponto final, uma linha de apoio.
- Escala: 13, 15, 16, 20, 25, 31, 39, 49, 61px. Leitura a partir de 15px.
- Espaço: múltiplos de 8. Raio: 8px controle, 12px card. Nunca card dentro de card.
- Toque a partir de 44px; ação 48px. Contraste AA nos dois temas.
- Ícones só Lucide; emoji nunca. Foto de produto sempre sobre branco.
- Exceções: rótulo de campo não precisa de 44px (o campo tem). `src/lib/og-image.tsx`
  usa hex porque a geração de imagem não lê variáveis CSS.

## 4. Estrutura dominante
| Tela | Estrutura | Por quê |
|---|---|---|
| Home | etiqueta com o campo | a pessoa veio consultar códigos |
| Preços | etiqueta de preço + lista de gôndola | a resposta é um número |
| Resultado | estante de fotos 8/4 + cupom fixo | ver o que existe e quanto custa |
| Checkout | cupom | confirmar valor e e-mail |
| PIX | QR Code | só falta pagar |

## 5. Verificação
Rodar a varredura e a medição da skill cara-propria em 360, 390 e 1440px, nos dois temas,
com a API simulada (nunca gerar lead ou pedido de teste em produção).
