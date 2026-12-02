'use client';

import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

// Padrão escuro. A escolha fica em localStorage e o script do layout a aplica antes da pintura.
export function ThemeToggle() {
  const [escuro, setEscuro] = useState(true);

  useEffect(() => {
    setEscuro(document.documentElement.dataset.theme !== 'light');
  }, []);

  function alternar() {
    const proximo = !escuro;
    setEscuro(proximo);
    document.documentElement.dataset.theme = proximo ? 'dark' : 'light';
    try {
      if (proximo) localStorage.removeItem('tema');
      else localStorage.setItem('tema', 'claro');
    } catch {
      // navegação privada sem localStorage: vale só para esta página
    }
  }

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={escuro ? 'Usar tema claro' : 'Usar tema escuro'}
      title={escuro ? 'Tema claro' : 'Tema escuro'}
      className="flex h-11 w-11 items-center justify-center rounded-lg text-tinta-2 hover:bg-rebaixo hover:text-tinta"
    >
      {escuro ? <Sun className="h-5 w-5" aria-hidden /> : <Moon className="h-5 w-5" aria-hidden />}
    </button>
  );
}
