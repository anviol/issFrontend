import type { Metadata } from 'next';
import { api } from '@/company-api/api';
import { ClientForm } from '../ClientForm';
import { notFound } from 'next/navigation';
import { TFormOptions } from '@/@types/form';

// O endereço com o produto só preenche o formulário, então o canônico é o mesmo para todos.
export const metadata: Metadata = {
	title: 'Fale conosco e peça um orçamento',
	description:
		'Fale com a ISS Comércio: orçamento de plotters e impressoras Mimaki, consultoria e suporte técnico para impressão digital.',
	alternates: { canonical: '/fale-conosco' },
};

export default async function Contact({
	params,
}: {
	params: Promise<{ product?: string[] }>;
}) {
	const { product } = await params;
	const data = await getDate();

	return (
		<div>
			<ClientForm
				fields={data}
				product={product?.[0] ? decodeURIComponent(product[0]) : null}
			/>
		</div>
	);
}

const getDate = async () => {
	const { error, data } = await api<TFormOptions>({
		url: '/formularios',
		strapiQueryParams: ['populate=*', 'pagination[limit]=1000'],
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
