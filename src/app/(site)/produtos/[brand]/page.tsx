import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

import { WithPagination } from '@/@types/api';
import { TImage } from '@/@types/products';
import { api } from '@/company-api/api';
import { marcaOficial, resumir, trilha } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';

type Props = {
	params: Promise<{ brand: string }>;
};

type TProductShort = {
	id: number;
	attributes: {
		nome: string;
		serie: string;
		breveDecricao: string;
		principal: TImage;
	};
};

type TCategories = {
	id: number;
	attributes: {
		nome: string;
		produtos: {
			data: TProductShort[];
		};
	};
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { brand } = await params;
	// Com erro no CMS, quem mostra a página de erro é a própria página.
	const data = await getCategories(brand).catch(() => null);
	if (!data) return {};

	const marca = marcaOficial(brand);
	const categorias = data
		.filter(({ attributes }) => attributes.produtos.data.length > 0)
		.map(({ attributes }) => attributes.nome);

	// Página só com o aviso de vazio. Fora do Google até a marca ter produto publicado.
	if (!marca || categorias.length === 0) {
		return { title: 'Produtos', robots: { index: false } };
	}

	return {
		title:
			marca === 'Mimaki'
				? 'Impressoras e plotters Mimaki'
				: `Produtos ${marca}`,
		description: resumir(
			`Catálogo ${marca} da ISS Comércio: ${new Intl.ListFormat('pt-BR').format(categorias)}. Veja os modelos e solicite um orçamento.`,
		),
		alternates: { canonical: `/produtos/${marca}` },
	};
}

export default async function BrandCatalog({ params }: Props) {
	const { brand } = await params;
	const data = await getCategories(brand);
	const marca = marcaOficial(brand);

	return (
		<div className="pb-8">
			{marca && <JsonLd grafo={[trilha([marca, `/produtos/${marca}`])]} />}
			<div className="mx-auto flex max-w-[min(1100px,95%)] items-end gap-4">
				{brand === 'Mimaki' ? (
					<>
						<h1 className="sr-only">Impressoras e plotters Mimaki</h1>
						<img
							src={'/assets/logo_mimaki.svg'}
							alt={`Lôgo Mimaki`}
							className="my-16 h-11"
						/>
					</>
				) : (
					<div className="flex items-center">
						<img
							src={'/assets/4P.svg'}
							alt={`Lôgo 4P`}
							className="my-8 h-28 w-28 bg-center object-cover"
						/>
						<h1 className="text-2xl font-medium sm:text-3xl">4P</h1>
					</div>
				)}
			</div>

			{data.length === 0 && (
				<div className="mx-auto mb-16 max-w-[min(1100px,95%)] border-t-4 border-issYellow pb-40 pt-16">
					<img
						src={'/assets/drawings/search.svg'}
						className="mx-auto h-44 w-44 object-contain opacity-50"
						alt="produto não encontrado"
					/>
					<h2 className="text-center text-xl">
						Nenhum produto encontrado da marca selecionada.
					</h2>
				</div>
			)}

			{data.map((category) => {
				const {
					nome: categoryName,
					produtos: { data: produtos },
				} = category.attributes;

				if (produtos.length === 0) return undefined;

				return (
					<div
						key={String(category.id)}
						className="mx-auto mb-16 max-w-[min(1100px,95%)]"
					>
						<h2 className="mb-4 rounded border-t-4 border-issYellow py-3 text-xl font-medium">
							{categoryName}
						</h2>
						<ul className="grid gap-8 md:grid-cols-2">
							{produtos.map(({ id, attributes: att }) => {
								return (
									<li key={String(id)}>
										<Link href={brand + '/' + encodeURIComponent(att.nome)}>
											<Card className="flex max-h-72 transition-transform hover:scale-[1.03]">
												<Image
													height={att.principal.data?.attributes.height}
													width={att.principal.data?.attributes.width}
													src={
														(process.env.NEXT_PUBLIC_API_URL || '') +
														att.principal.data?.attributes.url
													}
													alt={
														att.principal.data?.attributes.alternativeText ?? ''
													}
													className={`h-52 w-40 max-w-full border-r object-contain p-1 lg:w-52`}
												/>
												<div className="flex flex-col">
													<CardHeader>
														<CardTitle>{att.nome}</CardTitle>
													</CardHeader>

													<CardContent className="line-clamp-6">
														<p>
															<strong className="font-semibold opacity-90">
																Serie:
															</strong>{' '}
															{att.serie}
														</p>
														<CardDescription className="text-justify">
															{att.breveDecricao}
														</CardDescription>
													</CardContent>
												</div>
											</Card>
										</Link>
									</li>
								);
							})}
						</ul>
					</div>
				);
			})}
		</div>
	);
}

async function getCategories(brand: string) {
	const { data, error } = await api<WithPagination<TCategories>>({
		url: '/catalogo-produtos-por-marcas',
		strapiQueryParams: [
			// Só a foto principal de cada produto. O Strapi 5 recusa `*` junto de outro campo.
			'populate[produtos][populate][0]=principal',
			'pagination[limit]=1000',
			`filters[fornecedor][nome][$eq]=${brand}`,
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
}
