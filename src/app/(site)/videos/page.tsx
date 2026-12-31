import type { Metadata } from 'next';

import { getVideos } from '@/company-api/videos';
import { JsonLd } from '@/components/JsonLd';
import { Videos } from '@/components/Videos';
import { SITE_URL, trilha } from '@/lib/seo';
import { Section } from '../(home)/_components/Section';

export const metadata: Metadata = {
	title: 'Vídeos e tutoriais Mimaki',
	description:
		'Tutoriais em vídeo da ISS Comércio para a sua plotter Mimaki: instalação do RasterLink7, tinta, descarte, aquecedor e configuração do painel.',
	alternates: { canonical: '/videos' },
};

export default async function VideosPage() {
	const { videos, error } = await getVideos();

	if (error) throw new Error(error.message);

	return (
		<main className="bg-pageBgGray">
			<JsonLd
				grafo={[
					{
						'@type': 'ItemList',
						itemListElement: videos.map(({ titulo, caminho }, i) => ({
							'@type': 'ListItem',
							position: i + 1,
							name: titulo,
							url: SITE_URL + caminho,
						})),
					},
					trilha(['Vídeos', '/videos']),
				]}
			/>
			<Section
				heading="h1"
				title="Vídeos e tutoriais"
				className="min-h-[600px] max-w-page_lg [&>h1]:mb-4"
			>
				<p className="mb-10 max-w-2xl">
					Dicas da equipe técnica da ISS para instalar, configurar e cuidar da
					sua Mimaki.
				</p>
				{videos.length > 0 ? (
					<Videos videos={videos} heading="h2" />
				) : (
					<p>Nenhum vídeo publicado no momento.</p>
				)}
			</Section>
		</main>
	);
}
