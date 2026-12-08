'use client'

import Script from 'next/script'

const GA_ID = 'G-JENTNYFN69'

/**
 * GA4 sem pesar no carregamento (era o maior bloqueio da página no PageSpeed).
 * A fila (dataLayer + gtag) é criada logo, então page_view e eventos do funil
 * ficam guardados; o gtag.js (~180 KB) só baixa na primeira interação
 * (toque, rolagem, clique, tecla) ou depois de 7 s, o que vier primeiro.
 * Quem abre e não interage continua contado pelo temporizador.
 */
export default function Analytics() {
  return (
    <Script id="google-analytics" strategy="afterInteractive">
      {`
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        window.gtag = gtag;
        gtag('js', new Date());
        gtag('config', '${GA_ID}');

        (function () {
          var loaded = false;
          var events = ['pointerdown', 'scroll', 'keydown', 'touchstart'];
          function load() {
            if (loaded) return;
            loaded = true;
            events.forEach(function (e) { window.removeEventListener(e, load); });
            var s = document.createElement('script');
            s.async = true;
            s.src = 'https://www.googletagmanager.com/gtag/js?id=${GA_ID}';
            document.head.appendChild(s);
          }
          events.forEach(function (e) { window.addEventListener(e, load, { once: true, passive: true }); });
          setTimeout(load, 7000);
        })();
      `}
    </Script>
  )
}
