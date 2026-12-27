import { notFound } from 'next/navigation';
import { desenharPrevia, TAMANHO_DA_PREVIA } from '@/lib/previa';
import { getResumo } from './resumo';

export const alt = 'Foto do equipamento, com o modelo e a marca';
export const size = TAMANHO_DA_PREVIA;
export const contentType = 'image/png';

export default async function Image({
	params,
}: {
	params: Promise<{ brand: string; slug: string }>;
}) {
	const { brand, slug } = await params;
	const produto = await getResumo(brand, slug);
	if (!produto) notFound();

	return desenharPrevia({
		titulo: produto.modelo,
		apoio: [produto.tipo, produto.marca].filter(Boolean).join(' '),
		foto: produto.foto,
	});
}
