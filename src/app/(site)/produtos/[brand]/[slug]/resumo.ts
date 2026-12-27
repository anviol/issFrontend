import { cache } from 'react';
import { api } from '@/company-api/api';
import { marcaOficial, nomeDoModelo } from '@/lib/seo';

type TProdutoResumido = {
	data: {
		attributes: {
			nome: string;
			serie: string;
			breveDecricao: string;
			principal: {
				data: {
					attributes: {
						url: string;
						width: number;
						height: number;
						mime: string;
					};
				} | null;
			};
			catalogo_produtos_por_marca: {
				data: {
					attributes: {
						nome: string;
						fornecedor: { data: { attributes: { nome: string } } | null };
					};
				} | null;
			};
		};
	}[];
};

/**
 * O que título, prévia do link e dados estruturados usam, com a marca, que a consulta da
 * página não traz. Sem o produto ou com erro no CMS, devolve undefined: quem responde é a
 * própria página.
 */
export const getResumo = cache(async (marcaDaUrl: string, slug: string) => {
	const resposta = await api<TProdutoResumido>({
		url: '/produtos',
		strapiQueryParams: [
			'fields[0]=nome',
			'fields[1]=serie',
			'fields[2]=breveDecricao',
			'populate[principal][fields][0]=url',
			'populate[principal][fields][1]=width',
			'populate[principal][fields][2]=height',
			'populate[principal][fields][3]=mime',
			'populate[catalogo_produtos_por_marca][fields][0]=nome',
			'populate[catalogo_produtos_por_marca][populate][fornecedor][fields][0]=nome',
			`filters[nome][$eq]=${encodeURIComponent(decodeURIComponent(slug))}`,
		],
		fetchOptions: { cache: 'no-store' },
	}).catch(() => null);

	const produto = resposta?.data?.[0]?.attributes;
	if (!produto) return undefined;

	const categoria = produto.catalogo_produtos_por_marca.data?.attributes;

	return {
		nome: produto.nome,
		descricao: produto.breveDecricao,
		foto: produto.principal.data?.attributes,
		modelo: nomeDoModelo(produto.serie, produto.nome),
		tipo: categoria?.nome ?? 'Produto',
		// A página abre com qualquer marca no endereço. A que vale é a do cadastro.
		marca:
			marcaOficial(categoria?.fornecedor.data?.attributes.nome) ??
			marcaOficial(marcaDaUrl),
	};
});
