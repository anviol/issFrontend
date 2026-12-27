import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { api } from '@/company-api/api';
import { RawToMarkdown } from '@/components/ReactMarkdown';

type TContentData = {
	data: {
		attributes: {
			[key: string]: string;
		};
	};
};

type Props = {
	params: Promise<{ content: string }>;
};

const documentos: Record<string, Metadata> = {
	'termo-de-uso': {
		title: 'Termos de Uso',
		description: 'Termos de uso do site da ISS Comércio.',
	},
	'politica-privacidade': {
		title: 'Política de Privacidade',
		description:
			'Como a ISS Comércio trata os dados pessoais de quem usa o site.',
	},
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { content: slug } = await params;
	if (!Object.hasOwn(documentos, slug)) return {};

	return {
		...documentos[slug],
		alternates: { canonical: `/documentos/${slug}` },
	};
}

export default async function DocumentsView({ params }: Props) {
	const { content: slug } = await params;

	if (!Object.hasOwn(documentos, slug)) return notFound();

	const data = await getData(slug);

	return (
		<div className="bg-pageBgGray">
			<RawToMarkdown
				text={data.attributes[slug.replace(/-/g, '_')]}
				className={
					'mx-auto max-w-page bg-white px-6 py-24 text-justify leading-9 md:px-24'
				}
			/>
		</div>
	);
}

const getData = async (slug: string) => {
	const { error, data } = await api<TContentData>({
		url: `/${slug}`,
		fetchOptions: {
			cache: 'no-store',
		},
	});

	if (error) {
		if (error.status === 404) return notFound();
	}

	return data;
};
