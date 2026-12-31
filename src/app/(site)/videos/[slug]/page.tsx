import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

import { Video } from '@/company-api/videos';
import { JsonLd } from '@/components/JsonLd';
import { RawToMarkdown } from '@/components/ReactMarkdown';
import { Videos } from '@/components/Videos';
import { Player } from '@/components/Videos/Player';
import { SeloDePlay } from '@/components/Videos/VideoCard';
import { resumir, SITE_URL, trilha } from '@/lib/seo';
import { getCapa, getVideo } from './busca';

type Props = {
	params: Promise<{ slug: string }>;
};

const descrever = ({ titulo, descricao }: Video) =>
	descricao || `${titulo}: tutorial em vídeo da equipe técnica da ISS Comércio.`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { video } = await getVideo((await params).slug);
	// Vídeo inexistente ou erro no CMS: quem responde é a própria página.
	if (!video) return {};

	return {
		title: video.titulo,
		description: resumir(descrever(video)),
		alternates: { canonical: video.caminho },
	};
}

export default async function VideoPage({ params }: Props) {
	const { video, videos, error } = await getVideo((await params).slug);

	if (error) throw new Error(error.message);
	if (!video) notFound();

	const capa = await getCapa(video);
	const outros = videos.filter(({ id }) => id !== video.id).slice(0, 3);

	return (
		<main className="bg-pageBgGray">
			<DadosDoVideo video={video} capa={capa.url} />
			<div className="mx-auto max-w-page py-10">
				<Link
					href="/videos"
					className="inline-flex items-center gap-2 text-sm hover:underline"
				>
					<ArrowLeft className="h-4 w-4" aria-hidden />
					Todos os vídeos
				</Link>
				<h1 className="mb-8 mt-4 text-2xl font-semibold sm:text-3xl">
					{video.titulo}
				</h1>

				<Player titulo={video.titulo} youtubeId={video.youtubeId}>
					<Image
						src={capa.url}
						alt=""
						width={capa.width}
						height={capa.height}
						sizes="(max-width: 1050px) 95vw, 1000px"
						priority
						className="h-full w-full object-cover"
					/>
					<SeloDePlay />
				</Player>

				{video.descricao && <p className="mt-8 text-lg">{video.descricao}</p>}
				{video.texto && (
					<RawToMarkdown
						text={video.texto}
						className="mt-8 leading-8"
						// O h1 da página é o título do vídeo. O do texto do CMS desce um nível.
						components={{
							h1: ({ node: _node, children, ...props }) => (
								<h2 {...props}>{children}</h2>
							),
						}}
					/>
				)}

				<div className="mt-10 rounded-xl border bg-white p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
					<p>
						Ficou com dúvida ou precisa de ajuda com a sua máquina? Fale com a
						equipe da ISS.
					</p>
					<Link
						href="/fale-conosco"
						className="mt-4 inline-block shrink-0 rounded-md bg-issYellow px-6 py-3 font-semibold text-black transition-[filter] hover:brightness-95 sm:mt-0"
					>
						Fale conosco
					</Link>
				</div>

				{outros.length > 0 && (
					<section className="mt-16">
						<h2 className="mb-8 text-xl font-semibold sm:text-2xl">
							Outros vídeos
						</h2>
						<Videos videos={outros} heading="h3" />
					</section>
				)}
			</div>
		</main>
	);
}

function DadosDoVideo({ video, capa }: { video: Video; capa: string }) {
	const url = SITE_URL + video.caminho;

	return (
		<JsonLd
			grafo={[
				{
					'@type': 'VideoObject',
					'@id': `${url}#video`,
					name: video.titulo,
					description: resumir(descrever(video), 500),
					thumbnailUrl: capa,
					// Sem a data o Google não destaca o vídeo na busca. O CMS só guarda o dia, e o
					// Google pede o fuso.
					uploadDate:
						video.publicadoEm ? `${video.publicadoEm}T00:00:00-03:00` : undefined,
					embedUrl: `https://www.youtube.com/embed/${video.youtubeId}`,
					sameAs: `https://www.youtube.com/watch?v=${video.youtubeId}`,
					url,
					inLanguage: 'pt-BR',
					publisher: {
						'@type': 'Organization',
						'@id': `${SITE_URL}/#empresa`,
						name: 'ISS Comércio',
					},
				},
				trilha(['Vídeos', '/videos'], [video.titulo, video.caminho]),
			]}
		/>
	);
}
