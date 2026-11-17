import type { ReactNode } from 'react';
import '@/app/globals.css';
import { bodyFont, displayFont } from './fonts';

// Runs before first paint: dark by default, light only if the visitor chose it.
// Also flags that JS is available so scroll-reveal styles may hide content.
const THEME_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');var t=null;try{t=localStorage.getItem('genta.theme')}catch(e){}if(t==='light'){d.classList.remove('dark')}var m=null;try{m=localStorage.getItem('genta.motion')}catch(e){}if(m==='off'){d.classList.add('no-motion')}var s=null;try{s=localStorage.getItem('genta.sound')}catch(e){}if(s==='off'){d.classList.add('sound-off')}})();`;

export function RootShell({ lang, children }: { lang: string; children: ReactNode }) {
  return (
    <html lang={lang} className={`dark ${displayFont.variable} ${bodyFont.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen overflow-x-clip bg-bg font-sans text-fg antialiased selection:bg-accent/30">{children}</body>
    </html>
  );
}
