import type { Metadata } from 'next';
import { api } from '@/company-api/api';
import { TimeLine } from './TimeLine';
import { notFound } from 'next/navigation';

export type TTimeLine = {
	data: {
		id: number;
		attributes: {
			ano: number;
			acontecimento: string;
		};
	}[];
};

export const metadata: Metadata = {
	title: 'Sobre nós',
	description:
		'Conheça a história da ISS Comércio, dealer oficial Mimaki no Brasil, com consultoria e suporte técnico para o mercado de impressão digital.',
	alternates: { canonical: '/sobre' },
};

export default async function AboutUs() {
	const data = await getData();

	return (
		<main className="h-full bg-[pageBgGray]">
			<div
				className="mb-32 h-72 w-full bg-cover bg-fixed bg-no-repeat [background-position:0%_20%]"
				style={{
					backgroundImage:
						"linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url('/contato-01.jpg')",
				}}
			/>

			<div className="mx-auto mb-16 max-w-page">
				<h2 className="text-4xl font-medium">Nossa história</h2>
			</div>

			<TimeLine data={data} />
		</main>
	);
}

const getData = async () => {
	const { error, data } = await api<TTimeLine>({
		url: '/historias',
		// Em ordem cronológica, não na ordem de cadastro. No mesmo ano, vale a de cadastro.
		strapiQueryParams: [
			'populate=*',
			'pagination[limit]=1000',
			'sort[0]=ano:asc',
			'sort[1]=createdAt:asc',
		],
		fetchOptions: {
			cache: 'no-store',
		},
	});

	if (error) {
		if (error.status === 404) return notFound();
		throw new Error(error.message);
	}

	return data;
};
