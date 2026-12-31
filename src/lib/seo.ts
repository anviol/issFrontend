import { extraLinks } from '@/components/Header/menu-links';

/** Endereço oficial. Vale também fora de produção, para uma cópia do site não competir com ele. */
export const SITE_URL = 'https://www.isscomercio.com.br';

const marcas = extraLinks.flatMap(({ brands = [] }) =>
	brands.map(({ title }) => title),
);

/**
 * Nome da marca como está no menu. O CMS ignora maiúsculas, então /produtos/mimaki abre o
 * mesmo catálogo de /produtos/Mimaki, e só um dos dois endereços pode ir para o Google.
 */
export const marcaOficial = (nome = '') =>
	marcas.find((marca) => marca.toLowerCase() === nome.toLowerCase());

export const caminhoDoProduto = (marca: string, nome: string) =>
	`/produtos/${marca}/${encodeURIComponent(nome)}`;

/**
 * Nome do modelo como o cliente procura. No CMS ele vem repartido de formas diferentes:
 * JV330 + 130 é JV330-130, JV200 + JV200 Series é JV200 Series, e AR + CG é CG AR.
 */
export function nomeDoModelo(serie: string, nome: string) {
	if (nome.toLowerCase().includes(serie.toLowerCase())) return nome;
	if (/^\d{2}/.test(nome)) return `${serie}-${nome}`;
	return `${nome} ${serie}`;
}

/** Texto em uma linha, cortado entre palavras no tamanho que o Google costuma mostrar. */
export function resumir(texto: string, limite = 160) {
	const linha = texto.replace(/\s+/g, ' ').trim();
	if (linha.length <= limite) return linha;
	const corte = linha.slice(0, limite - 1);
	return `${corte.slice(0, corte.lastIndexOf(' '))}…`;
}

/** (31) 3333-4444 vira +553133334444, o formato que os buscadores pedem. */
export function telefoneInternacional(telefone: string) {
	const numeros = telefone.replace(/\D/g, '');
	return numeros.length <= 11 ? `+55${numeros}` : `+${numeros}`;
}

/** Caminho até a página, que o Google pode mostrar no lugar do endereço. */
export const trilha = (...passos: [nome: string, caminho: string][]) => ({
	'@type': 'BreadcrumbList',
	itemListElement: [['Início', '/'], ...passos].map(([name, caminho], i) => ({
		'@type': 'ListItem',
		position: i + 1,
		name,
		item: SITE_URL + caminho,
	})),
});

/**
 * Título legível para os buscadores e o código do YouTube no fim, que identifica o vídeo. Se
 * o título mudar no CMS, o endereço antigo continua abrindo e o canônico aponta para o novo.
 */
export function slugDoVideo(titulo: string, youtubeId: string) {
	const texto = titulo
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
	return `${texto}-${youtubeId}`;
}
