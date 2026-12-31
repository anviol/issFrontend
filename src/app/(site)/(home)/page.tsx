import type { Metadata } from 'next';
import { AboutUs } from './_components/AboutUs';
import { Advantages } from './_components/Advantages';
import { CalendarEvents } from './_components/CalendarEvents';
import { HomeCarousel } from './_components/HomeCarousel';
import { Categories } from './_components/Categories';
import { DadosDaEmpresa } from './_components/DadosDaEmpresa';
import { Section } from './_components/Section';
import { VideosEmDestaque } from './_components/VideosEmDestaque';
import { InstagramFeed } from '@/components/InstagramFeed';

export const metadata: Metadata = {
	title: { absolute: 'ISS Comércio | Plotters e impressoras Mimaki no Brasil' },
	description:
		'Dealer oficial Mimaki no Brasil. Plotters de grande formato, impressoras UV, solvente e sublimáticas, plotters de recorte, consultoria e suporte técnico.',
	alternates: { canonical: '/' },
};

export default function Home() {
	return (
		<main className="flex flex-col bg-white">
			<DadosDaEmpresa />
			{/* O topo da home é um carrossel de imagens, sem título visível. */}
			<h1 className="sr-only">
				ISS Comércio: plotters e impressoras Mimaki no Brasil
			</h1>
			<div className="bg-pageBgGray">
				<HomeCarousel />
			</div>

			<Section
				title="Destaques"
				className="max-w-page_lg [&>h2]:mx-auto [&>h2]:max-w-page"
			>
				<Categories />
			</Section>

			<div className="bg-pageBgGray">
				<Section title="Sobre nós">
					<AboutUs />
				</Section>
			</div>

			<div className="bg-white">
				<Section title="Nosso diferencial">
					<Advantages />
				</Section>
			</div>

			<div className="bg-pageBgGray">
				<CalendarEvents />
			</div>

			<div className="bg-white">
				<VideosEmDestaque />
			</div>

			<div className="bg-pageBgGray">
				<Section title="Acompanhe a ISS nas redes sociais">
					<InstagramFeed />
				</Section>
			</div>
		</main>
	);
}
