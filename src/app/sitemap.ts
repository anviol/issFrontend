import type { MetadataRoute } from 'next';
import { WithPagination } from '@/@types/api';
import { api } from '@/company-api/api';
import { getVideos } from '@/company-api/videos';
import { caminhoDoProduto, marcaOficial, SITE_URL } from '@/lib/seo';

// Sem isto o Next geraria o arquivo no build, quando não há CMS para consultar.
export const dynamic = 'force-dynamic';

type TCategoria = {
	attributes: {
		fornecedor: { data: { attributes: { nome: string } } | null };
		produtos: { data: { attributes: { nome: string; updatedAt: string } }[] };
	};
};

const paginas = [
	'/',
	'/sobre',
	'/eventos',
	'/videos',
	'/fale-conosco',
	'/documentos/termo-de-uso',
	'/documentos/politica-privacidade',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const { videos, error: erroNosVideos } = await getVideos();
	const { data, error } = await api<WithPagination<TCategoria>>({
		url: '/catalogo-produtos-por-marcas',
		strapiQueryParams: [
			'fields[0]=nome',
			'populate[fornecedor][fields][0]=nome',
			'populate[produtos][fields][0]=nome',
			'populate[produtos][fields][1]=updatedAt',
			'pagination[limit]=100',
		],
		fetchOptions: { cache: 'no-store' },
	});

	// Um sitemap sem os produtos ou os vídeos diria ao Google que eles saíram do site. Com erro, ele tenta depois.
	if (error) throw new Error(error.message);
	if (erroNosVideos) throw new Error(erroNosVideos.message);

	// Marca sem produto publicado fica de fora: a página dela só mostra o aviso de vazio.
	const marcas = new Set<string>();
	const produtos: MetadataRoute.Sitemap = [];

	for (const { attributes } of data) {
		const marca = marcaOficial(attributes.fornecedor.data?.attributes.nome);
		if (!marca) continue;

		for (const { attributes: produto } of attributes.produtos.data) {
			marcas.add(marca);
			produtos.push({
				url: SITE_URL + caminhoDoProduto(marca, produto.nome),
				lastModified: produto.updatedAt,
			});
		}
	}

	return [
		...paginas.map((caminho) => ({ url: SITE_URL + caminho })),
		...[...marcas].map((marca) => ({ url: `${SITE_URL}/produtos/${marca}` })),
		...produtos,
		...videos.map(({ caminho, atualizadoEm }) => ({
			url: SITE_URL + caminho,
			lastModified: atualizadoEm,
		})),
	];
}
