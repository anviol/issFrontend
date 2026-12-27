import { notFound } from 'next/navigation';
import { WithPagination } from '@/@types/api';
import { api } from './api';

type TSocialLink = {
	id: number;
	attributes: {
		rede: string;
		link: string;
	};
};

type TContactInfo = {
	data: {
		id: number;
		attributes: {
			celular: string;
			whatsapp: string;
			endereco: string;
			telefone: string;
		};
	};
};

export const getSocials = async () => {
	const { data, error } = await api<WithPagination<TSocialLink>>({
		url: '/rede-socials',
		fetchOptions: {
			cache: 'no-store',
		},
	});

	if (error) {
		if (error.status === 404) return [];
	}

	return data;
};

export const getContacts = async () => {
	const { data, error } = await api<TContactInfo>({
		url: '/rodape',
		fetchOptions: {
			next: { revalidate: 3600 * 24 },
		},
	});

	if (error) {
		if (error.status === 404) notFound();
	}

	return data.attributes;
};
