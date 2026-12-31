import Link from 'next/link';

import { getVideos } from '@/company-api/videos';
import { Videos } from '@/components/Videos';
import { Section } from './Section';

const QUANTIDADE = 3;

/** Os primeiros vídeos da lista. Sem vídeo, ou com o CMS recusando, a home segue sem a seção. */
export async function VideosEmDestaque() {
	const { videos, error } = await getVideos();

	if (error) {
		console.warn(`Vídeos indisponíveis: ${error.status} ${error.message}`);
	}
	if (videos.length === 0) return null;

	return (
		<Section title="Dicas técnicas em vídeo">
			<Videos videos={videos.slice(0, QUANTIDADE)} heading="h3" />
			<Link
				href="/videos"
				className="mt-8 inline-block rounded-md bg-issYellow px-6 py-3 font-semibold text-black transition-[filter] hover:brightness-95"
			>
				Ver todos os vídeos
			</Link>
		</Section>
	);
}
