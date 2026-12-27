import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import { ToastContainer } from 'react-toastify';

import './globals.css';
import { CookieConsentComponent } from '@/components/CookieConsent';
import { Analytics } from '@/components/CookieConsent/Analytics';
import { SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
	metadataBase: new URL(SITE_URL),
	// Prova ao Google Search Console e ao Bing Webmaster Tools que o site é da ISS. Precisa
	// ficar no ar.
	verification: {
		google: 'nZYkTMRpLqnfyULcHXg-jN10N2uKwK4Ker7WA-LjI88',
		other: { 'msvalidate.01': '1295BD17163C5DC6D4A904EE86E49A3A' },
	},
	// Cada página define o próprio título, a descrição e o endereço canônico. O canônico não
	// pode ficar aqui, porque as páginas sem um próprio herdariam o da home.
	title: { default: 'ISS Comércio', template: '%s | ISS Comércio' },
	description:
		'Dealer oficial Mimaki no Brasil. Plotters digitais de grande formato, consultoria e suporte técnico.',
	// Título, descrição e imagem da prévia vêm de cada página, sozinhos. Uma página que definir
	// openGraph substitui este bloco inteiro e perde a imagem padrão.
	openGraph: { type: 'website', siteName: 'ISS Comércio', locale: 'pt_BR' },
};

const poppins = Poppins({
	weight: ['300', '400', '500', '600', '700', '900'],
	subsets: ['latin'],
	variable: '--font-poppins',
});

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="pt-BR">
			<body className={`${poppins.className} antialiased`}>
				{children}
				<CookieConsentComponent />
				<Analytics gaId={process.env.NEXT_PUBLIC_GA} />
				<ToastContainer position="top-center" theme="colored" />
			</body>
		</html>
	);
}
