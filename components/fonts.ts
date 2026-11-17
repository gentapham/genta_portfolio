import { Be_Vietnam_Pro, Chakra_Petch } from 'next/font/google';

export const displayFont = Chakra_Petch({
  subsets: ['latin', 'vietnamese'],
  weight: ['500', '600', '700'],
  variable: '--font-chakra',
  display: 'swap',
});

export const bodyFont = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600'],
  variable: '--font-bevietnam',
  display: 'swap',
});
