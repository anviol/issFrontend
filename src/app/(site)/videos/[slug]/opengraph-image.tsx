import { notFound } from 'next/navigation';

import { capaDoVideo } from '@/company-api/videos';
import { desenharPrevia, TAMANHO_DA_PREVIA } from '@/lib/previa';
import { getVideo } from './busca';

export const alt = 'Capa do vídeo, com o título';
export const size = TAMANHO_DA_PREVIA;
export const contentType = 'image/png';

export default async function Image({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const { video } = await getVideo((await params).slug);
	if (!video) notFound();

	return desenharPrevia({
		titulo: video.titulo,
		apoio: 'Tutorial em vídeo',
		foto: {
			url: capaDoVideo(video),
			width: 480,
			height: 360,
			mime: 'image/jpeg',
		},
	});
}
