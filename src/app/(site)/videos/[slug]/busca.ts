import { getVideos } from '@/company-api/videos';

/** O código do YouTube são os 11 últimos caracteres do endereço. O texto antes dele é livre. */
export async function getVideo(slug: string) {
	const { videos, error } = await getVideos();
	const video = videos.find(({ youtubeId }) => youtubeId === slug.slice(-11));
	return { video, videos, error };
}
