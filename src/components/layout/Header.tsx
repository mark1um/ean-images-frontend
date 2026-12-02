import Link from "next/link";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  ["/como-funciona", "Como funciona"],
  ["/#pricing", "Preços"],
  ["/api-ean", "API"],
  ["/blog", "Blog"],
  ["/faq", "FAQ"],
];

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-linha bg-superficie">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex min-h-[44px] items-center">
          <Logo />
        </Link>

        <nav
          aria-label="Principal"
          className="hidden items-center gap-6 md:flex"
        >
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="flex min-h-[44px] items-center text-sm text-tinta-2 hover:text-acao"
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle />

          {/* Celular: menu nativo. <a> recarrega a página e por isso fecha o menu ao navegar. */}
          <details className="relative md:hidden">
            <summary className="flex min-h-[44px] items-center px-2 text-sm font-semibold">
              Menu
            </summary>
            <nav
              aria-label="Principal no celular"
              className="absolute right-0 top-12 w-56 rounded-lg border border-linha-forte bg-superficie py-2"
            >
              {links.map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  className="flex min-h-[44px] items-center px-4 hover:bg-rebaixo"
                >
                  {label}
                </a>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
