import { Video } from '@/company-api/videos';
import { VideoCard } from './VideoCard';

type Props = {
	videos: Video[];
	heading: 'h2' | 'h3';
};

export function Videos({ videos, heading }: Props) {
	return (
		<ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
			{videos.map((video) => (
				<li key={String(video.id)}>
					<VideoCard video={video} heading={heading} />
				</li>
			))}
		</ul>
	);
}
