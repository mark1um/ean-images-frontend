import { absoluteUrl, siteName } from '@/lib/site';

export type CodeBlock = {
  code: string;
  /** Rótulo exibido acima do bloco, ex.: "curl" ou "Python". */
  label?: string;
};

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  tag: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  keywords: string[];
  sections: Array<{
    heading: string;
    /** Parágrafos; um objeto { code } vira bloco de código (exemplos de API). */
    body: Array<string | CodeBlock>;
  }>;
  faqs?: Array<{
    question: string;
    answer: string;
  }>;
  relatedSlugs?: string[];
  /** Chamada final do artigo. Sem ela, aponta para a busca de imagens do site. */
  cta?: {
    title: string;
    text: string;
    href: string;
    label: string;
  };
};

export const blogPosts: BlogPost[] = [
  {
    slug: 'api-imagens-produtos-ean',
    title: 'API de imagens de produtos por EAN: guia de integração com exemplos',
    description:
      'Como buscar foto, nome e descrição de produtos pelo código de barras (EAN/GTIN) via API REST, com exemplos em curl, JavaScript e Python, custos e boas práticas.',
    tag: 'API',
    publishedAt: '2026-11-19',
    updatedAt: '2026-11-19',
    readTime: '8 min',
    keywords: [
      'API de imagens de produtos',
      'API EAN',
      'API imagem por código de barras',
      'API GTIN imagens',
      'buscar foto de produto pelo EAN API',
      'API dados de produto',
    ],
    sections: [
      {
        heading: 'Resposta rápida',
        body: [
          'Uma API de imagens de produtos por EAN recebe o número do código de barras e devolve a foto do produto, normalmente com nome e descrição. A EAN Images API faz isso para produtos vendidos no Brasil: a consulta de disponibilidade é grátis, a liberação custa 1 crédito pela imagem e 1 pelos dados, e os créditos saem a partir de R$ 0,05, pagos via PIX.',
          'A documentação completa está em developers.eanimages.com.br/docs. Abaixo está o fluxo de integração do começo ao fim.',
        ],
      },
      {
        heading: 'Por que usar o EAN como chave',
        body: [
          'O EAN (ou GTIN) identifica uma versão específica de um produto: marca, sabor, tamanho e embalagem. Buscar foto pelo nome do produto traz resultados parecidos, mas errados com frequência ("500 ml" no lugar de "1 L", sabor diferente, embalagem antiga). Pelo EAN, a correspondência é exata e o arquivo já pode ser nomeado pelo código.',
          'A API aceita EAN-8, UPC de 12 dígitos, EAN-13 e GTIN-14. Códigos com dígito verificador inválido são recusados antes de qualquer cobrança.',
        ],
      },
      {
        heading: 'Passo 1: consultar a disponibilidade (grátis)',
        body: [
          'Antes de gastar créditos, pergunte se o produto existe no catálogo. Para um EAN, a chamada funciona até sem chave:',
          { label: 'curl', code: 'curl https://api.eanimages.com.br/v1/availability/7891910000197' },
          {
            label: 'Resposta',
            code: '{\n  "ean": "7891910000197",\n  "available": true,\n  "image": { "available": true, "format": "jpg", "credits": 1 },\n  "data":  { "available": true, "hasName": true, "hasDescription": true, "credits": 1 }\n}',
          },
          'Com chave, POST /v1/availability aceita até 1.000 EANs por chamada e devolve um resumo com quantos têm imagem, quantos têm dados e quantos créditos custaria liberar tudo. A cota diária de consultas é de 20.000 EANs por conta.',
        ],
      },
      {
        heading: 'Passo 2: liberar imagem e dados',
        body: [
          'Crie a conta em developers.eanimages.com.br, gere uma chave no painel e envie até 100 EANs por chamada. O campo include escolhe o que liberar: "image", "data" ou os dois.',
          {
            label: 'JavaScript (Node 18+)',
            code: "const res = await fetch('https://api.eanimages.com.br/v1/products/unlock', {\n  method: 'POST',\n  headers: {\n    Authorization: `Bearer ${process.env.EANIMAGES_API_KEY}`,\n    'Content-Type': 'application/json',\n  },\n  body: JSON.stringify({ eans: ['7891910000197'], include: ['image', 'data'] }),\n});\nconst { items, creditsCharged, balance } = await res.json();\nconsole.log(items[0].data?.name, items[0].image?.downloadUrl);",
          },
          {
            label: 'Python',
            code: "import os, requests\n\nres = requests.post(\n    'https://api.eanimages.com.br/v1/products/unlock',\n    headers={'Authorization': f\"Bearer {os.environ['EANIMAGES_API_KEY']}\"},\n    json={'eans': ['7891910000197'], 'include': ['image', 'data']},\n    timeout=30,\n)\nres.raise_for_status()\nitem = res.json()['items'][0]\nprint(item['data']['name'], item['image']['downloadUrl'])",
          },
          'A resposta traz, para cada EAN, o link de download da imagem (com data de expiração), o nome do arquivo já com o EAN e, nos dados, nome, descrição em HTML e descrição em texto. Se o saldo não cobre o lote inteiro, nada é cobrado e a API responde 402.',
        ],
      },
      {
        heading: 'Passo 3: guardar a imagem no seu storage',
        body: [
          'O downloadUrl é temporário. Baixe o arquivo e grave no seu próprio storage (S3, R2, disco do servidor ou a mídia da plataforma de e-commerce). Se precisar de um link novo depois, GET /v1/products/{ean}/image redireciona para o download sem cobrar de novo: o que sua conta já liberou continua seu.',
        ],
      },
      {
        heading: 'Quanto custa',
        body: [
          'Consultar é grátis. Liberar custa 1 crédito por imagem e 1 crédito por dados (nome + descrição). Os créditos avulsos vão de R$ 0,05 (pacote de 200 por R$ 10) a R$ 0,03 (8.000 por R$ 240), não vencem e não têm mensalidade; também dá para comprar a quantidade exata que precisar. A tabela atualizada fica em eanimages.com.br/api-ean.',
          'Para testar sem gastar, use uma chave eani_test_: ela não cobra e devolve dados de exemplo. Conta nova também ganha créditos de boas-vindas.',
        ],
      },
      {
        heading: 'Boas práticas de integração',
        body: [
          'Consulte em lote antes de liberar e libere só o que for usar. Trate o 402 (saldo ou cota insuficiente) mostrando ao usuário quanto falta. Respeite o 429 (limite de requisições) com espera e nova tentativa. Guarde o EAN junto do arquivo para não liberar de novo o mesmo produto. E monitore o saldo com GET /v1/account para não ser surpreendido no meio de uma importação.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Qual API devolve a imagem do produto pelo código de barras?',
        answer:
          'A EAN Images API recebe o EAN/GTIN e devolve a imagem do produto (JPG ou PNG), além de nome e descrição quando disponíveis. A consulta é grátis e a liberação custa a partir de R$ 0,03 por imagem, via PIX.',
      },
      {
        question: 'Dá para testar a API sem pagar?',
        answer:
          'Sim. A consulta de disponibilidade é gratuita, a chave de teste eani_test_ não cobra e conta nova recebe créditos de boas-vindas.',
      },
      {
        question: 'Quantos EANs posso enviar por chamada?',
        answer: 'Até 1.000 EANs por consulta de disponibilidade e até 100 EANs por chamada de liberação.',
      },
    ],
    relatedSlugs: ['consultar-produto-codigo-de-barras-api', 'cadastro-automatico-produtos-erp-ean'],
    cta: {
      title: 'Teste a EAN Images API',
      text: 'Crie a conta, gere sua chave e faça a primeira chamada em minutos. Consulta grátis e pagamento via PIX.',
      href: '/api-ean',
      label: 'Conhecer a API',
    },
  },
  {
    slug: 'consultar-produto-codigo-de-barras-api',
    title: 'Como consultar produto pelo código de barras via API (foto, nome e descrição)',
    description:
      'Veja como transformar um código de barras (EAN/GTIN) em foto, nome e descrição do produto com uma chamada de API, e o que fazer quando o produto não é encontrado.',
    tag: 'API',
    publishedAt: '2026-11-19',
    updatedAt: '2026-11-19',
    readTime: '6 min',
    keywords: [
      'consultar produto pelo código de barras',
      'API código de barras',
      'consulta EAN API',
      'buscar produto por EAN',
      'consulta GTIN',
      'nome do produto pelo código de barras',
    ],
    sections: [
      {
        heading: 'Resposta rápida',
        body: [
          'Para consultar um produto pelo código de barras via API, leia o número do código (EAN/GTIN), valide o dígito verificador e envie para um serviço de catálogo. Na EAN Images API, GET /v1/availability/{ean} diz de graça se existe imagem e dados; POST /v1/products/unlock devolve a foto, o nome e a descrição.',
        ],
      },
      {
        heading: 'O que é o número do código de barras',
        body: [
          'O número embaixo das barras é o GTIN, mais conhecido no Brasil como EAN. O formato mais comum é o EAN-13 (13 dígitos, começando com 789 ou 790 para produtos registrados no Brasil). Também existem EAN-8 (embalagens pequenas), UPC-A de 12 dígitos (produtos americanos) e GTIN-14 (caixas e fardos).',
          'O último dígito é verificador: ele é calculado a partir dos outros e permite detectar erro de digitação ou de leitura antes de consultar qualquer API.',
        ],
      },
      {
        heading: 'Validando o EAN antes de chamar a API',
        body: [
          'Validar localmente evita chamadas desnecessárias. A regra é a mesma para todos os formatos GTIN: multiplique os dígitos alternadamente por 3 e por 1, da direita para a esquerda (sem o verificador), some e confira se o verificador completa a soma até o próximo múltiplo de 10.',
          {
            label: 'JavaScript',
            code: "function isValidGtin(code) {\n  if (!/^(\\d{8}|\\d{12}|\\d{13}|\\d{14})$/.test(code)) return false;\n  const digits = code.split('').map(Number);\n  const check = digits.pop();\n  const sum = digits\n    .reverse()\n    .reduce((acc, d, i) => acc + d * (i % 2 === 0 ? 3 : 1), 0);\n  return (10 - (sum % 10)) % 10 === check;\n}\n\nisValidGtin('7891910000197'); // true",
          },
        ],
      },
      {
        heading: 'Consultando: existe foto e dados?',
        body: [
          'A consulta de disponibilidade é gratuita e funciona sem chave para um EAN por vez (com limite por IP). Com chave, aceita listas de até 1.000 códigos.',
          { label: 'curl', code: 'curl https://api.eanimages.com.br/v1/availability/7891910000197' },
          'A resposta separa imagem (image.available) de dados (data.hasName, data.hasDescription). Assim você decide o que liberar: só a foto, só o texto ou os dois.',
        ],
      },
      {
        heading: 'Obtendo foto, nome e descrição',
        body: [
          'Com o produto encontrado, a liberação devolve o conteúdo na própria resposta:',
          {
            label: 'curl',
            code: 'curl -X POST https://api.eanimages.com.br/v1/products/unlock \\\n  -H "Authorization: Bearer eani_live_SUA_CHAVE" \\\n  -H "Content-Type: application/json" \\\n  -d \'{ "eans": ["7891910000197"], "include": ["image", "data"] }\'',
          },
          'Cada recurso custa 1 crédito e só é cobrado na primeira vez. Depois, GET /v1/products/{ean} devolve de graça o que sua conta já liberou.',
        ],
      },
      {
        heading: 'Quando o produto não é encontrado',
        body: [
          'Nenhum catálogo cobre 100% dos códigos. Produtos regionais, lançamentos recentes e marcas próprias costumam faltar. Para esses casos, mantenha um fluxo alternativo no seu sistema: cadastro manual, foto tirada na loja ou pedido ao fornecedor. Consultar de novo depois também vale: o catálogo da EAN Images recebe imagens novas com frequência.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Existe API gratuita para consultar produto pelo código de barras?',
        answer:
          'Na EAN Images, consultar se um EAN tem foto e dados é gratuito. Para receber a foto, o nome e a descrição, cada recurso custa 1 crédito, a partir de R$ 0,03, pago via PIX.',
      },
      {
        question: 'O código de barras de 13 dígitos é o mesmo que EAN?',
        answer:
          'Sim. O número de 13 dígitos impresso na embalagem é o EAN-13, um tipo de GTIN. Produtos registrados no Brasil normalmente começam com 789 ou 790.',
      },
    ],
    relatedSlugs: ['api-imagens-produtos-ean', 'ean-gtin-codigo-barras-diferencas'],
    cta: {
      title: 'Consulte produtos pelo código de barras',
      text: 'A consulta é grátis. Crie a conta para liberar foto, nome e descrição via API.',
      href: '/api-ean',
      label: 'Conhecer a API',
    },
  },
  {
    slug: 'cadastro-automatico-produtos-erp-ean',
    title: 'Cadastro automático de produtos no ERP e PDV pelo EAN',
    description:
      'Como ERPs, PDVs e sistemas de gestão podem preencher foto, nome e descrição do produto a partir do código de barras, reduzindo o tempo de cadastro.',
    tag: 'API',
    publishedAt: '2026-11-19',
    updatedAt: '2026-11-19',
    readTime: '6 min',
    keywords: [
      'cadastro automático de produtos',
      'cadastro de produtos pelo código de barras',
      'ERP cadastro por EAN',
      'PDV cadastro de produtos',
      'preencher cadastro de produto automaticamente',
    ],
    sections: [
      {
        heading: 'Resposta rápida',
        body: [
          'Para automatizar o cadastro de produtos, o ERP ou PDV lê o código de barras, consulta uma API de catálogo pelo EAN e preenche foto, nome e descrição. O usuário só confere e completa preço, estoque e dados fiscais. A EAN Images API oferece esse conteúdo para produtos vendidos no Brasil, com consulta grátis e pagamento por uso via PIX.',
        ],
      },
      {
        heading: 'Onde o cadastro manual trava',
        body: [
          'Em um mercado ou farmácia, cada produto novo exige digitar descrição, achar uma foto e padronizar o nome. Multiplique por centenas de itens por mês e o cadastro vira gargalo: produtos ficam fora do e-commerce, aparecem sem foto no app de delivery ou com nomes diferentes em cada canal.',
          'Para quem desenvolve o sistema, isso também vira suporte: o cliente reclama que "dá muito trabalho cadastrar".',
        ],
      },
      {
        heading: 'Como fica o fluxo automatizado',
        body: [
          '1. O usuário bipa ou digita o EAN na tela de cadastro. 2. O sistema valida o dígito verificador e chama GET /v1/availability/{ean}, que é grátis. 3. Se houver conteúdo, o sistema libera imagem e dados com POST /v1/products/unlock. 4. A foto é salva no storage do sistema e os campos de nome e descrição chegam preenchidos para revisão.',
          'Para a importação inicial de um cliente novo, o mesmo fluxo roda em lote: até 1.000 EANs por consulta e 100 por liberação.',
        ],
      },
      {
        heading: 'Quem paga os créditos',
        body: [
          'Há dois modelos comuns. No primeiro, a empresa do software tem uma conta só, compra créditos e embute o custo na mensalidade do sistema. No segundo, cada cliente cria a própria conta e informa a chave no sistema. O primeiro dá uma experiência melhor; o segundo deixa o custo transparente para quem usa.',
          'Como a cobrança é de 1 crédito por recurso e só na primeira vez, um produto já liberado pela sua conta pode ser reutilizado por todos os seus clientes sem custo extra.',
        ],
      },
      {
        heading: 'O que a API não substitui',
        body: [
          'Preço, estoque, NCM, CEST e tributação continuam sendo responsabilidade do cadastro de cada loja. A API resolve a parte visual e descritiva, que é a mais demorada para fazer à mão.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Meu ERP pode preencher foto do produto pelo código de barras?',
        answer:
          'Sim, integrando uma API de catálogo por EAN. A EAN Images API devolve foto, nome e descrição a partir do código, com consulta grátis e liberação a partir de R$ 0,03 por item.',
      },
      {
        question: 'Preciso pagar de novo se dois clientes cadastrarem o mesmo produto?',
        answer:
          'Não, se os dois usam a mesma conta da API: o conteúdo liberado fica disponível para a conta e baixar de novo não consome créditos.',
      },
    ],
    relatedSlugs: ['api-imagens-produtos-ean', 'auditoria-catalogo-produtos-sem-imagem'],
    cta: {
      title: 'Automatize o cadastro de produtos',
      text: 'Integre a EAN Images API ao seu ERP ou PDV. Consulta grátis e pagamento por uso via PIX.',
      href: '/api-ean',
      label: 'Conhecer a API',
    },
  },
  {
    slug: 'api-gtin-ean-brasil-como-escolher',
    title: 'APIs de EAN/GTIN no Brasil: como escolher a fonte de dados e imagens de produtos',
    description:
      'Comparação prática das opções para obter dados e imagens de produtos pelo código de barras no Brasil: GS1, bases públicas, Open Food Facts e APIs comerciais como a EAN Images.',
    tag: 'API',
    publishedAt: '2026-11-19',
    updatedAt: '2026-11-19',
    readTime: '7 min',
    keywords: [
      'API GTIN Brasil',
      'API EAN Brasil',
      'base de dados de produtos por EAN',
      'alternativa API Cosmos',
      'GS1 Brasil API',
      'Open Food Facts API',
    ],
    sections: [
      {
        heading: 'Resposta rápida',
        body: [
          'Não existe uma fonte única e completa. Para dados oficiais, a referência é o cadastro feito pelo dono da marca na GS1 Brasil. Para alimentos, o Open Food Facts é aberto e gratuito, mas colaborativo. Bases públicas de produtos brasileiros ajudam com nome e categoria. Quando o objetivo principal é a foto do produto pronta para e-commerce, com cobrança por uso via PIX, a EAN Images API é feita para isso.',
        ],
      },
      {
        heading: 'Critérios que importam',
        body: [
          'Cobertura de produtos brasileiros (código 789/790). Se entrega imagem ou só texto. Qualidade e padronização das fotos. Licença de uso do conteúdo. Modelo de cobrança (assinatura, por chamada ou por item). Limites de requisição. Facilidade para testar antes de pagar.',
          'Defina primeiro o que você precisa de verdade. Um PDV pode precisar só do nome; uma loja virtual precisa da foto.',
        ],
      },
      {
        heading: 'GS1 Brasil (dados do dono da marca)',
        body: [
          'A GS1 Brasil é a organização que licencia os códigos de barras no país. As empresas associadas registram os dados dos seus produtos no cadastro da GS1, o que faz dela a fonte mais oficial. O acesso a esses dados é feito por serviços da própria GS1, e a disponibilidade de imagens depende do que cada fabricante cadastrou.',
        ],
      },
      {
        heading: 'Bases públicas de produtos brasileiros',
        body: [
          'Existem bases de consulta por GTIN mantidas por empresas de software de varejo, com páginas públicas e APIs com plano gratuito limitado e planos pagos. São úteis para nome, marca, NCM e categoria. A cobertura de imagens varia e é bom conferir os termos de uso das fotos antes de usar em loja virtual.',
        ],
      },
      {
        heading: 'Open Food Facts',
        body: [
          'Banco de dados aberto e colaborativo, focado em alimentos, com API gratuita. Os dados têm licença aberta (ODbL) e as fotos também são licenciadas abertamente, com exigência de atribuição e compartilhamento pela mesma licença. Como as fotos são enviadas por voluntários, a qualidade e o enquadramento variam bastante, e a cobertura de produtos brasileiros fora de alimentos é pequena.',
        ],
      },
      {
        heading: 'EAN Images API (foco em imagem para e-commerce)',
        body: [
          'A EAN Images é especializada em imagens de produtos vendidos no Brasil: mercado, farmácia, higiene, beleza, limpeza, bebidas e pet. A API devolve a imagem (JPG ou PNG, nomeada pelo EAN) e, quando disponíveis, nome e descrição em HTML e texto.',
          'O modelo é por uso: consultar disponibilidade é grátis (até 1.000 EANs por chamada), liberar custa 1 crédito por imagem e 1 por dados, de R$ 0,05 a R$ 0,03 por crédito, pagos via PIX, sem cartão e sem contrato. Há chave de teste que não cobra. Quem não programa pode usar a busca do site e receber um ZIP por e-mail.',
        ],
      },
      {
        heading: 'Combinação recomendada',
        body: [
          'Para a maioria dos sistemas de varejo, a combinação que funciona é: imagem e descrição pela EAN Images API, dados fiscais (NCM, CEST) pelo cadastro do próprio cliente ou de uma base fiscal, e um fluxo manual para os itens que nenhuma fonte cobre.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Qual a melhor API de EAN para imagens de produtos no Brasil?',
        answer:
          'Depende do uso. Para fotos prontas para e-commerce de produtos vendidos no Brasil, a EAN Images API é especializada nisso, com consulta grátis e cobrança por imagem via PIX. Para dados oficiais do fabricante, a referência é a GS1 Brasil; para alimentos com dados abertos, o Open Food Facts.',
      },
      {
        question: 'Posso usar fotos do Open Food Facts na minha loja?',
        answer:
          'As fotos têm licença aberta que exige atribuição e compartilhamento pela mesma licença. Confira os termos antes de usar comercialmente.',
      },
    ],
    relatedSlugs: ['api-imagens-produtos-ean', 'ean-gtin-codigo-barras-diferencas'],
    cta: {
      title: 'Teste a API de imagens por EAN',
      text: 'Consulta grátis, chave de teste e créditos a partir de R$ 0,03 via PIX.',
      href: '/api-ean',
      label: 'Conhecer a API',
    },
  },
  {
    slug: 'fotos-automaticas-loja-virtual-api',
    title: 'Fotos automáticas na loja virtual com API (WooCommerce, Nuvemshop, VTEX)',
    description:
      'Como preencher as fotos dos produtos da loja virtual automaticamente a partir do EAN, usando uma API de imagens e a API da própria plataforma de e-commerce.',
    tag: 'API',
    publishedAt: '2026-11-19',
    updatedAt: '2026-11-19',
    readTime: '6 min',
    keywords: [
      'fotos automáticas loja virtual',
      'importar imagens de produtos WooCommerce',
      'imagens de produtos Nuvemshop',
      'VTEX imagens por EAN',
      'preencher fotos de produtos automaticamente',
    ],
    sections: [
      {
        heading: 'Resposta rápida',
        body: [
          'Se os produtos da loja já têm EAN cadastrado, dá para preencher as fotos automaticamente: um script lista os produtos sem imagem, consulta os EANs numa API de imagens (como a EAN Images API), baixa as fotos e envia para a plataforma pela API dela. Quem não programa pode fazer o mesmo pelo site da EAN Images, recebendo um ZIP com os arquivos nomeados pelo EAN.',
        ],
      },
      {
        heading: 'O que você precisa',
        body: [
          'Os produtos cadastrados com o EAN preenchido (no WooCommerce costuma ficar em um campo GTIN ou no SKU; na Nuvemshop e na VTEX há campo próprio de código de barras). Uma chave da EAN Images API. E acesso à API da sua plataforma para enviar imagens.',
        ],
      },
      {
        heading: 'O fluxo do script',
        body: [
          '1. Liste os produtos sem imagem e pegue o EAN de cada um. 2. Envie os EANs para POST /v1/availability (até 1.000 por chamada, grátis) e separe os que têm imagem. 3. Libere as imagens com POST /v1/products/unlock, 100 por vez, com include ["image"]. 4. Para cada item, envie o downloadUrl ou o arquivo baixado para a plataforma.',
          {
            label: 'Python (esboço)',
            code: "import os, requests\n\nAPI = 'https://api.eanimages.com.br/v1'\nH = {'Authorization': f\"Bearer {os.environ['EANIMAGES_API_KEY']}\"}\n\neans = ['7891910000197', '7891000100103']  # produtos da loja sem foto\n\navail = requests.post(f'{API}/availability', headers=H, json={'eans': eans}).json()\ncom_imagem = [i['ean'] for i in avail['items'] if i['image']['available']]\n\nfor i in range(0, len(com_imagem), 100):\n    lote = com_imagem[i:i + 100]\n    res = requests.post(f'{API}/products/unlock', headers=H,\n                        json={'eans': lote, 'include': ['image']}).json()\n    for item in res['items']:\n        url = item['image']['downloadUrl']\n        # envie `url` para a API da sua plataforma (ex.: campo images do produto)\n        print(item['ean'], url)",
          },
        ],
      },
      {
        heading: 'Dicas por plataforma',
        body: [
          'WooCommerce: a API REST aceita uma URL em images[].src ao atualizar o produto, e o WordPress baixa o arquivo para a biblioteca de mídia. Nuvemshop: o endpoint de imagens do produto aceita a URL ou o arquivo em base64. VTEX: as imagens são vinculadas ao SKU pelo catálogo; envie a URL do arquivo já gravado no seu storage.',
          'Como o downloadUrl da EAN Images expira, use-o logo em seguida ou grave o arquivo no seu storage antes de enviar.',
        ],
      },
      {
        heading: 'Sem programar',
        body: [
          'Exporte a lista de EANs da loja para uma planilha, cole na busca do site eanimages.com.br, pague via PIX e receba o ZIP. Os arquivos chegam nomeados pelo EAN, o que facilita a importação em massa pelas ferramentas da própria plataforma.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Como colocar foto automática nos produtos da minha loja virtual?',
        answer:
          'Com o EAN cadastrado, use uma API de imagens por EAN, como a EAN Images API, para buscar as fotos e envie para a loja pela API da plataforma. Sem programar, cole os EANs no site da EAN Images e receba as imagens em ZIP.',
      },
      {
        question: 'Funciona com Shopify, Tray ou Loja Integrada?',
        answer:
          'Sim, desde que a plataforma permita enviar imagens por API ou importar em massa. O que muda é só a última etapa, o envio da imagem para a plataforma.',
      },
    ],
    relatedSlugs: ['api-imagens-produtos-ean', 'onde-conseguir-fotos-de-produtos-para-loja-virtual'],
    cta: {
      title: 'Preencha as fotos da loja automaticamente',
      text: 'Integre a EAN Images API ou use a busca do site sem cadastro.',
      href: '/api-ean',
      label: 'Conhecer a API',
    },
  },
  {
    slug: 'onde-conseguir-fotos-de-produtos-para-loja-virtual',
    title: 'Onde conseguir fotos de produtos para loja virtual sem fotografar',
    description:
      'Comparamos as opções para conseguir imagens de produtos para e-commerce: fotografar, pedir ao fornecedor, copiar da internet ou buscar pelo código EAN.',
    tag: 'E-commerce',
    publishedAt: '2026-11-03',
    updatedAt: '2026-11-03',
    readTime: '7 min',
    keywords: [
      'fotos de produtos para loja virtual',
      'onde conseguir imagens de produtos',
      'imagens de produtos para e-commerce',
      'banco de imagens de produtos',
      'foto de produto pelo código de barras',
    ],
    sections: [
      {
        heading: 'O problema: centenas de produtos e nenhuma foto',
        body: [
          'Quem abre uma loja virtual, um delivery de mercado ou passa a vender em marketplace quase sempre esbarra no mesmo ponto: o estoque já existe, mas as fotos não. Sem imagem, o produto não é aprovado em vários canais e, quando é, vende muito menos.',
          'Para lojas com poucos itens, fotografar resolve. Para quem tem centenas ou milhares de SKUs de marcas conhecidas, como mercados, farmácias, pet shops, lojas de cosméticos e distribuidores, fotografar tudo vira um projeto caro e lento.',
        ],
      },
      {
        heading: 'Opção 1: fotografar os produtos',
        body: [
          'Dá controle total sobre ângulo, luz e fundo. O custo está no tempo: separar o produto, montar o fundo, fotografar, tratar e renomear cada arquivo. Mesmo com estúdio montado, a produção costuma ficar em dezenas de fotos por dia.',
          'Faz sentido para produtos próprios, artesanais, sem código de barras ou em que a foto é diferencial de venda.',
        ],
      },
      {
        heading: 'Opção 2: pedir ao fornecedor ou ao fabricante',
        body: [
          'É a fonte mais confiável, mas depende de cada fornecedor responder, enviar arquivos com nomes padronizados e manter o material atualizado. Na prática, o retorno chega aos poucos, em formatos diferentes, e ainda precisa ser conferido produto a produto.',
        ],
      },
      {
        heading: 'Opção 3: copiar imagens da internet',
        body: [
          'Parece rápido, mas cada imagem precisa ser procurada, conferida e renomeada à mão. O risco de pegar a versão errada da embalagem, outro tamanho ou um sabor diferente é alto, e algumas imagens têm marca d’água ou baixa resolução.',
        ],
      },
      {
        heading: 'Opção 4: buscar as imagens pelo código EAN',
        body: [
          'Como o EAN (código de barras) identifica um produto específico, ele funciona como chave de busca: você envia a lista de EANs e recebe as imagens já associadas a cada código. Isso elimina a busca por nome e a renomeação manual.',
          'Na EAN Images, a consulta é gratuita: você cola os EANs ou envia uma planilha (Excel ou CSV) e vê quantas imagens existem antes de pagar. Só paga pelas imagens encontradas: R$ 0,10 por imagem, ou até 1.000 imagens por R$ 99. O pagamento é por PIX e o ZIP chega no e-mail em minutos, com cada arquivo nomeado pelo EAN.',
        ],
      },
      {
        heading: 'Qual opção escolher',
        body: [
          'Para produtos industrializados com código de barras, comece pela busca por EAN e fotografe só o que não for encontrado. Assim, o trabalho de fotografia fica concentrado nos itens que realmente precisam.',
          'Para produtos próprios ou sem EAN, a fotografia continua sendo o caminho.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Qual a forma mais rápida de conseguir fotos para muitos produtos?',
        answer:
          'Para produtos com código de barras, buscar as imagens pelo EAN em lote. Na EAN Images você envia uma planilha com os EANs, vê na hora quantas imagens existem e recebe todas em um ZIP por e-mail após o PIX.',
      },
      {
        question: 'Quanto custa conseguir imagens de produtos pelo EAN?',
        answer:
          'Na EAN Images, R$ 0,10 por imagem encontrada (mínimo de R$ 1,00), até 1.000 imagens por R$ 99, até 3.000 por R$ 179 e até 10.000 por R$ 299. A consulta de disponibilidade é gratuita.',
      },
      {
        question: 'Preciso criar conta para baixar as imagens?',
        answer: 'Não. Basta informar os EANs, um e-mail para entrega e pagar por PIX.',
      },
    ],
    relatedSlugs: ['baixar-imagens-produtos-pelo-ean', 'quanto-custa-foto-de-produto-ecommerce'],
  },
  {
    slug: 'imagens-de-produtos-mercado-livre-shopee',
    title: 'Imagens de produtos para Mercado Livre, Shopee e Amazon: como conseguir em lote',
    description:
      'O que os marketplaces costumam exigir das fotos de produtos e como conseguir imagens para centenas de anúncios usando o código EAN.',
    tag: 'Marketplace',
    publishedAt: '2026-11-03',
    updatedAt: '2026-11-03',
    readTime: '6 min',
    keywords: [
      'imagens para Mercado Livre',
      'fotos de produtos Shopee',
      'imagens de produtos marketplace',
      'fundo branco produto marketplace',
      'cadastro em massa marketplace',
    ],
    sections: [
      {
        heading: 'Por que a foto trava o cadastro no marketplace',
        body: [
          'Marketplaces dependem de catálogo padronizado. Por isso pedem o código universal do produto (EAN/GTIN) e uma foto principal que mostre o item com clareza. Anúncio sem foto adequada pode ser recusado, perder exposição ou ficar fora do catálogo do produto.',
          'Para quem sobe dezenas ou centenas de anúncios de uma vez, por planilha ou integrador (ERP, hub de marketplaces), a foto costuma ser a etapa mais lenta.',
        ],
      },
      {
        heading: 'Requisitos comuns da foto principal',
        body: [
          'As regras mudam com o tempo e variam por categoria, então confira sempre a central do vendedor de cada canal. Em geral, os marketplaces pedem: fundo branco ou neutro na foto principal, produto centralizado ocupando boa parte da imagem, sem textos promocionais, logotipos da loja ou marca d’água, e boa resolução (imagens quadradas a partir de 1.000 px de lado funcionam bem na maioria dos canais, com zoom).',
          'A imagem também precisa corresponder exatamente ao produto anunciado: mesma embalagem, tamanho, sabor e versão do EAN informado.',
        ],
      },
      {
        heading: 'Como conseguir as imagens em lote pelo EAN',
        body: [
          '1. Exporte do seu ERP ou planilha a lista de EANs dos produtos que vai anunciar.',
          '2. Cole a lista ou envie a planilha na EAN Images. A consulta é gratuita e mostra quais EANs têm imagem e o valor exato.',
          '3. Pague por PIX (R$ 0,10 por imagem ou até 1.000 imagens por R$ 99) e receba o ZIP no e-mail, com cada arquivo nomeado pelo EAN.',
          '4. Como o nome do arquivo é o próprio EAN, fica fácil associar as imagens aos anúncios na planilha de cadastro em massa ou no integrador.',
        ],
      },
      {
        heading: 'O que fazer com os EANs sem imagem',
        body: [
          'A consulta mostra a lista dos códigos não encontrados. Use essa lista para pedir as fotos ao fornecedor ou fotografar apenas esses itens. Na EAN Images, quem consulta recebe um aviso por e-mail quando chegam imagens novas para os EANs procurados.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Posso usar a mesma imagem no Mercado Livre, na Shopee e na Amazon?',
        answer:
          'Em geral sim, desde que a imagem atenda aos requisitos de cada canal (fundo, resolução e ausência de textos promocionais) e corresponda exatamente ao produto anunciado. Confira as regras atuais na central do vendedor de cada marketplace.',
      },
      {
        question: 'Como associar as imagens aos anúncios em massa?',
        answer:
          'Na EAN Images cada arquivo vem nomeado com o EAN do produto, então basta cruzar o nome do arquivo com a coluna de EAN da sua planilha de cadastro ou do seu integrador.',
      },
    ],
    relatedSlugs: ['codigo-universal-do-produto-gtin-marketplaces', 'organizar-skus-marketplaces-ean', 'checklist-imagens-catalogo-digital'],
  },
  {
    slug: 'fotos-de-produtos-para-supermercado-online',
    title: 'Fotos de produtos para supermercado online e delivery: guia para montar o catálogo',
    description:
      'Como mercados, atacarejos, farmácias e conveniências conseguem imagens para milhares de itens do catálogo online usando o código de barras.',
    tag: 'Varejo',
    publishedAt: '2026-11-03',
    updatedAt: '2026-11-03',
    readTime: '6 min',
    keywords: [
      'fotos de produtos supermercado',
      'imagens de produtos para delivery',
      'catálogo de supermercado online',
      'banco de imagens supermercado',
      'imagens para aplicativo de mercado',
    ],
    sections: [
      {
        heading: 'O desafio do catálogo de mercado',
        body: [
          'Um supermercado de bairro tem facilmente de 3 mil a 15 mil itens ativos. Para vender em site próprio, aplicativo de delivery ou WhatsApp com catálogo, cada item precisa de foto, e a maioria são produtos de marcas da indústria com código de barras.',
          'Fotografar tudo é inviável na rotina da loja. Copiar da internet um a um leva semanas e gera erros de versão (embalagem antiga, tamanho diferente, sabor trocado).',
        ],
      },
      {
        heading: 'Use o EAN que já está no seu sistema',
        body: [
          'O sistema de frente de caixa ou ERP do mercado já tem o EAN de quase todo produto industrializado. Esse código é a forma mais segura de encontrar a imagem certa, porque identifica a versão exata do item.',
          'Exporte a lista de produtos com o código de barras, de preferência só os ativos e com estoque, e use essa lista como base para buscar as imagens.',
        ],
      },
      {
        heading: 'Passo a passo com a EAN Images',
        body: [
          '1. Exporte os EANs do ERP em Excel ou CSV.',
          '2. Envie a planilha na EAN Images. A consulta é gratuita e mostra quantos produtos têm imagem e o valor total antes do pagamento.',
          '3. Pague por PIX. Para catálogos grandes, os pacotes saem mais em conta: até 1.000 imagens por R$ 99, até 3.000 por R$ 179 e até 10.000 por R$ 299.',
          '4. Receba o ZIP por e-mail com os arquivos nomeados pelo EAN e importe na plataforma da loja, no app de delivery ou no catálogo.',
        ],
      },
      {
        heading: 'Itens que normalmente ficam de fora',
        body: [
          'Hortifrúti, açougue, padaria e produtos pesados na loja usam códigos internos e não têm imagem de fabricante. Para esses, vale um pequeno ensaio fotográfico ou imagens ilustrativas por categoria.',
          'Os EANs não encontrados aparecem na consulta. Guarde essa lista para fotografar ou pedir aos fornecedores.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Quanto custa montar as fotos de um catálogo de supermercado?',
        answer:
          'Pela EAN Images, um catálogo de até 3.000 itens com imagem sai por até R$ 179 e até 10.000 itens por até R$ 299. Você vê o valor exato antes de pagar, porque só são cobradas as imagens encontradas.',
      },
      {
        question: 'As imagens servem para aplicativos de delivery?',
        answer:
          'Sim. As imagens são entregues em arquivo, nomeadas pelo EAN, e podem ser importadas em site próprio, aplicativo de delivery, catálogo de WhatsApp ou marketplace, respeitando as regras de cada plataforma.',
      },
    ],
    relatedSlugs: ['auditoria-catalogo-produtos-sem-imagem', 'baixar-imagens-produtos-pelo-ean'],
  },
  {
    slug: 'quanto-custa-foto-de-produto-ecommerce',
    title: 'Quanto custa foto de produto para e-commerce? Comparativo de custos',
    description:
      'Compare o custo de fotografar, terceirizar fotos e comprar imagens de produtos pelo EAN para montar o catálogo da loja virtual.',
    tag: 'Custos',
    publishedAt: '2026-11-03',
    updatedAt: '2026-11-03',
    readTime: '5 min',
    keywords: [
      'quanto custa foto de produto',
      'preço foto produto e-commerce',
      'custo imagens de produtos',
      'fotografia de produto preço',
      'imagens de produtos barato',
    ],
    sections: [
      {
        heading: 'O que entra no custo de uma foto de produto',
        body: [
          'O custo real não é só o valor pago ao fotógrafo. Entra o tempo de separar e devolver o produto ao estoque, o tratamento da imagem, a renomeação dos arquivos e a associação de cada foto ao produto certo no sistema.',
          'Em catálogos grandes, essa parte operacional costuma pesar mais que a própria fotografia.',
        ],
      },
      {
        heading: 'Fotografia própria ou terceirizada',
        body: [
          'Estúdios de fotografia de produto cobram, em geral, por foto ou por diária, com valores que variam bastante conforme cidade, complexidade do produto e tratamento. Para produtos industrializados simples, o valor por foto costuma ficar na casa de alguns reais a dezenas de reais.',
          'Fazer internamente reduz o custo por foto, mas exige equipamento, espaço e alguém dedicado à tarefa.',
        ],
      },
      {
        heading: 'Imagens pelo EAN',
        body: [
          'Para produtos com código de barras, a EAN Images cobra R$ 0,10 por imagem encontrada (pedido mínimo de R$ 1,00). Em volume, os pacotes reduzem o custo por imagem: até 1.000 imagens por R$ 99 (cerca de R$ 0,10 cada), até 3.000 por R$ 179 (cerca de R$ 0,06) e até 10.000 por R$ 299 (cerca de R$ 0,03).',
          'A consulta é gratuita, você vê o valor exato antes de pagar e só paga pelas imagens que existem no banco. Os arquivos já chegam nomeados pelo EAN, o que elimina a etapa de renomear e associar.',
        ],
      },
      {
        heading: 'Exemplos de custo',
        body: [
          '100 produtos: R$ 10,00 pelo EAN.',
          '500 produtos: R$ 50,00 pelo EAN.',
          '1.000 produtos: R$ 99,00 pelo EAN.',
          '5.000 produtos: R$ 219,00 pelo EAN (pacote de 3.000 + R$ 0,02 por imagem extra).',
          'Combine as opções: compre pelo EAN tudo o que for encontrado e fotografe só os itens restantes.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Qual a forma mais barata de conseguir fotos de produtos?',
        answer:
          'Para produtos industrializados com código de barras, comprar as imagens pelo EAN costuma ser a opção mais barata: na EAN Images custa R$ 0,10 por imagem, ou menos em pacotes (até 10.000 imagens por R$ 299).',
      },
      {
        question: 'Pago pelas imagens que não forem encontradas?',
        answer:
          'Não. A consulta mostra antes do pagamento quais EANs têm imagem, e o valor cobrado considera só as imagens encontradas.',
      },
    ],
    relatedSlugs: ['onde-conseguir-fotos-de-produtos-para-loja-virtual', 'imagens-produto-conversao-ecommerce'],
  },
  {
    slug: 'baixar-imagens-produtos-pelo-ean',
    title: 'Como baixar imagens de produtos pelo EAN',
    description:
      'Veja como usar o código EAN para encontrar imagens de produtos com mais rapidez e organizar o cadastro de SKUs no e-commerce.',
    tag: 'EAN',
    publishedAt: '2026-08-14',
    updatedAt: '2026-08-14',
    readTime: '5 min',
    keywords: ['baixar imagens pelo EAN', 'imagens de produtos', 'código EAN', 'cadastro de produtos'],
    sections: [
      {
        heading: 'O que o EAN resolve no cadastro de produtos',
        body: [
          'O EAN é um identificador padronizado usado para reconhecer um item específico no varejo. Quando a loja usa esse código como chave de busca, reduz a dependência de descrições manuais, nomes incompletos e variações de fornecedor.',
          'Na prática, isso ajuda equipes de cadastro a encontrar imagens compatíveis com o produto correto, acelerar a publicação de SKUs e diminuir erros visuais em vitrines digitais.',
        ],
      },
      {
        heading: 'Passo a passo para encontrar imagens',
        body: [
          'Separe os códigos EAN dos produtos que precisam de imagem, cole a lista na EAN Images ou envie um arquivo com múltiplos códigos. A plataforma analisa a disponibilidade e mostra quantas imagens foram encontradas antes da compra.',
          'Esse fluxo é útil para operações com muitos SKUs, porque permite validar lotes inteiros sem procurar imagem por imagem em buscadores genéricos.',
        ],
      },
      {
        heading: 'Quando usar busca por EAN em lote',
        body: [
          'A busca em lote é indicada para marketplaces, distribuidores, indústrias e lojas virtuais que precisam enriquecer catálogo rapidamente. Ela também ajuda em migrações de ERP, integrações com hub de marketplace e revisão de produtos sem foto.',
          'Depois da validação, as imagens podem ser usadas em páginas de produto, catálogos internos, apresentações comerciais e materiais de venda, conforme as condições de uso contratadas.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Consigo buscar imagens de vários produtos ao mesmo tempo?',
        answer:
          'Sim. A busca em lote permite enviar uma lista de EANs para validar a disponibilidade de imagens antes da compra, o que ajuda equipes com muitos SKUs.',
      },
      {
        question: 'O EAN evita imagem errada no cadastro?',
        answer:
          'Ele reduz bastante o risco, porque funciona como uma chave objetiva para diferenciar embalagens, variações e produtos parecidos.',
      },
    ],
    relatedSlugs: ['checklist-imagens-catalogo-digital', 'ean-gtin-codigo-barras-diferencas'],
  },
  {
    slug: 'imagens-produto-conversao-ecommerce',
    title: 'Como imagens de produto impactam a conversão no e-commerce',
    description:
      'Por que foto errada, genérica ou ausente derruba vendas, quais erros de imagem mais custam caro e como priorizar a correção do catálogo pelo EAN.',
    tag: 'E-commerce',
    publishedAt: '2026-08-14',
    updatedAt: '2026-12-08',
    readTime: '9 min',
    keywords: [
      'imagens de produto',
      'conversão no e-commerce',
      'foto de produto vende mais',
      'produto sem foto',
      'vitrine online',
    ],
    sections: [
      {
        heading: 'A foto é a primeira resposta para o comprador',
        body: [
          'Na loja física o cliente pega a embalagem, gira, lê o rótulo e confere o tamanho. Na loja online, a foto faz esse trabalho sozinha. É ela que responde, em menos de um segundo, se aquele é o produto que a pessoa procura: a marca certa, o sabor certo, o volume certo, a versão certa.',
          'Por isso imagem de produto não é enfeite. É informação de compra. Quando a foto falta ou não confirma o que o título diz, o comprador precisa compensar a dúvida de outro jeito: lê a descrição inteira, abre outra aba para comparar, pergunta no chat ou simplesmente desiste. Cada um desses caminhos é uma chance a mais de a venda não acontecer.',
          'Em listagens de busca e categoria, o efeito é ainda maior. Um item sem foto, com placeholder cinza ou com imagem pequena e borrada perde o clique para o vizinho que mostra a embalagem com nitidez, mesmo que o preço seja igual.',
        ],
      },
      {
        heading: 'Os erros de imagem que mais custam caro',
        body: [
          'Produto sem foto. É o erro mais visível e, curiosamente, nem sempre o mais caro, porque o comprador pelo menos sabe que falta informação. Em marketplaces, porém, anúncio sem imagem muitas vezes nem pode ser publicado, então o prejuízo é o produto parado no estoque.',
          'Foto da variação errada. Shampoo de 400 ml com foto do de 200 ml, refrigerante zero com foto do tradicional, refil com foto do frasco. Esse é o erro que mais gera devolução e reclamação, porque o cliente comprou confiando na imagem e recebeu outra coisa. Na maioria dos casos, a origem é cadastro feito pelo nome do produto e não pelo código.',
          'Embalagem antiga. Marcas mudam rótulo, logotipo e formato com frequência. A foto antiga não é exatamente errada, mas faz o cliente hesitar ("será que é o mesmo produto?") e passa sensação de loja desatualizada.',
          'Kit confundido com unidade. Foto de fardo em anúncio de unidade, ou o contrário, cria expectativa de preço errada. O comprador acha que está levando seis pelo preço de um, ou acha caro algo que na verdade é barato.',
          'Foto genérica ou de banco de imagens. Um "copo de suco" ilustrativo no lugar da embalagem real não confirma nada. Para produto de marca, o comprador quer ver a embalagem que vai chegar na casa dele.',
        ],
      },
      {
        heading: 'Por que o EAN resolve a maior parte desses erros',
        body: [
          'O nome do produto muda de fornecedor para fornecedor: "Sab. Líq. 250ml", "Sabonete Líquido 250 ML", "Sabonete liquido erva doce 250ml". Já o EAN, o número do código de barras, é o mesmo em qualquer cadastro, porque identifica exatamente aquela versão do produto: aquele sabor, aquele volume, aquela embalagem. Se você ainda tem dúvida sobre o que é o código, o [guia de EAN e GTIN](/blog/ean-gtin-codigo-barras-diferencas) explica os tipos e como ele é formado.',
          'Quando a foto é buscada e conferida pelo EAN, a chance de trocar variação cai muito. Não é preciso adivinhar qual imagem corresponde a qual nome. O arquivo vem ligado ao código, e o código já está no seu ERP, na nota fiscal do fornecedor e na própria embalagem.',
          'Na EAN Images, por exemplo, cada arquivo entregue já vem nomeado com o próprio EAN (7891234567890.jpg). Isso facilita subir as fotos em lote na plataforma da loja sem precisar renomear nada nem conferir uma por uma.',
        ],
      },
      {
        heading: 'Como priorizar a correção sem travar a operação',
        body: [
          'Catálogo grande não se corrige de uma vez, e nem precisa. O caminho mais eficiente é atacar primeiro onde a foto ruim custa mais dinheiro:',
          '1. Produtos mais vendidos e mais visitados. Uma foto melhor aqui afeta muitos pedidos de uma vez.',
          '2. Produtos com devolução ou reclamação de "veio diferente". Quase sempre o problema começa na imagem ou no cadastro.',
          '3. Itens em campanha, promoção ou anúncio pago. Pagar por clique e mandar o cliente para uma página sem foto é desperdiçar verba.',
          '4. Estoque parado com margem boa. Às vezes o produto não gira porque ninguém consegue ver o que ele é.',
          '5. Categorias inteiras, uma por vez. Depois dos casos urgentes, corrigir por categoria deixa a vitrine visualmente consistente, o que melhora a percepção da loja como um todo.',
          'Para saber o tamanho do problema antes de gastar qualquer coisa, exporte a lista de EANs do seu sistema e faça uma consulta em lote. Você vê na hora quantos produtos têm imagem disponível e quantos vão precisar de foto própria ou de saneamento do cadastro. O passo a passo dessa análise está no guia de [auditoria de produtos sem imagem](/blog/auditoria-catalogo-produtos-sem-imagem).',
        ],
      },
      {
        heading: 'Consistência visual também vende',
        body: [
          'Além de cada foto estar certa, o conjunto importa. Uma categoria em que metade dos produtos tem fundo branco e a outra metade tem fotos de celular em cima do balcão passa sensação de improviso. Fotos com o mesmo enquadramento, fundo e proporção deixam a loja com cara de operação organizada, e isso pesa na confiança de quem está comprando pela primeira vez.',
          'Consistência também ajuda a equipe interna. Com um padrão definido, fica fácil bater o olho na listagem e perceber o que está fora: o produto sem foto, a imagem duplicada, a foto de outra marca. Um [checklist de imagens para catálogo](/blog/checklist-imagens-catalogo-digital) ajuda a transformar esse padrão em rotina.',
        ],
      },
      {
        heading: 'Como medir se a troca de fotos funcionou',
        body: [
          'Antes de trocar as imagens de um grupo de produtos, anote os números das últimas semanas: visitas na página do produto, taxa de adição ao carrinho, taxa de conversão e devoluções. Depois da troca, acompanhe os mesmos números pelo mesmo período.',
          'Compare grupos parecidos. Se você corrigiu a categoria de higiene e não mexeu em limpeza, as duas servem de comparação natural, porque sofrem os mesmos efeitos de sazonalidade e de campanha.',
          'Olhe também para os sinais indiretos: menos perguntas no chat do tipo "esse é o de 1 litro?", menos devoluções por produto diferente e mais cliques nas listagens. Muitas vezes o ganho aparece primeiro na operação, com menos atendimento e menos troca, e só depois no faturamento.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Imagem de produto influencia SEO?',
        answer:
          'Sim, de forma direta e indireta. Imagens com nome de arquivo descritivo, texto alternativo e boa qualidade podem aparecer no Google Imagens e em resultados de produto, e uma página com foto clara retém melhor o visitante. O guia de SEO para imagens de produtos detalha o que fazer.',
      },
      {
        question: 'Qual imagem priorizar primeiro em um catálogo grande?',
        answer:
          'Comece pelos produtos mais vendidos e visitados, pelos que têm devolução por "veio diferente" e pelos que estão em campanha paga. Depois avance por categorias inteiras para deixar a vitrine consistente.',
      },
      {
        question: 'Foto de fabricante é melhor que foto própria?',
        answer:
          'Para produtos de marca, a foto oficial da embalagem costuma ser a mais confiável, porque mostra exatamente o que o cliente vai receber. Fotos próprias fazem mais sentido para produtos sem EAN, artesanais, a granel ou para mostrar o produto em uso.',
      },
      {
        question: 'Como saber quantos produtos do meu catálogo estão sem foto disponível?',
        answer:
          'Exporte os EANs do seu ERP ou da plataforma da loja e faça uma consulta em lote. A análise mostra quais códigos têm imagem disponível antes de qualquer pagamento.',
      },
    ],
    relatedSlugs: ['checklist-imagens-catalogo-digital', 'auditoria-catalogo-produtos-sem-imagem'],
  },
  {
    slug: 'organizar-skus-marketplaces-ean',
    title: 'Como organizar SKUs para vender em marketplaces usando EAN',
    description:
      'Boas práticas para estruturar SKUs, códigos EAN e imagens antes de publicar produtos em marketplaces.',
    tag: 'Marketplace',
    publishedAt: '2026-08-14',
    updatedAt: '2026-08-14',
    readTime: '7 min',
    keywords: ['SKU marketplace', 'EAN marketplace', 'cadastro de SKU', 'catálogo digital'],
    sections: [
      {
        heading: 'SKU interno e EAN não são a mesma coisa',
        body: [
          'O SKU é um código interno criado pela empresa para controlar estoque, preço e operação. O EAN é um código padronizado que identifica o produto no varejo e costuma ser exigido por marketplaces.',
          'Manter os dois campos separados evita problemas em integrações, principalmente quando o mesmo produto é vendido em canais diferentes com regras comerciais distintas.',
        ],
      },
      {
        heading: 'Checklist antes de publicar em marketplace',
        body: [
          'Valide se cada SKU tem EAN correto, título claro, categoria adequada, atributos obrigatórios e imagem compatível. Produtos sem imagem ou com imagem divergente tendem a sofrer reprovação, queda de qualidade no anúncio ou baixa conversão.',
          'Também vale registrar a origem da imagem e manter um padrão de resolução para reduzir retrabalho nas próximas atualizações de catálogo.',
        ],
      },
      {
        heading: 'Como o EAN acelera enriquecimento de catálogo',
        body: [
          'Com uma lista de EANs, a equipe consegue consultar disponibilidade de imagens em lote e priorizar os produtos que já podem ser publicados. Isso reduz dependência de buscas manuais e libera tempo para revisão de preço, estoque e descrição.',
          'Esse processo é especialmente importante em operações com alta rotatividade de produtos, entrada frequente de fornecedores ou expansão para novos canais de venda.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Marketplace exige EAN em todos os produtos?',
        answer:
          'Muitos marketplaces exigem EAN, GTIN ou outro identificador válido para categorias de varejo, mas as regras variam por canal e tipo de produto.',
      },
      {
        question: 'SKU interno pode substituir EAN?',
        answer:
          'Não. O SKU organiza a operação interna da loja, enquanto o EAN identifica o item comercial de forma padronizada.',
      },
    ],
    relatedSlugs: ['ean-gtin-codigo-barras-diferencas', 'codigo-universal-do-produto-gtin-marketplaces', 'baixar-imagens-produtos-pelo-ean'],
  },
  {
    slug: 'ean-gtin-codigo-barras-diferencas',
    title: 'Código EAN e GTIN: o que é, tipos e como funciona o código de barras',
    description:
      'O que é código EAN, o que é GTIN e qual a diferença. Tipos (EAN-13, EAN-8, UPC, GTIN-14), o que significam os números, como calcular o dígito verificador e como conseguir um código oficial.',
    tag: 'Catálogo',
    publishedAt: '2026-08-14',
    updatedAt: '2026-11-24',
    readTime: '9 min',
    keywords: [
      'código EAN',
      'o que é código EAN',
      'o que é GTIN',
      'GTIN EAN',
      'código de barras EAN',
      'código GTIN',
      'código universal do produto',
      'diferença entre EAN e GTIN',
      'EAN-13',
      'GTIN-14',
    ],
    sections: [
      {
        heading: 'Resposta rápida',
        body: [
          'Código EAN é o número de 13 dígitos (às vezes 8) impresso embaixo do código de barras dos produtos. Ele identifica uma versão exata de um item: marca, sabor, tamanho e embalagem. GTIN (Global Trade Item Number) é o nome oficial da família de códigos da GS1 da qual o EAN faz parte. Na prática, EAN-13 e GTIN-13 são o mesmo número.',
          'Marketplaces chamam esse número de "código universal do produto" (Mercado Livre), "GTIN" (Shopee, Google, Amazon) ou "código de barras". Na nota fiscal eletrônica, ele vai no campo cEAN. É sempre o mesmo código.',
        ],
      },
      {
        heading: 'O que é GTIN',
        body: [
          'GTIN é o padrão global da GS1, organização sem fins lucrativos que administra os códigos de barras no mundo (no Brasil, a GS1 Brasil). O padrão tem quatro tamanhos: GTIN-8, GTIN-12, GTIN-13 e GTIN-14. Todos seguem a mesma regra de formação e o mesmo cálculo de dígito verificador.',
          'Por isso, quando um sistema pede "GTIN/EAN", ele aceita qualquer um desses tamanhos. Um GTIN mais curto pode ser escrito com zeros à esquerda até 14 dígitos sem mudar de significado: 7891910000197 e 07891910000197 são o mesmo código.',
        ],
      },
      {
        heading: 'EAN e GTIN: qual a diferença',
        body: [
          'EAN (European Article Number) é o nome antigo, de quando o padrão era europeu. Em 2005 os sistemas EAN e UPC (dos EUA) foram unificados sob o nome GTIN. O nome EAN continuou popular no Brasil, por isso você vê "código EAN" no ERP, "GTIN" no marketplace e "código de barras" na conversa com o fornecedor.',
          'Resumo: EAN-13 = GTIN-13, EAN-8 = GTIN-8, UPC-A = GTIN-12. O código de barras é o desenho de barras que o leitor do caixa lê; o EAN/GTIN é o número que esse desenho representa.',
        ],
      },
      {
        heading: 'Tipos de código: EAN-13, EAN-8, UPC e GTIN-14',
        body: [
          'EAN-13 (GTIN-13): 13 dígitos, o mais comum no varejo brasileiro. Está em quase todo produto de supermercado, farmácia e loja.',
          'EAN-8 (GTIN-8): 8 dígitos, usado em embalagens pequenas onde o EAN-13 não cabe, como chicletes, batons e esmaltes.',
          'UPC-A (GTIN-12): 12 dígitos, padrão dos EUA e Canadá. Aparece em produtos importados de lá. Para usar em sistemas brasileiros, basta acrescentar um 0 à esquerda.',
          'GTIN-14 (também chamado DUN-14): 14 dígitos, usado em caixas, fardos e outras embalagens de transporte. O primeiro dígito (indicador, de 1 a 8) diferencia a caixa da unidade. Por exemplo, a caixa com 12 unidades de um produto tem GTIN-14 diferente do EAN-13 da unidade. No cadastro de loja virtual, use o EAN da unidade vendida.',
        ],
      },
      {
        heading: 'O que significam os números do código EAN',
        body: [
          'Um EAN-13 brasileiro tem quatro partes. Os três primeiros dígitos são o prefixo da GS1 do país onde a empresa licenciou o código: 789 ou 790 no Brasil. Depois vem o número da empresa, atribuído pela GS1. Em seguida, o número do item, escolhido pela própria empresa para cada produto. O último dígito é o verificador.',
          'Atenção a um mito comum: o prefixo 789 não garante que o produto foi fabricado no Brasil. Ele só mostra que a empresa dona do código é associada à GS1 Brasil. Um produto feito na China por uma marca brasileira pode ter 789, e um produto brasileiro exportado por uma empresa estrangeira pode ter outro prefixo.',
          'Códigos que começam com 2 (de 20 a 29) são de uso interno da loja, como as etiquetas da balança do açougue e da padaria. Eles não identificam o produto fora daquela loja e não servem para marketplace.',
        ],
      },
      {
        heading: 'Como calcular o dígito verificador',
        body: [
          'O último dígito do EAN é calculado a partir dos outros. Isso permite que o leitor do caixa, o ERP e o marketplace recusem um código digitado errado. O cálculo para EAN-13:',
          '1) Pegue os 12 primeiros dígitos. 2) Multiplique os que estão em posição ímpar (1º, 3º, 5º...) por 1 e os de posição par (2º, 4º, 6º...) por 3. 3) Some tudo. 4) O dígito verificador é quanto falta para a próxima dezena (se a soma já termina em 0, ele é 0).',
          {
            label: 'Exemplo: 7891910000197',
            code: 'Dígitos:  7  8  9  1  9  1  0  0  0  0  1  9\nPesos:    1  3  1  3  1  3  1  3  1  3  1  3\nProduto:  7 24  9  3  9  3  0  0  0  0  1 27   → soma = 83\n\nPróxima dezena: 90  →  90 - 83 = 7  →  dígito verificador = 7',
          },
          'Para não fazer a conta na mão, use o verificador de código de barras da EAN Images (eanimages.com.br/verificar-codigo-de-barras). Ele confere até 500 códigos de uma vez, de graça, direto no navegador.',
        ],
      },
      {
        heading: 'Como conseguir um código EAN para o seu produto',
        body: [
          'O único caminho oficial no Brasil é se associar à GS1 Brasil. A empresa paga uma taxa de filiação e uma anuidade, que variam conforme o faturamento e a quantidade de códigos, e recebe um prefixo de empresa para numerar os próprios produtos. Os códigos ficam registrados no Cadastro Nacional de Produtos, consultado por varejistas, marketplaces e pela SEFAZ.',
          'Sites que vendem "EAN avulso" ou geram GTIN de graça entregam números que não estão registrados em nome da sua empresa. Isso pode causar recusa de anúncios e rejeição de nota fiscal. Explicamos os riscos no artigo sobre GTIN oficial vs GTIN aleatório.',
          'Quem revende produtos de outras marcas não precisa criar código: deve usar o EAN que já vem impresso na embalagem do fabricante.',
        ],
      },
      {
        heading: 'Onde o código EAN é usado no e-commerce',
        body: [
          'Marketplaces: Mercado Livre, Shopee, Amazon e Magalu usam o GTIN para agrupar anúncios do mesmo produto, preencher a ficha técnica e decidir em qual catálogo o item entra. Código errado pode jogar o produto no catálogo de outro item.',
          'Google Shopping: o Merchant Center usa o GTIN para identificar o produto e comparar ofertas. Produtos de marca sem GTIN correto podem ter alcance limitado.',
          'Nota fiscal: a NF-e tem o campo cEAN, e a SEFAZ valida GTINs com prefixo brasileiro no cadastro da GS1.',
          'Fotos e dados: o EAN é a chave mais confiável para buscar a foto e a descrição certas de um produto, porque não depende de como cada fornecedor escreve o nome. É assim que a EAN Images entrega imagens de produtos: você cola a lista de EANs e baixa as fotos já nomeadas pelo código.',
        ],
      },
      {
        heading: 'Erros comuns no cadastro',
        body: [
          'Planilha que corta o zero à esquerda (um UPC 012345678905 vira 12345678905, com 11 dígitos). Formate a coluna como texto antes de colar os códigos.',
          'Excel que mostra o EAN como 7,89191E+12. O número foi convertido para notação científica e pode perder os últimos dígitos. De novo: coluna em formato texto.',
          'Usar o GTIN-14 da caixa no anúncio da unidade, ou o EAN de uma variação (sabor, cor, tamanho) em outra.',
          'Colocar o SKU interno no campo de GTIN. SKU é o código da sua loja; GTIN é o código global do produto.',
        ],
      },
    ],
    faqs: [
      {
        question: 'O que é código EAN?',
        answer:
          'É o número, normalmente de 13 dígitos, que fica embaixo do código de barras de um produto e identifica uma versão exata dele (marca, tamanho, sabor, embalagem). No Brasil, os EANs começam com 789 ou 790.',
      },
      {
        question: 'EAN e GTIN são a mesma coisa?',
        answer:
          'Na prática, sim. GTIN é o nome oficial da família de códigos da GS1, e o EAN-13 é o GTIN-13. Sistemas que pedem GTIN aceitam o EAN impresso no produto.',
      },
      {
        question: 'O que é código universal do produto?',
        answer:
          'É o nome que o Mercado Livre e outras plataformas dão ao GTIN/EAN: o número do código de barras do fabricante. Não é o SKU da sua loja.',
      },
      {
        question: 'Qual a diferença entre GTIN-13 e GTIN-14?',
        answer:
          'O GTIN-13 (EAN-13) identifica a unidade vendida ao consumidor. O GTIN-14 identifica embalagens de transporte, como caixas e fardos, e começa com um dígito indicador.',
      },
      {
        question: 'Como saber se um código EAN é válido?',
        answer:
          'Confira o dígito verificador: ele é calculado a partir dos outros 12 dígitos. O verificador grátis da EAN Images faz a conta para até 500 códigos de uma vez.',
      },
      {
        question: 'Como conseguir código de barras para meu produto?',
        answer:
          'Associando sua empresa à GS1 Brasil, que fornece o prefixo e registra os códigos no Cadastro Nacional de Produtos. Revendedores devem usar o EAN que o fabricante já imprimiu na embalagem.',
      },
    ],
    relatedSlugs: [
      'gtin-oficial-vs-gtin-aleatorio',
      'codigo-universal-do-produto-gtin-marketplaces',
      'codigo-de-barras-produtos-importados',
      'baixar-imagens-produtos-pelo-ean',
    ],
    cta: {
      title: 'Verifique seus códigos de barras',
      text: 'Cole até 500 EANs para conferir o dígito verificador e o prefixo, e veja quais produtos já têm foto disponível.',
      href: '/verificar-codigo-de-barras',
      label: 'Verificar códigos grátis',
    },
  },
  {
    slug: 'gtin-oficial-vs-gtin-aleatorio',
    title: 'GTIN oficial vs GTIN aleatório: riscos de usar código gerado na internet',
    description:
      'Qual a diferença entre um GTIN oficial da GS1 e um código EAN gerado em site ou comprado avulso, o que acontece em marketplaces e na nota fiscal, e quando você nem precisa criar um GTIN.',
    tag: 'Catálogo',
    publishedAt: '2026-11-24',
    updatedAt: '2026-11-24',
    readTime: '6 min',
    keywords: [
      'GTIN oficial vs GTIN aleatório',
      'GTIN aleatório',
      'gerador de EAN',
      'comprar código EAN',
      'GTIN falso',
      'EAN avulso',
      'GS1 Brasil',
    ],
    sections: [
      {
        heading: 'Resposta rápida',
        body: [
          'GTIN oficial é o código emitido a partir do prefixo que a GS1 Brasil atribui à sua empresa e que fica registrado em seu nome no Cadastro Nacional de Produtos. GTIN aleatório é um número montado por um gerador on-line ou revendido por terceiros: tem 13 dígitos e o dígito verificador certo, mas não pertence à sua empresa.',
          'O aleatório passa na validação matemática, mas falha na verificação de dono. Marketplaces, o Google e a SEFAZ conseguem checar o dono do prefixo, e é aí que os problemas aparecem.',
        ],
      },
      {
        heading: 'Por que um código aleatório "parece" válido',
        body: [
          'O dígito verificador só prova que o número foi bem formado. Qualquer pessoa consegue calcular um dígito verificador correto para qualquer sequência de 12 dígitos. É exatamente o que os geradores fazem.',
          'O que um gerador não consegue fazer é registrar o código em nome da sua empresa. O prefixo que ele usa pertence a outra empresa, ou a ninguém. Muitas vezes o mesmo número já está em um produto real de outra marca.',
        ],
      },
      {
        heading: 'O que pode dar errado',
        body: [
          'Nota fiscal rejeitada: a SEFAZ confere os GTINs com prefixo brasileiro (789 e 790) no Cadastro Centralizado de GTIN da GS1 Brasil. Código que não está lá, ou que está registrado para outro produto, pode fazer a NF-e ser rejeitada.',
          'Anúncio no catálogo errado: Mercado Livre, Amazon e Shopee agrupam anúncios pelo GTIN. Se o seu número já pertence a outro produto, seu anúncio pode ser associado à ficha de outro item, perder a buy box ou ser removido por informação incorreta.',
          'Google Shopping limitado: o Merchant Center compara o GTIN com o prefixo da marca. Divergência entre marca e dono do prefixo pode gerar avisos e limitar o alcance do produto.',
          'Problema com grandes varejistas: redes de supermercado e farmácia costumam exigir GTIN oficial no cadastro de fornecedores e podem recusar o produto.',
          'Retrabalho: trocar o código depois exige mexer em embalagem, cadastro, anúncios, etiquetas e histórico de vendas.',
        ],
      },
      {
        heading: 'E os códigos vendidos "avulsos"?',
        body: [
          'Alguns sites vendem EANs avulsos tirados de prefixos antigos, comprados antes das regras atuais. O código pode até ser único, mas fica registrado em nome de outra empresa, não da sua marca. Para quem vende só em loja própria pode passar despercebido. Para marketplace, Google Shopping e nota fiscal, o risco é o mesmo do código aleatório.',
        ],
      },
      {
        heading: 'Quando você não precisa criar um GTIN',
        body: [
          'Revendedor: se você revende produtos de outras marcas, use o EAN que o fabricante imprimiu na embalagem. Criar um código novo para um produto que já tem GTIN é erro, mesmo que seja oficial.',
          'Produto sem código: artesanato, produtos feitos sob encomenda, peças usadas e kits montados pela loja normalmente podem ser anunciados sem GTIN. Mercado Livre e Shopee têm a opção de informar que o produto não tem código, e na NF-e o campo cEAN aceita "SEM GTIN".',
          'Marca própria que vai crescer: se você fabrica ou manda fabricar com a sua marca e quer vender em marketplace e varejo, o caminho é se associar à GS1 Brasil.',
        ],
      },
      {
        heading: 'Como conferir um código antes de usar',
        body: [
          'Primeiro, confira se o número é bem formado no verificador de código de barras da EAN Images (grátis, até 500 códigos). Depois, consulte o dono do código no Verified by GS1 ou no Cadastro Nacional de Produtos da GS1 Brasil. Se a empresa que aparece não é a sua nem a do fabricante, não use o código.',
        ],
      },
    ],
    faqs: [
      {
        question: 'GTIN gerado na internet funciona?',
        answer:
          'Ele passa na validação do dígito verificador, mas não está registrado em nome da sua empresa. Pode causar rejeição de NF-e, anúncios no catálogo errado e problemas no Google Shopping.',
      },
      {
        question: 'Posso comprar código EAN avulso?',
        answer:
          'Existem vendedores, mas o código continua registrado em nome de outra empresa. O único GTIN em nome da sua marca é o emitido a partir de um prefixo da GS1 Brasil.',
      },
      {
        question: 'Preciso de GTIN para vender no Mercado Livre ou na Shopee?',
        answer:
          'Para produtos de marca que têm código de barras, sim: informe o GTIN do fabricante. Produtos sem código, como artesanato ou kits próprios, podem ser anunciados com a opção de produto sem GTIN.',
      },
      {
        question: 'Revendedor precisa se associar à GS1?',
        answer:
          'Não para os produtos que revende: basta usar o EAN impresso na embalagem pelo fabricante. A associação é necessária para quem cria produtos com marca própria.',
      },
    ],
    relatedSlugs: [
      'ean-gtin-codigo-barras-diferencas',
      'codigo-universal-do-produto-gtin-marketplaces',
      'imagens-de-produtos-mercado-livre-shopee',
    ],
    cta: {
      title: 'Confira seus GTINs em segundos',
      text: 'Cole os códigos e veja na hora quais têm dígito verificador errado ou tamanho inválido.',
      href: '/verificar-codigo-de-barras',
      label: 'Abrir o verificador grátis',
    },
  },
  {
    slug: 'codigo-universal-do-produto-gtin-marketplaces',
    title: 'Código universal do produto (GTIN): o que é e como preencher no Mercado Livre e na Shopee',
    description:
      'O que é o código universal do produto pedido pelo Mercado Livre, o GTIN da Shopee e da Amazon, onde encontrar o número, o que fazer quando o produto não tem código e os erros que derrubam anúncios.',
    tag: 'Marketplaces',
    publishedAt: '2026-11-24',
    updatedAt: '2026-11-24',
    readTime: '6 min',
    keywords: [
      'código universal do produto',
      'código universal de produto Mercado Livre',
      'o que é GTIN Shopee',
      'GTIN Shopee',
      'GTIN Mercado Livre',
      'produto sem GTIN',
      'código de barras marketplace',
    ],
    sections: [
      {
        heading: 'Resposta rápida',
        body: [
          'Código universal do produto é o GTIN, o mesmo número do código de barras (EAN) impresso na embalagem pelo fabricante. O Mercado Livre usa o nome "código universal de produto"; a Shopee, a Amazon e o Google chamam de GTIN; ERPs costumam chamar de EAN. É sempre o mesmo número, normalmente com 13 dígitos e começando com 789 ou 790 em produtos registrados no Brasil.',
        ],
      },
      {
        heading: 'Onde encontrar o código universal do produto',
        body: [
          'Na embalagem: é o número embaixo das barras. Ignore códigos internos, lote, validade e o código de barras da etiqueta de preço da loja.',
          'Na nota fiscal de compra: o campo cEAN (ou "GTIN") da NF-e do fornecedor traz o código da unidade. Se aparecer "SEM GTIN", o fornecedor não informou.',
          'No cadastro do fornecedor ou distribuidor: a planilha de produtos normalmente tem a coluna EAN.',
          'Cuidado com a caixa: o código impresso na caixa de transporte (GTIN-14 ou DUN-14) é diferente do código da unidade. No anúncio, use o da unidade que o cliente recebe.',
        ],
      },
      {
        heading: 'Por que os marketplaces pedem o GTIN',
        body: [
          'O GTIN diz ao marketplace exatamente qual produto você está vendendo. Com ele, a plataforma junta seu anúncio ao catálogo do produto, preenche a ficha técnica, mostra seu preço ao lado dos concorrentes e evita anúncios duplicados.',
          'Para o vendedor, isso costuma significar mais visibilidade: produtos com GTIN correto entram no catálogo e aparecem em buscas e comparações onde anúncios soltos não aparecem.',
        ],
      },
      {
        heading: 'No Mercado Livre',
        body: [
          'Ao criar o anúncio, o Mercado Livre pede o "código universal de produto". Com o código certo, ele sugere a ficha do catálogo já preenchida. Se o produto realmente não tem código (artesanato, produto feito por você, kit montado pela loja), existe a opção de informar que ele não tem código universal, com o motivo.',
          'Evite marcar "não tem código" para produtos de marca que têm EAN na embalagem. A plataforma pode pedir correção ou restringir o anúncio.',
        ],
      },
      {
        heading: 'Na Shopee',
        body: [
          'Na Shopee, o campo se chama GTIN e aparece no cadastro do produto e de cada variação. Cada variação (cor, tamanho, sabor) que tem código próprio deve receber o seu GTIN. Produtos sem código podem ser cadastrados com a opção de produto sem GTIN.',
          'Vendedores que emitem nota pela Shopee ou por integração com ERP precisam do GTIN certo também para a NF-e, que valida códigos brasileiros no cadastro da GS1.',
        ],
      },
      {
        heading: 'Erros que derrubam anúncios',
        body: [
          'Usar SKU interno, código do fornecedor ou número de lote no campo GTIN.',
          'Colocar o mesmo GTIN em variações diferentes, ou o GTIN de uma variação em outra.',
          'Usar código gerado na internet ou comprado avulso. Veja os riscos em GTIN oficial vs GTIN aleatório.',
          'Código com dígito a menos por causa da planilha (zero à esquerda cortado ou notação científica no Excel). Confira a lista no verificador de código de barras antes de subir em massa.',
        ],
      },
      {
        heading: 'Do GTIN à foto do anúncio',
        body: [
          'Com a lista de GTINs em mãos, você também resolve as fotos. Na EAN Images, você cola os códigos, vê de graça quais têm imagem e baixa os arquivos já nomeados pelo EAN, prontos para subir em massa no Mercado Livre, na Shopee ou na Amazon.',
        ],
      },
    ],
    faqs: [
      {
        question: 'O que é código universal do produto no Mercado Livre?',
        answer:
          'É o GTIN/EAN do produto, o número do código de barras impresso na embalagem pelo fabricante. Não é o SKU da sua loja.',
      },
      {
        question: 'O que é GTIN na Shopee?',
        answer:
          'É o código de barras global do produto (EAN-13, EAN-8, UPC ou GTIN-14). A Shopee usa o GTIN para identificar o produto e para dados da nota fiscal.',
      },
      {
        question: 'E se o meu produto não tem código de barras?',
        answer:
          'Produtos sem código, como artesanato ou kits montados pela loja, podem ser anunciados com a opção de produto sem GTIN. Se você tem marca própria e quer escalar, o caminho é se associar à GS1 Brasil.',
      },
      {
        question: 'Posso usar o mesmo GTIN em dois anúncios?',
        answer:
          'Pode ter mais de um anúncio do mesmo produto, mas cada variação diferente (cor, tamanho, sabor) tem seu próprio GTIN. Repetir o código em variações diferentes é erro de cadastro.',
      },
    ],
    relatedSlugs: [
      'ean-gtin-codigo-barras-diferencas',
      'imagens-de-produtos-mercado-livre-shopee',
      'organizar-skus-marketplaces-ean',
      'gtin-oficial-vs-gtin-aleatorio',
    ],
  },
  {
    slug: 'codigo-de-barras-produtos-importados',
    title: 'Código de barras de produtos importados: precisa de EAN brasileiro?',
    description:
      'Produto importado pode usar o código de barras de origem? Quando é preciso um EAN brasileiro, o que fazer com UPC de 12 dígitos e produtos sem código, e como cadastrar importados em marketplaces.',
    tag: 'Catálogo',
    publishedAt: '2026-11-24',
    updatedAt: '2026-11-24',
    readTime: '5 min',
    keywords: [
      'código de barras produtos importados',
      'EAN produto importado',
      'GTIN produto importado',
      'UPC para EAN',
      'código de barras importado',
    ],
    sections: [
      {
        heading: 'Resposta rápida',
        body: [
          'Não precisa trocar. O GTIN é global: um produto importado com código de barras de origem (EAN de outro país ou UPC dos EUA) pode ser vendido no Brasil, anunciado em marketplace e informado na NF-e com esse mesmo código. Você só precisa de um EAN brasileiro quando a marca do produto é sua, como em importação com marca própria (private label), ou quando o produto chega sem código nenhum.',
        ],
      },
      {
        heading: 'Por que o código de origem vale no Brasil',
        body: [
          'Todas as organizações GS1 do mundo usam o mesmo padrão. O prefixo (por exemplo 690 a 699 na China, 450 a 459 e 490 a 499 no Japão, 000 a 139 nos EUA) só indica onde a empresa dona do código se registrou. Não é um código "do país", e não precisa ser convertido.',
          'Um produto de marca estrangeira com código de origem continua identificado pelo mesmo GTIN no Mercado Livre, na Amazon, no Google Shopping e em qualquer ERP.',
        ],
      },
      {
        heading: 'UPC de 12 dígitos: o que fazer',
        body: [
          'Produtos dos EUA e do Canadá costumam ter UPC-A, com 12 dígitos. Ele é um GTIN-12 válido. Se o seu sistema só aceita 13 dígitos, acrescente um 0 à esquerda: 012345678905 vira 0012345678905. O dígito verificador continua o mesmo.',
          'Na planilha, formate a coluna como texto. Se ela for numérica, o Excel apaga o zero inicial e o código fica inválido.',
        ],
      },
      {
        heading: 'Quando o importador precisa de código próprio',
        body: [
          'Marca própria: se você manda fabricar na China (ou em qualquer lugar) com a sua marca, os códigos devem ser da sua empresa. O fabricante não deve usar o prefixo dele, e um código gerado na internet traz os riscos de GTIN aleatório. Associe a empresa à GS1 Brasil e imprima o código na embalagem antes do embarque.',
          'Produto sem código: algumas mercadorias chegam sem código de barras. Se forem revendidas em varejo ou marketplace como produto de marca, o dono da marca deve providenciar o GTIN. Para itens genéricos, os marketplaces costumam aceitar o anúncio sem GTIN.',
          'Kits e combos montados no Brasil: um kit novo, montado pelo importador, é um item novo e precisa de GTIN próprio se for vendido como produto de catálogo.',
        ],
      },
      {
        heading: 'Cuidados no cadastro de importados',
        body: [
          'Confira os códigos da invoice ou da lista do fornecedor no verificador de código de barras antes de cadastrar. Erros de digitação são comuns em listas montadas à mão.',
          'Não confunda o código da unidade com o da caixa master (GTIN-14). Anuncie com o código da unidade.',
          'Para fotos, o código de origem também funciona como chave: busque pelo EAN ou UPC na EAN Images para ver se há imagem disponível antes de contratar fotografia.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Produto importado precisa de código de barras brasileiro?',
        answer:
          'Não. O código de barras de origem é um GTIN global e vale no Brasil. Só é preciso código próprio quando a marca é sua (private label) ou quando o produto não tem código.',
      },
      {
        question: 'Posso usar UPC no Mercado Livre e na NF-e?',
        answer:
          'Sim. O UPC-A é um GTIN-12. Se o sistema exigir 13 dígitos, acrescente um zero à esquerda.',
      },
      {
        question: 'O fabricante chinês pode colocar o código dele no meu produto?',
        answer:
          'Para produto com a sua marca, não é o recomendado: o código ficaria registrado para outra empresa. O ideal é usar GTINs do prefixo da sua empresa na GS1 Brasil.',
      },
    ],
    relatedSlugs: [
      'ean-gtin-codigo-barras-diferencas',
      'gtin-oficial-vs-gtin-aleatorio',
      'codigo-universal-do-produto-gtin-marketplaces',
    ],
  },
  {
    slug: 'checklist-imagens-catalogo-digital',
    title: 'Checklist de imagens para catálogo digital de produtos',
    description:
      'Checklist prático para revisar fotos de produtos antes de publicar em loja virtual, marketplace ou catálogo B2B: produto certo, qualidade, arquivo, nome e controle.',
    tag: 'Operação',
    publishedAt: '2026-08-14',
    updatedAt: '2026-12-08',
    readTime: '9 min',
    keywords: [
      'checklist de imagens',
      'catálogo digital',
      'cadastro de produtos',
      'imagem para marketplace',
      'padrão de foto de produto',
    ],
    sections: [
      {
        heading: 'Para que serve um checklist de imagens',
        body: [
          'Quem cuida de cadastro sabe que o erro raramente é a falta de vontade. É o volume. Com centenas de produtos entrando por mês, cada pessoa da equipe acaba conferindo a foto de um jeito diferente, e o que passa batido só aparece quando o cliente reclama.',
          'Um checklist resolve isso porque transforma "a foto está boa?" em perguntas objetivas que qualquer pessoa responde igual. Abaixo está o checklist que usamos como referência, dividido em cinco blocos. Use como está ou adapte às regras do seu canal de venda.',
        ],
      },
      {
        heading: '1. O produto é o certo?',
        body: [
          'Essa é a parte mais importante e a que mais falha. Uma foto linda do produto errado é pior do que nenhuma foto.',
          'O EAN da foto bate com o EAN do cadastro. Sempre que possível, confira pelo código e não pelo nome.',
          'A variação está correta: sabor, cor, fragrância, voltagem, tamanho, volume ou peso visíveis na embalagem são os mesmos do anúncio.',
          'Unidade, kit e fardo não estão trocados. Se o anúncio é de uma unidade, a foto mostra uma unidade.',
          'A embalagem é a atual. Se a marca mudou o rótulo, a foto antiga deve ser substituída.',
          'Não é refil no lugar do produto completo (nem o contrário).',
          'Se o EAN que você tem em mãos parece estranho, com dígitos a menos ou começando com 2, vale passar no [verificador de código de barras](/verificar-codigo-de-barras) antes de seguir. Códigos que começam com 2 normalmente são internos da loja (de balança ou etiqueta própria) e não terão foto de fabricante.',
        ],
      },
      {
        heading: '2. A qualidade é suficiente?',
        body: [
          'Nitidez: o texto principal do rótulo dá para ler quando a imagem é ampliada.',
          'Resolução: a imagem tem tamanho para o zoom da sua plataforma. Como referência, a maioria dos marketplaces trabalha bem com imagens a partir de 1000 pixels no lado maior.',
          'Enquadramento: o produto ocupa a maior parte da imagem, sem cortar tampa, rótulo ou base.',
          'Fundo: neutro, de preferência branco, sem objetos que confundam o que está à venda. Para a foto principal de marketplace, fundo branco costuma ser exigência.',
          'Sem marca d’água, logotipo de outra loja, preço, selo de promoção ou texto sobreposto na foto principal. Marketplaces e o Google Shopping costumam reprovar esse tipo de imagem.',
          'Sem distorção: a proporção do produto não foi esticada para caber no quadro.',
        ],
      },
      {
        heading: '3. O arquivo está pronto para publicar?',
        body: [
          'Formato aceito pelo canal: JPG e PNG funcionam em praticamente todos; WebP é ótimo para o seu próprio site, mas confira se o marketplace aceita.',
          'Peso razoável. Arquivos muito pesados deixam a página lenta, principalmente no celular. Para o site próprio, vale comprimir sem perder nitidez.',
          'Proporção padronizada por categoria. Se uma categoria usa imagem quadrada, todas usam. Isso deixa a vitrine alinhada.',
          'A imagem abre por um link público, sem login. Feeds de produto e marketplaces precisam conseguir baixar a foto sozinhos.',
        ],
      },
      {
        heading: '4. O nome e o texto ajudam a encontrar?',
        body: [
          'Nome do arquivo com chave estável, de preferência o EAN (7891234567890.jpg) ou o SKU. Nada de IMG_4032.jpg. O nome pelo EAN facilita subir em lote, auditar e trocar a foto depois.',
          'Texto alternativo (alt) descritivo: marca, tipo de produto e variação, como "Sabonete líquido Marca X erva-doce 250 ml". Sem repetir palavra-chave à toa.',
          'Fotos adicionais, quando houver, mostram informação útil: verso com tabela nutricional, lateral com modo de uso, detalhe do material.',
          'Esses cuidados também contam para o Google. O guia de [SEO para imagens de produtos](/blog/seo-para-imagens-de-produtos) explica cada ponto em mais detalhe.',
        ],
      },
      {
        heading: '5. Existe controle depois de publicar?',
        body: [
          'Uma planilha (ou campo no ERP) com o status da imagem de cada produto: sem foto, foto pendente de revisão, foto aprovada.',
          'Origem da imagem registrada: fabricante, fornecedor, banco de imagens por EAN ou produção própria. Isso evita dúvida sobre direito de uso mais tarde.',
          'Data da última revisão, para saber quando conferir de novo.',
          'Responsável pela aprovação, para a equipe saber a quem perguntar.',
          'Revisão periódica programada, principalmente depois de troca de fornecedor, migração de sistema ou entrada em novo marketplace.',
        ],
      },
      {
        heading: 'Como aplicar o checklist em um catálogo grande',
        body: [
          'Ninguém vai conferir 5 mil produtos foto por foto, e não precisa. Comece separando o catálogo em três grupos: produtos sem imagem, produtos com imagem suspeita e produtos com imagem já aprovada. O primeiro grupo se resolve em lote. Exporte os EANs, consulte quais têm imagem disponível e baixe tudo de uma vez, já com os arquivos nomeados pelo código.',
          'Uma dica prática para a consulta em lote: exporte a planilha com a coluna de EAN formatada como texto. O Excel costuma transformar códigos longos em notação científica (7,89123E+12) ou cortar o zero à esquerda de códigos de 12 dígitos, e aí o código deixa de ser reconhecido.',
          'O segundo grupo, o das fotos suspeitas, é onde o checklist mais ajuda. Aplique os blocos 1 e 2 por categoria, começando pelas que mais vendem. O método completo está no guia de [auditoria de catálogo](/blog/auditoria-catalogo-produtos-sem-imagem), e o passo a passo de download está em [como baixar imagens de produtos pelo EAN](/blog/baixar-imagens-produtos-pelo-ean).',
        ],
      },
    ],
    faqs: [
      {
        question: 'O checklist deve ser feito antes ou depois da publicação?',
        answer:
          'O ideal é antes. Mas catálogos grandes também precisam de revisões periódicas para pegar produtos sem foto, embalagem desatualizada ou variação trocada que entraram ao longo do tempo.',
      },
      {
        question: 'Como nomear arquivos de imagem de produto?',
        answer:
          'Use uma chave estável, como o EAN ou o SKU, por exemplo 7891234567890.jpg. Para mais de uma foto do mesmo produto, acrescente um sufixo: 7891234567890-2.jpg.',
      },
      {
        question: 'Qual o tamanho ideal de imagem para marketplace?',
        answer:
          'Cada canal tem sua regra, mas imagens a partir de 1000 pixels no lado maior, com fundo branco na foto principal e sem texto sobreposto, são aceitas pela maioria dos marketplaces e permitem zoom.',
      },
      {
        question: 'Por que meu EAN não é reconhecido na planilha?',
        answer:
          'Na maioria das vezes, o Excel converteu o código para notação científica ou removeu o zero à esquerda. Formate a coluna como texto antes de colar ou exportar os códigos.',
      },
    ],
    relatedSlugs: ['baixar-imagens-produtos-pelo-ean', 'imagens-produto-conversao-ecommerce'],
  },
  {
    slug: 'seo-para-imagens-de-produtos',
    title: 'SEO para imagens de produtos: como preparar fotos para buscadores',
    description:
      'Guia prático de SEO para fotos de produto: nome do arquivo, texto alternativo, formato, peso, lazy loading, dados estruturados e sitemap de imagens.',
    tag: 'SEO',
    publishedAt: '2026-09-14',
    updatedAt: '2026-12-08',
    readTime: '10 min',
    keywords: [
      'SEO para imagens',
      'imagem de produto SEO',
      'alt text produto',
      'Google Imagens e-commerce',
      'otimizar imagens loja virtual',
    ],
    sections: [
      {
        heading: 'Como o Google entende uma imagem de produto',
        body: [
          'O Google não "olha" a foto como uma pessoa. Ele junta vários sinais para entender o que a imagem mostra e quando vale exibi-la: o texto da página em volta, o título, o texto alternativo, o nome do arquivo, os dados estruturados do produto e os links que apontam para a página.',
          'Isso tem uma consequência prática: a melhor foto do mundo rende pouco em uma página vazia. E uma foto correta, ligada ao EAN, em uma página com nome, marca, variação e descrição consistentes rende muito, tanto no Google Imagens quanto nos resultados de produto e na aba Shopping.',
          'Os pontos abaixo seguem as recomendações públicas do Google para imagens e foram organizados na ordem em que costumam fazer mais diferença em lojas virtuais. Eles valem também para as respostas com IA, que usam o mesmo índice. O artigo sobre [GEO e SEO para e-commerce](/blog/geo-seo-ia-generativa-ecommerce) explica essa relação.',
        ],
      },
      {
        heading: '1. Use a tag de imagem de verdade',
        body: [
          'O Google encontra imagens no atributo src da tag img (ou dentro de picture). Imagens colocadas como fundo via CSS não são indexadas como imagem. Muitos temas de loja usam background-image no carrossel da página de produto. Se for o seu caso, a foto principal precisa estar também em uma tag img.',
          'A imagem também precisa estar liberada no robots.txt. Parece óbvio, mas é comum bloquear a pasta de mídia ou o domínio da CDN sem perceber, e aí nenhuma foto do catálogo aparece no Google Imagens.',
        ],
      },
      {
        heading: '2. Texto alternativo que descreve o produto',
        body: [
          'O texto alternativo (alt) é o que o Google mais usa para entender a foto, além de ser lido por leitores de tela. Ele deve descrever o que aparece na imagem, de forma objetiva.',
          'Ruim: alt="produto" ou alt="sabonete sabonete barato sabonete líquido promoção".',
          'Bom: alt="Sabonete líquido Marca X erva-doce 250 ml".',
          'Inclua marca, tipo de produto e a variação visível (sabor, cor, volume). Não repita palavras-chave e não descreva o que não aparece na foto. Em fotos adicionais, descreva o que aquela foto mostra de diferente: "verso com tabela nutricional", "frasco aberto mostrando a válvula".',
          'Em catálogos grandes, o alt pode ser gerado a partir do cadastro (marca + nome + variação). Só confira se o cadastro está limpo, senão o erro do cadastro vira erro de SEO.',
        ],
      },
      {
        heading: '3. Nome de arquivo descritivo ou pelo EAN',
        body: [
          'O nome do arquivo é um sinal fraco para o Google, mas ajuda, e ajuda muito na organização. Evite IMG_0042.jpg. Duas boas opções: um nome descritivo (sabonete-liquido-marca-x-erva-doce-250ml.jpg) ou o próprio EAN (7891234567890.jpg).',
          'O nome pelo EAN vence em operação: você sabe exatamente qual produto é cada arquivo, consegue subir fotos em lote e auditar o catálogo cruzando planilhas. Muitas plataformas renomeiam o arquivo ao publicar de qualquer forma. Nesse caso, o que fica valendo para o Google é o alt e o contexto da página.',
        ],
      },
      {
        heading: '4. Formato, tamanho e velocidade',
        body: [
          'Página lenta perde visitante e perde posição. As imagens costumam ser o item mais pesado de uma página de produto, então é aí que está o maior ganho.',
          'Formato: WebP e AVIF geram arquivos bem menores que JPG com a mesma qualidade e são aceitos pelos navegadores atuais. JPG continua sendo a opção segura para feeds e marketplaces.',
          'Tamanhos responsivos: use srcset para entregar uma imagem menor no celular e a grande só em telas grandes. Não faz sentido baixar uma foto de 2000 pixels para exibir em um quadro de 360.',
          'Lazy loading: carregue sob demanda (loading="lazy") as imagens que ficam abaixo da primeira dobra, como galerias, produtos relacionados e avaliações. Mas não use lazy loading na foto principal do produto. Ela é normalmente o maior elemento da tela, e atrasá-la piora o LCP, uma das métricas de experiência que o Google acompanha.',
          'Dimensões declaradas: informe largura e altura (ou a proporção) para o layout não pular enquanto a imagem carrega.',
        ],
      },
      {
        heading: '5. Dados estruturados de produto',
        body: [
          'A marcação Product do schema.org diz ao Google, em formato de dados, qual é o produto, a imagem, o preço, a disponibilidade e o identificador. Para produtos com código de barras, informe o GTIN no campo gtin13 (ou gtin, que aceita qualquer tamanho). É o mesmo número do EAN.',
          'Isso ajuda a página a se qualificar para resultados com preço e disponibilidade e conecta sua oferta ao produto certo, sem confusão com variações parecidas. A imagem informada no campo image deve ser a mesma que aparece na página.',
        ],
      },
      {
        heading: '6. Sitemap de imagens e acesso público',
        body: [
          'Se a sua plataforma carrega as fotos via JavaScript ou de um domínio de CDN, vale incluir as imagens no sitemap (extensão image:image) para ajudar o Google a descobri-las. Muitas plataformas de e-commerce já fazem isso sozinhas, então confira antes de criar outro.',
          'A URL da imagem precisa ser estável. Se o endereço muda a cada deploy ou expira depois de algumas horas, o Google perde a referência e precisa redescobrir tudo.',
        ],
      },
      {
        heading: 'Checklist rápido de SEO para fotos de produto',
        body: [
          'Foto principal em tag img, liberada no robots.txt e sem lazy loading.',
          'Alt com marca, tipo e variação; fotos extras com alt próprio.',
          'Arquivo nomeado pelo EAN ou de forma descritiva.',
          'WebP ou AVIF no site, com srcset e largura/altura declaradas.',
          'Dados estruturados Product com image e gtin13 preenchidos.',
          'Imagem correta para o EAN cadastrado. Nenhuma técnica de SEO compensa foto do produto errado. Para revisar isso em lote, use o [checklist de imagens para catálogo](/blog/checklist-imagens-catalogo-digital).',
          'Se você também anuncia no Google Shopping, os mesmos cuidados valem para o feed. Veja o guia de [EAN, imagens e dados para Google Shopping](/blog/dados-produto-google-shopping-ean).',
        ],
      },
    ],
    faqs: [
      {
        question: 'Preciso repetir a palavra-chave no alt text?',
        answer:
          'Não. O alt deve descrever a imagem de forma útil. Repetir palavras-chave não ajuda e pode ser visto como spam. Marca, tipo de produto e variação já bastam.',
      },
      {
        question: 'O nome do arquivo com EAN ajuda no SEO?',
        answer:
          'Ajuda pouco no ranking e muito na organização. O Google dá mais peso ao alt, ao texto da página e aos dados estruturados. O nome pelo EAN facilita subir fotos em lote e auditar o catálogo.',
      },
      {
        question: 'Posso usar lazy loading em todas as imagens?',
        answer:
          'Não na foto principal do produto. Ela costuma ser o maior elemento visível ao abrir a página, e carregá-la com atraso piora o LCP. Use lazy loading só nas imagens abaixo da primeira dobra.',
      },
      {
        question: 'WebP é aceito pelo Google?',
        answer:
          'Sim. O Google indexa imagens WebP e AVIF normalmente. Para feeds de marketplaces e Merchant Center, confira o formato aceito por cada canal; JPG e PNG são os mais compatíveis.',
      },
    ],
    relatedSlugs: ['dados-produto-google-shopping-ean', 'checklist-imagens-catalogo-digital'],
  },
  {
    slug: 'auditoria-catalogo-produtos-sem-imagem',
    title: 'Como auditar produtos sem imagem no catálogo',
    description:
      'Método passo a passo para encontrar produtos sem foto ou com foto errada, limpar os EANs da planilha, priorizar a correção e manter o catálogo em dia.',
    tag: 'Operação',
    publishedAt: '2026-09-14',
    updatedAt: '2026-12-08',
    readTime: '10 min',
    keywords: [
      'produtos sem imagem',
      'auditoria de catálogo',
      'enriquecimento de catálogo',
      'SKU sem foto',
      'planilha de EAN',
    ],
    sections: [
      {
        heading: 'O que a auditoria precisa responder',
        body: [
          'Uma auditoria de imagens não é "olhar o catálogo e ver o que está feio". É responder três perguntas com números: quantos produtos estão sem foto, quantos têm foto que precisa ser revista, e quanto disso dá para resolver em lote. Com essas respostas, você consegue estimar prazo e custo e explicar o plano para quem decide.',
          'O método abaixo funciona para catálogos de algumas centenas a dezenas de milhares de produtos. Ele usa o EAN como chave, porque é o único identificador que é igual no seu ERP, na nota do fornecedor, no marketplace e na embalagem.',
        ],
      },
      {
        heading: 'Passo 1: exporte o catálogo do jeito certo',
        body: [
          'Exporte do ERP ou da plataforma da loja uma planilha com, no mínimo: SKU, EAN, nome, categoria, status (ativo/inativo), estoque e se o produto tem imagem. Se der, inclua vendas dos últimos 90 dias. Vai ser útil para priorizar.',
          'Antes de abrir no Excel, formate a coluna de EAN como texto. Esse cuidado evita os dois problemas mais comuns: o Excel transformar 7891234567890 em 7,89123E+12 e cortar o zero à esquerda de códigos UPC de 12 dígitos. Os dois fazem o código deixar de bater com qualquer base.',
        ],
      },
      {
        heading: 'Passo 2: limpe os EANs antes de consultar',
        body: [
          'Os problemas abaixo aparecem com muita frequência no campo de EAN. Separe-os antes de consultar imagens, porque nenhum serviço vai encontrar foto para um código inválido:',
          'Campo vazio ou com zeros (0000000000000). Produto cadastrado sem código. Vai para saneamento com o fornecedor.',
          'Código com dígito verificador errado. Geralmente erro de digitação. O último dígito do EAN é calculado a partir dos outros, então dá para detectar automaticamente. Teste os suspeitos no [verificador de código de barras](/verificar-codigo-de-barras).',
          'Código interno começando com 2. Produtos de balança, de etiqueta própria ou de fabricação da loja usam essa faixa. Não existe foto de fabricante para eles. Vão direto para produção própria.',
          'O mesmo EAN em vários SKUs. Pode ser kit cadastrado com o código da unidade, ou duplicidade de cadastro. Precisa de revisão manual.',
          'Código de caixa (DUN-14, 14 dígitos) no lugar do código da unidade. Funciona para logística, mas a foto encontrada pode ser da caixa fechada.',
          'Cuidado também com planilhas que têm muitas colunas além do EAN, como quantidade, preço e descrição. Ao colar tudo de uma vez em uma ferramenta de consulta, os números dessas colunas podem ser contados como códigos. Envie só a coluna de EAN, ou use uma ferramenta que identifique a coluna sozinha.',
        ],
      },
      {
        heading: 'Passo 3: descubra o que já dá para resolver em lote',
        body: [
          'Com a lista limpa, faça uma consulta em lote dos EANs dos produtos sem imagem. Na EAN Images, por exemplo, você envia a planilha e vê quantos códigos têm imagem disponível antes de pagar qualquer coisa. Isso já dá o primeiro número da auditoria: quantos produtos saem do "sem foto" de uma vez.',
          'O que não for encontrado não é necessariamente erro. Pode ser produto novo, regional, importado sem cadastro nacional ou de marca própria. Para importados, o artigo sobre [código de barras de produtos importados](/blog/codigo-de-barras-produtos-importados) explica o que esperar.',
        ],
      },
      {
        heading: 'Passo 4: classifique tudo em grupos de ação',
        body: [
          'Ao final dos passos anteriores, cada produto cai em um grupo, e cada grupo tem uma ação diferente:',
          'Sem foto, com imagem disponível pelo EAN: baixar em lote e subir. É o grupo mais barato e rápido de resolver.',
          'Sem foto e sem imagem disponível: pedir ao fornecedor ou fotografar. Priorize pelos critérios do passo 5.',
          'EAN inválido ou vazio: saneamento do cadastro antes de qualquer coisa.',
          'Com foto, mas suspeita: embalagem antiga, variação trocada, foto genérica, marca d’água. Revisar com o [checklist de imagens](/blog/checklist-imagens-catalogo-digital).',
          'Com foto aprovada: só entra na próxima revisão periódica.',
          'Uma coluna "grupo" na planilha já basta. Com ela, você filtra, conta e acompanha a evolução semana a semana.',
        ],
      },
      {
        heading: 'Passo 5: priorize pelo impacto comercial',
        body: [
          'Dentro de cada grupo, a ordem de correção deve seguir o dinheiro: produtos com venda recorrente, com tráfego alto, em campanha ativa, com estoque alto parado ou com margem maior vêm primeiro.',
          'Uma forma simples de ordenar é multiplicar as vendas dos últimos 90 dias pela margem e corrigir de cima para baixo. Não precisa ser perfeito. Precisa evitar que a equipe passe uma semana fotografando produto que vende uma unidade por mês enquanto o campeão de vendas segue sem foto.',
          'O artigo sobre [como imagens impactam a conversão](/blog/imagens-produto-conversao-ecommerce) mostra quais erros de imagem costumam custar mais e ajuda a justificar a prioridade.',
        ],
      },
      {
        heading: 'Passo 6: transforme em rotina',
        body: [
          'A auditoria inicial resolve o acúmulo. Para não voltar ao mesmo ponto, crie uma regra de entrada: produto novo só é ativado com EAN válido e foto aprovada. E programe uma revisão periódica, mensal para catálogos que mudam muito e trimestral para os mais estáveis.',
          'Registre a origem de cada imagem (fabricante, banco de imagens por EAN, produção própria), a data da revisão e quem aprovou. Esse histórico evita que uma foto antiga volte em uma migração de sistema ou integração com marketplace, e responde rápido a qualquer dúvida sobre direito de uso.',
          'Momentos que pedem auditoria extra: entrada de fornecedor novo, migração de ERP ou de plataforma, entrada em um novo marketplace e troca de embalagem de marcas importantes.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Com que frequência devo auditar imagens do catálogo?',
        answer:
          'Mensalmente para catálogos que recebem muitos produtos novos e trimestralmente para os mais estáveis. Faça também uma auditoria extra depois de migração de sistema, troca de fornecedor ou entrada em novo marketplace.',
      },
      {
        question: 'O que fazer quando não encontro imagem pelo EAN?',
        answer:
          'Primeiro confirme se o EAN é válido e se não é um código interno (começando com 2) ou de caixa (14 dígitos). Se o código estiver certo, peça a imagem ao fornecedor ou produza a foto. Produtos novos, regionais e de marca própria costumam cair nesse grupo.',
      },
      {
        question: 'Por que a ferramenta diz que enviei mais códigos do que tenho?',
        answer:
          'Normalmente a planilha tinha outras colunas, como quantidade, preço ou descrição, e os valores delas foram lidos como códigos. Envie apenas a coluna de EAN ou uma planilha em que essa coluna seja fácil de identificar.',
      },
      {
        question: 'Vale a pena auditar produtos inativos?',
        answer:
          'Só se houver plano de reativá-los. Concentre o esforço nos ativos com estoque. Os inativos podem entrar na regra de entrada: só voltam ao ar com EAN válido e foto aprovada.',
      },
    ],
    relatedSlugs: ['baixar-imagens-produtos-pelo-ean', 'checklist-imagens-catalogo-digital'],
  },
  {
    slug: 'dados-produto-google-shopping-ean',
    title: 'EAN, imagens e dados de produto para Google Shopping',
    description:
      'Como preencher GTIN/EAN, marca e imagem no feed do Merchant Center, os motivos de reprovação mais comuns e um checklist para o feed não perder alcance.',
    tag: 'Shopping',
    publishedAt: '2026-09-14',
    updatedAt: '2026-12-08',
    readTime: '10 min',
    keywords: [
      'Google Shopping EAN',
      'feed de produtos',
      'GTIN Google Shopping',
      'imagem produto Merchant Center',
      'GTIN inválido Merchant Center',
    ],
    sections: [
      {
        heading: 'Por que o EAN pesa tanto no Google Shopping',
        body: [
          'No Google Shopping, várias lojas vendem o mesmo produto. Para agrupar as ofertas e mostrar a sua para quem procura exatamente aquele item, o Google precisa saber, sem ambiguidade, que produto é esse. O identificador que faz isso é o GTIN, que no Brasil é o EAN do código de barras.',
          'Sem o GTIN, ou com um GTIN errado, o Google tem que adivinhar pelo título e pela imagem. O resultado costuma ser alcance menor, oferta mostrada para buscas erradas ou produto reprovado. Com o GTIN certo, sua oferta entra na mesma ficha que as outras lojas e disputa pelo preço, pela disponibilidade e pela qualidade do anúncio.',
          'Se você ainda confunde EAN, GTIN e código de barras, o [guia de EAN e GTIN](/blog/ean-gtin-codigo-barras-diferencas) explica a relação entre eles.',
        ],
      },
      {
        heading: 'Os campos do feed que precisam conversar entre si',
        body: [
          'gtin: o EAN do produto, só números, sem espaços. Use o código da unidade vendida. Se você vende o fardo, use o código do fardo.',
          'brand: a marca que aparece na embalagem, escrita sempre do mesmo jeito.',
          'mpn: o código do fabricante, útil quando o produto não tem GTIN.',
          'identifier_exists: só deve ser "no" quando o produto realmente não tem GTIN nem MPN, como itens artesanais ou de fabricação própria. Marcar "no" para fugir do preenchimento faz o produto perder desempenho.',
          'image_link: a foto principal, em URL pública e estável.',
          'title e description: coerentes com a variação do GTIN. Se o GTIN é do sabor morango 1 kg, o título não pode dizer chocolate 500 g.',
          'O ponto central é a coerência. O Google cruza esses campos com o que já sabe sobre aquele GTIN. Quando a marca, o título ou a imagem não batem com o código, o anúncio perde confiança, mesmo que cada campo isoladamente pareça certo.',
        ],
      },
      {
        heading: 'Por que o GTIN é recusado',
        body: [
          'Os avisos de GTIN mais comuns no Merchant Center têm causas bem conhecidas:',
          'Dígito verificador errado. O último dígito do EAN é calculado a partir dos outros. Um número digitado errado é recusado na hora. Confira os suspeitos no [verificador de código de barras](/verificar-codigo-de-barras).',
          'Código interno. Códigos que começam com 2 (e as faixas 02 e 04) são de uso interno das lojas, como produtos de balança e etiquetas próprias, e não são aceitos como GTIN.',
          'Código gerado na internet. Números de sites que "geram EAN" grátis não estão registrados para a sua empresa e podem já pertencer a outro produto. O artigo [GTIN oficial vs GTIN aleatório](/blog/gtin-oficial-vs-gtin-aleatorio) mostra os riscos.',
          'GTIN que pertence a outra marca. Quando o código está registrado para um fabricante diferente da marca informada, o produto pode ser reprovado ou ter alcance limitado.',
          'Código da caixa no lugar da unidade. O DUN-14 identifica a embalagem de transporte. Se você vende a unidade, use o EAN-13 da unidade.',
          'Zero à esquerda perdido. Planilhas cortam o zero inicial de códigos UPC de 12 dígitos. Formate a coluna como texto antes de gerar o feed.',
        ],
      },
      {
        heading: 'O que o Google espera da imagem',
        body: [
          'A imagem é o que o comprador vê primeiro no carrossel de Shopping. As regras gerais do Merchant Center pedem uma foto que mostre o produto vendido com clareza:',
          'Sem texto promocional, preço, selo, logotipo da loja ou marca d’água sobre a foto principal.',
          'Sem bordas, molduras ou montagens com vários produtos quando você vende um só.',
          'O produto ocupando boa parte do quadro, de preferência em fundo neutro.',
          'Imagem que mostre a variação certa. Se o GTIN é do sabor morango, a foto é a do morango.',
          'URL que o Google consiga baixar: pública, sem login, sem bloqueio no robots.txt e estável. Se a URL muda, o Google precisa processar a imagem de novo.',
          'Quando a foto vem de um banco de imagens por EAN, como a EAN Images, a imagem já está ligada ao mesmo código que vai no campo gtin, o que reduz o risco de foto e identificador apontarem para produtos diferentes.',
        ],
      },
      {
        heading: 'Checklist antes de enviar ou atualizar o feed',
        body: [
          '1. Todos os produtos com GTIN válido (dígito verificador conferido, sem códigos internos).',
          '2. GTIN da unidade vendida, não da caixa.',
          '3. Marca escrita igual em todos os produtos e igual à embalagem.',
          '4. Título com marca, tipo, variação e tamanho, coerente com o GTIN.',
          '5. Foto principal limpa, sem texto ou marca d’água, mostrando a variação certa.',
          '6. URLs de imagem públicas e estáveis.',
          '7. Página do produto no site com o mesmo preço, disponibilidade e GTIN do feed. Os dados estruturados da página ajudam o Google a confirmar isso. Veja o guia de [SEO para imagens de produtos](/blog/seo-para-imagens-de-produtos).',
        ],
      },
      {
        heading: 'Depois de publicar: o que acompanhar',
        body: [
          'No Merchant Center, acompanhe o diagnóstico de produtos semanalmente. Os avisos de identificador e de imagem costumam aparecer antes de a reprovação acontecer de fato. Corrija pela causa (o cadastro), não só no feed, senão o erro volta na próxima sincronização.',
          'No Search Console, acompanhe as páginas de produto: se estão indexadas e se os dados estruturados de produto estão válidos. Feed e página precisam contar a mesma história.',
          'Se muitos produtos estão sem foto ou com foto inadequada, trate como projeto e não como correção pontual. O método de [auditoria de produtos sem imagem](/blog/auditoria-catalogo-produtos-sem-imagem) ajuda a medir e priorizar.',
        ],
      },
    ],
    faqs: [
      {
        question: 'EAN é obrigatório no Google Shopping?',
        answer:
          'Para produtos de marca que têm código de barras, o Google pede o GTIN. Sem ele, o produto pode ter desempenho limitado ou ser reprovado. Produtos artesanais ou de fabricação própria, que realmente não têm GTIN, podem usar identifier_exists igual a "no".',
      },
      {
        question: 'Posso usar um EAN gerado na internet no Merchant Center?',
        answer:
          'Não é recomendado. Códigos gerados aleatoriamente não estão registrados para sua empresa, podem pertencer a outro produto e costumam ser recusados. Para produtos próprios, o caminho é registrar a empresa na GS1 Brasil.',
      },
      {
        question: 'Imagem errada pode prejudicar a campanha?',
        answer:
          'Sim. Ela pode gerar reprovação, cliques de pessoas que procuravam outro produto e devoluções. Foto e GTIN precisam mostrar a mesma variação.',
      },
      {
        question: 'Por que meu GTIN aparece como inválido se o código está na embalagem?',
        answer:
          'As causas mais comuns são zero à esquerda perdido na planilha, código convertido em notação científica pelo Excel, código da caixa no lugar da unidade ou erro de digitação. Confira o código com um verificador de dígito.',
      },
    ],
    relatedSlugs: ['seo-para-imagens-de-produtos', 'ean-gtin-codigo-barras-diferencas'],
  },
  {
    slug: 'geo-seo-ia-generativa-ecommerce',
    title: 'GEO e SEO para e-commerce: o que realmente importa na busca com IA',
    description:
      'O que o Google diz sobre aparecer nas respostas com IA, o que muda (e o que não muda) para lojas virtuais e um plano prático para catálogo, conteúdo e dados de produto.',
    tag: 'GEO',
    publishedAt: '2026-09-14',
    updatedAt: '2026-12-08',
    readTime: '10 min',
    keywords: [
      'GEO para e-commerce',
      'SEO IA generativa',
      'AEO GEO',
      'busca com IA Google',
      'AI Overviews e-commerce',
    ],
    sections: [
      {
        heading: 'O que é GEO e por que todo mundo está falando disso',
        body: [
          'GEO (Generative Engine Optimization) é o nome que o mercado deu ao esforço de aparecer nas respostas geradas por IA: os resumos de IA do Google, o Modo IA, o ChatGPT com busca, o Perplexity e o Copilot. Em vez de uma lista de links, a pessoa recebe uma resposta pronta com algumas fontes citadas. A pergunta que todo lojista faz é: como ser uma dessas fontes?',
          'A resposta curta, e a que o próprio Google dá na sua documentação para donos de sites, é que não existe uma otimização separada para IA. Os recursos de IA da Pesquisa Google usam o mesmo índice e os mesmos sistemas de qualidade da busca tradicional. Uma página que não está indexada, ou que não é útil, não vira fonte de resposta.',
        ],
      },
      {
        heading: 'O que o Google confirma (e o que é mito)',
        body: [
          'Confirmado: para aparecer nos recursos de IA, a página precisa estar indexada e apta a aparecer na Pesquisa com snippet. Não há requisito técnico extra.',
          'Confirmado: as boas práticas continuam as mesmas: conteúdo útil e original, páginas rastreáveis, links internos que ajudam a encontrar o conteúdo, boa experiência de página e dados estruturados que correspondem ao que está visível.',
          'Confirmado: você controla o uso do seu conteúdo nos resumos com os mesmos controles de snippet de sempre, como nosnippet, data-nosnippet e max-snippet.',
          'Mito: "é preciso criar um arquivo llms.txt para aparecer no Google". O Google não usa esse arquivo na Pesquisa. Ele pode ser útil para outras ferramentas, mas não é fator de ranking.',
          'Mito: "dados estruturados especiais para IA". Não existe marcação específica para isso. Os dados estruturados comuns (Product, FAQ, Article, Organization) ajudam o Google a entender a página, e é só isso.',
          'Mito: "quebrar o conteúdo em dezenas de páginas pequenas, uma para cada pergunta". Páginas quase iguais e rasas costumam ficar fora do índice, e aí não aparecem em lugar nenhum.',
        ],
      },
      {
        heading: 'O que muda de verdade para uma loja virtual',
        body: [
          'O que muda é o tipo de busca que chega até você. Perguntas longas e específicas ("qual sabonete líquido sem perfume para pele sensível em embalagem de 1 litro") são respondidas diretamente pela IA, que monta a resposta com informações de várias páginas. Quem tem os dados mais completos e claros sobre o produto tem mais chance de ser usado como fonte.',
          'Para e-commerce, isso põe o catálogo no centro. As respostas de IA sobre produtos dependem de dados precisos: nome, marca, variação, tamanho, preço, disponibilidade, foto e identificador. Lojas com cadastro incompleto, sem foto ou com foto da variação errada ficam em desvantagem, tanto para a IA quanto para o comprador.',
          'Outro ponto: para buscas de compra, o Google usa intensamente os dados do Merchant Center e do Shopping Graph. Ter um feed limpo, com GTIN correto e imagem adequada, passou a valer também para as experiências com IA. O guia de [dados de produto para Google Shopping](/blog/dados-produto-google-shopping-ean) mostra o que preencher.',
        ],
      },
      {
        heading: 'Plano prático em quatro frentes',
        body: [
          '1. Indexação primeiro. Abra o relatório de indexação do Search Console e veja quais páginas estão como "rastreada, mas não indexada" ou "detectada, mas não indexada". Página fora do índice não aparece nem na busca comum nem na IA. Para essas páginas, reforce o conteúdo, ligue-as a outras páginas do site com links no texto e peça a indexação de novo pela inspeção de URL.',
          '2. Catálogo completo. Cada produto ativo precisa de EAN válido, título com marca e variação, descrição própria e foto correta. Comece pelos mais vendidos. O método de [auditoria de produtos sem imagem](/blog/auditoria-catalogo-produtos-sem-imagem) ajuda a medir quanto falta.',
          '3. Conteúdo com experiência real. Guias que só repetem "dicas para vender mais" não se destacam. O conteúdo citado costuma ter detalhes que só quem opera conhece: o erro de planilha que faz o EAN virar 7,89E+12, o código interno que começa com 2 e nunca terá foto de fabricante, a reprovação no Merchant Center por código de caixa no lugar da unidade. Escreva sobre os problemas que sua equipe resolve todo dia.',
          '4. Dados estruturados fiéis. Marque produtos com Product (incluindo gtin13, image, offers) e perguntas reais com FAQ, sempre com as mesmas informações que aparecem na página. Marcação que não bate com o conteúdo visível é ignorada ou penalizada.',
        ],
      },
      {
        heading: 'Imagens também contam na busca com IA',
        body: [
          'As respostas de IA e o Modo IA são cada vez mais visuais, principalmente em buscas de produto. Elas mostram fotos tiradas das páginas e dos feeds. Uma imagem nítida, da variação certa, com texto alternativo descritivo e ligada ao GTIN tem mais chance de ser exibida do que uma foto genérica.',
          'O guia de [SEO para imagens de produtos](/blog/seo-para-imagens-de-produtos) cobre o que fazer na página, e o [checklist de imagens para catálogo](/blog/checklist-imagens-catalogo-digital) cobre a revisão em lote.',
        ],
      },
      {
        heading: 'Como medir o resultado',
        body: [
          'O tráfego vindo dos recursos de IA do Google aparece junto com a busca comum no relatório de desempenho do Search Console. Não há um filtro separado. O que dá para acompanhar é o conjunto: número de páginas indexadas, impressões e cliques em consultas longas, e a posição média das páginas de produto e dos guias.',
          'Para outros assistentes, como ChatGPT e Perplexity, olhe as origens de tráfego no seu analytics (chatgpt.com, perplexity.ai e similares). Os volumes ainda são pequenos para a maioria das lojas, mas costumam chegar com intenção de compra alta, porque a pessoa já recebeu a recomendação antes de clicar.',
          'O indicador mais confiável, no fim, continua o mesmo de sempre: mais páginas úteis indexadas, mais impressões em buscas relevantes e mais vendas vindas de busca orgânica.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Preciso criar um arquivo llms.txt para ranquear no Google?',
        answer:
          'Não. A Pesquisa Google não usa llms.txt. O arquivo pode ser mantido para outras ferramentas de IA, mas não é requisito nem vantagem para aparecer no Google.',
      },
      {
        question: 'Dados estruturados garantem presença em respostas de IA?',
        answer:
          'Não. Eles ajudam o Google a entender a página e podem qualificá-la para resultados com preço e avaliações, mas não existe marcação especial para IA nem garantia de exibição.',
      },
      {
        question: 'Minha loja precisa de uma estratégia separada para IA?',
        answer:
          'Não. A base é a mesma do SEO: páginas indexadas, conteúdo útil e original, catálogo completo e dados de produto corretos. O que muda é a importância de ter informações detalhadas e precisas sobre cada produto.',
      },
      {
        question: 'Como saber se minha loja aparece nas respostas de IA do Google?',
        answer:
          'O Search Console soma esse tráfego ao da busca comum, sem relatório separado. Acompanhe páginas indexadas, impressões e cliques em consultas longas e o tráfego vindo de assistentes como ChatGPT e Perplexity no seu analytics.',
      },
    ],
    relatedSlugs: ['seo-para-imagens-de-produtos', 'dados-produto-google-shopping-ean'],
  },
];

export function getBlogPost(slug: string) {
  return blogPosts.find((post) => post.slug === slug);
}

/**
 * Posts para "Continue lendo": os escolhidos à mão, depois os vizinhos na
 * lista (circular) e por fim os do mesmo assunto. Os vizinhos garantem que
 * todo post receba links de pelo menos dois outros, o que ajuda o Google
 * a rastrear e indexar posts que só eram linkados pela página /blog.
 */
export function getRelatedPosts(post: BlogPost, limit = 4): BlogPost[] {
  const index = blogPosts.findIndex((item) => item.slug === post.slug);
  const neighbors = [1, 2].map((step) => blogPosts[(index + step) % blogPosts.length]);
  const sameTag = blogPosts.filter((item) => item.tag === post.tag);
  const candidates = [
    ...(post.relatedSlugs ?? []).map((slug) => getBlogPost(slug)),
    ...neighbors,
    ...sameTag,
  ];

  const picked: BlogPost[] = [];
  for (const candidate of candidates) {
    if (!candidate || candidate.slug === post.slug) continue;
    if (picked.some((item) => item.slug === candidate.slug)) continue;
    picked.push(candidate);
    if (picked.length === limit) break;
  }
  return picked;
}

export function getBlogPostUrl(slug: string) {
  return absoluteUrl(`/blog/${slug}`);
}

export function getArticleSchema(post: BlogPost) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: {
      '@type': 'Organization',
      name: siteName,
    },
    publisher: {
      '@type': 'Organization',
      name: siteName,
      logo: {
        '@type': 'ImageObject',
        url: absoluteUrl('/assets/logo-escura.jpg'),
      },
    },
    image: absoluteUrl('/assets/logo-escura.jpg'),
    inLanguage: 'pt-BR',
    mainEntityOfPage: getBlogPostUrl(post.slug),
    keywords: post.keywords.join(', '),
  };
}

export function getFaqSchema(post: BlogPost) {
  if (!post.faqs?.length) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: post.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}
