import { capaDoVideo, getVideos, Video } from '@/company-api/videos';

/** O código do YouTube são os 11 últimos caracteres do endereço. O texto antes dele é livre. */
export async function getVideo(slug: string) {
	const { videos, error } = await getVideos();
	const video = videos.find(({ youtubeId }) => youtubeId === slug.slice(-11));
	return { video, videos, error };
}

/**
 * Capa grande do vídeo. O YouTube só a gera para vídeos enviados em alta resolução, e nos
 * outros vale a capa comum. A resposta fica guardada por um dia.
 */
export async function getCapa(video: Video) {
	const grande = `https://i.ytimg.com/vi/${video.youtubeId}/maxresdefault.jpg`;
	const resposta = await fetch(grande, {
		method: 'HEAD',
		next: { revalidate: 86400 },
		signal: AbortSignal.timeout(3000),
	}).catch(() => null);

	return resposta?.ok
		? { url: grande, width: 1280, height: 720 }
		: { url: capaDoVideo(video), width: 480, height: 360 };
}
