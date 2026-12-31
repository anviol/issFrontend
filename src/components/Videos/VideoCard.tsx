import Image from 'next/image';
import Link from 'next/link';
import { Play } from 'lucide-react';

import { capaDoVideo, Video } from '@/company-api/videos';

/** Selo de play sobre a capa. Fica dentro de um link ou botão com a classe `group`. */
export const SeloDePlay = () => (
	<span className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors group-hover:bg-black/30">
		<span className="flex h-14 w-14 items-center justify-center rounded-full bg-issYellow text-black shadow-lg transition-transform group-hover:scale-110 motion-reduce:transition-none">
			<Play className="ml-1 h-6 w-6 fill-current" aria-hidden />
		</span>
	</span>
);

type Props = {
	video: Video;
	heading: 'h2' | 'h3';
};

export function VideoCard({ video, heading: Heading }: Props) {
	return (
		<Link
			href={video.caminho}
			className="group flex h-full flex-col overflow-hidden rounded-xl border bg-white shadow focus-visible:outline focus-visible:outline-4 focus-visible:outline-issYellow"
		>
			<span className="relative block aspect-video bg-black">
				<Image
					src={capaDoVideo(video)}
					alt=""
					width={480}
					height={360}
					// Fora do fluxo: a capa vem em 4:3 e esticaria a moldura de 16:9.
					className="absolute inset-0 h-full w-full object-cover"
				/>
				<SeloDePlay />
			</span>
			<span className="block space-y-2 p-5">
				<Heading className="font-semibold leading-snug group-hover:underline">
					{video.titulo}
				</Heading>
				{video.descricao && (
					<span className="block text-sm text-muted-foreground">
						{video.descricao}
					</span>
				)}
			</span>
		</Link>
	);
}
