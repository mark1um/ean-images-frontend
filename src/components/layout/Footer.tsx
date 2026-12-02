import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-linha bg-rebaixo py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div>
            <h3 className="text-tinta font-bold mb-4">EAN Images</h3>
            <p className="text-tinta-2 text-sm">
              Banco de imagens de produtos por EAN. A forma mais rápida e simples de encontrar imagens 
              de qualidade para seu e-commerce.
            </p>
          </div>

          {/* Produto */}
          <div>
            <h4 className="text-tinta font-semibold mb-4">Produto</h4>
            <nav className="flex flex-col">
              <Link href="/" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                Buscar Imagens
              </Link>
              <Link href="/como-funciona" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                Como Funciona
              </Link>
              <Link href="/faq" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                Perguntas Frequentes
              </Link>
              <Link href="/#pricing" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                Tabela de Preços
              </Link>
              <Link href="/api-ean" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                API para desenvolvedores
              </Link>
              <a href="https://developers.eanimages.com.br/docs" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                Documentação da API
              </a>
            </nav>
          </div>

          {/* Recursos */}
          <div>
            <h4 className="text-tinta font-semibold mb-4">Recursos</h4>
            <nav className="flex flex-col">
              <Link href="/faq" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                O que é EAN?
              </Link>
              <Link href="/verificar-codigo-de-barras" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                Verificar código de barras
              </Link>
              <Link href="/blog/ean-gtin-codigo-barras-diferencas" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                O que é código EAN e GTIN
              </Link>
              <Link href="/blog/codigo-universal-do-produto-gtin-marketplaces" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                Código universal do produto
              </Link>
              <Link href="/blog/imagens-de-produtos-mercado-livre-shopee" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                Imagens para marketplaces
              </Link>
              <Link href="/blog/fotos-de-produtos-para-supermercado-online" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                Fotos para supermercado online
              </Link>
              <Link href="/blog/quanto-custa-foto-de-produto-ecommerce" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                Quanto custa foto de produto
              </Link>
              <Link href="/blog/baixar-imagens-produtos-pelo-ean" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                Baixar imagens pelo EAN
              </Link>
              <Link href="/blog/api-imagens-produtos-ean" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                API de imagens por EAN
              </Link>
              <Link href="/blog/cadastro-automatico-produtos-erp-ean" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                Cadastro automático no ERP
              </Link>
            </nav>
          </div>

          {/* Empresa */}
          <div>
            <h4 className="text-tinta font-semibold mb-4" >Empresa</h4>
            <nav className="flex flex-col">
              <Link href="/sobre-nos" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                Sobre Nós
              </Link>
              <Link href="/contato" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                Contato
              </Link>
              <Link href="/blog" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                Blog
              </Link>
              <Link href="/status" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
                Status
              </Link>
            </nav>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-linha-forte pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-tinta-2 text-sm">
            © {new Date().getFullYear()} EAN Images. Todos os direitos reservados. Banco de imagens de produtos por EAN.
          </p>
          <div className="flex flex-wrap gap-x-4 mt-4 md:mt-0">
            <Link href="/politica-de-privacidade" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
              Política de Privacidade
            </Link>
            <Link href="/termos-de-uso" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
              Termos de Uso
            </Link>
            <Link href="/remocao-de-conteudo" className="flex min-h-[44px] items-center text-tinta-2 hover:text-tinta text-sm transition-colors md:min-h-[32px]">
              Remoção de conteúdo
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
