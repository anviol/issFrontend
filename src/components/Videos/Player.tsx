'use client';

import { MouseEvent, ReactNode, useState } from 'react';

import { PreferencesButton } from '../CookieConsent/PreferencesButton';
import { useCookieCategory } from '../CookieConsent/useCookieCategory';

type Props = {
	titulo: string;
	youtubeId: string;
	/** Capa com o selo de play, montada no servidor. */
	children: ReactNode;
};

// O link some quando o player entra. Sem isto, quem usa teclado perderia o lugar na página.
const focar = (player: HTMLIFrameElement | null) => player?.focus();

/**
 * Capa com link para o YouTube. Com os vídeos autorizados nos cookies, o clique abre o player
 * aqui mesmo. A capa passa pelo otimizador do Next, então o navegador do visitante só fala
 * com o YouTube depois do clique.
 */
export function Player({ titulo, youtubeId, children }: Props) {
	const autorizado = useCookieCategory('youtube');
	const [tocando, setTocando] = useState(false);

	const tocar = (evento: MouseEvent) => {
		const querOutraAba = evento.ctrlKey || evento.metaKey || evento.shiftKey;
		if (!autorizado || querOutraAba) return;
		evento.preventDefault();
		setTocando(true);
	};

	return (
		<>
			<div className="relative aspect-video overflow-hidden rounded-xl bg-black">
				{tocando && autorizado ? (
					<iframe
						ref={focar}
						src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&hl=pt-BR`}
						title={titulo}
						allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
						// Sem o endereço do site no pedido, o YouTube recusa o vídeo (erro 153).
						referrerPolicy="strict-origin-when-cross-origin"
						allowFullScreen
						className="h-full w-full"
					/>
				) : (
					<a
						href={`https://www.youtube.com/watch?v=${youtubeId}`}
						target="_blank"
						rel="noopener"
						onClick={tocar}
						aria-label={`Assistir ao vídeo: ${titulo}`}
						className="group block h-full w-full focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-issYellow"
					>
						{children}
					</a>
				)}
			</div>
			{!autorizado && (
				<p className="mt-3 text-sm text-muted-foreground">
					O vídeo abre no YouTube. Para assistir aqui no site,{' '}
					<PreferencesButton className="font-medium text-black underline">
						autorize os vídeos do YouTube
					</PreferencesButton>
					.
				</p>
			)}
		</>
	);
}
