import { cache } from 'react';

import { WithPagination } from '@/@types/api';
import { slugDoVideo } from '@/lib/seo';
import { api } from './api';

type VideoDoCms = {
	id: number;
	attributes: {
		titulo: string;
		link: string;
		descricao: string | null;
		texto: string | null;
		publicado_em: string | null;
		ordem: number | null;
		updatedAt: string;
	};
};

export type Video = {
	id: number;
	titulo: string;
	descricao: string | null;
	texto: string | null;
	publicadoEm: string | null;
	atualizadoEm: string;
	youtubeId: string;
	/** Endereço da página do vídeo no site. */
	caminho: string;
};

/** Código do vídeo em qualquer link do YouTube: watch?v=, youtu.be, shorts, live ou embed. */
const codigoDoYoutube = (link: string) =>
	link.match(
		/(?:youtu\.be\/|[?&]v=|\/(?:shorts|live|embed)\/)([\w-]{11})(?![\w-])/,
	)?.[1];

/** A hqdefault é a maior capa que todo vídeo tem. Vem em 4:3, com faixas pretas. */
export const capaDoVideo = ({ youtubeId }: Pick<Video, 'youtubeId'>) =>
	`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;

/** Vídeos na ordem escolhida no CMS. Os que não têm número ficam no fim. */
export const getVideos = cache(async () => {
	const { data, error } = await api<WithPagination<VideoDoCms>>({
		url: '/videos',
		strapiQueryParams: [
			'sort[0]=ordem:asc',
			'sort[1]=createdAt:asc',
			'pagination[limit]=100',
		],
		fetchOptions: { cache: 'no-store' },
	});

	if (error) return { videos: [], error };

	// O MySQL põe os vazios primeiro. O sort do JavaScript mantém a ordem dos empates.
	const ordenados = data.toSorted(
		(a, b) =>
			Number(a.attributes.ordem === null) - Number(b.attributes.ordem === null),
	);

	// O código identifica a página, então um vídeo cadastrado duas vezes entra uma só.
	const videos = new Map<string, Video>();
	for (const { id, attributes } of ordenados) {
		const youtubeId = codigoDoYoutube(attributes.link);
		if (!youtubeId || videos.has(youtubeId)) continue;
		videos.set(youtubeId, {
			id,
			titulo: attributes.titulo,
			descricao: attributes.descricao,
			texto: attributes.texto,
			publicadoEm: attributes.publicado_em,
			atualizadoEm: attributes.updatedAt,
			youtubeId,
			caminho: `/videos/${slugDoVideo(attributes.titulo, youtubeId)}`,
		});
	}

	return { videos: [...videos.values()] };
});
