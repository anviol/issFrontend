import { desenharPrevia, TAMANHO_DA_PREVIA } from '@/lib/previa';

// Prévia das páginas sem imagem própria. É gerada uma vez, no build.
export const alt = 'ISS Comércio: plotters e impressoras Mimaki no Brasil';
export const size = TAMANHO_DA_PREVIA;
export const contentType = 'image/png';

export default function Image() {
	return desenharPrevia({
		titulo: 'Plotters e impressoras Mimaki no Brasil',
		apoio: 'Dealer oficial Mimaki, com consultoria e suporte técnico',
	});
}
