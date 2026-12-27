'use client';

import { useCallback, useRef } from 'react';
import { SendEmailResponse } from '@/@types/form';
import { resolverDesafio } from './desafio';

type Resposta = Partial<SendEmailResponse> & {
	error?: unknown;
	// Chave pública do Turnstile. Vem quando o servidor exige o desafio antes de enviar.
	desafio?: string;
};

async function postar(body: FormData): Promise<Resposta> {
	const resp = await fetch('/api/send-email', { method: 'POST', body });
	return resp.json();
}

/**
 * Envio dos formulários do site. Coloque `areaDoDesafio` em uma div perto do botão: a caixa "não
 * sou robô" aparece nela quando o servidor pede, e o envio continua sozinho depois.
 */
export function useEnvioDeFormulario() {
	const areaDoDesafio = useRef<HTMLDivElement>(null);

	const enviar = useCallback(async (body: FormData) => {
		let resposta = await postar(body);

		if (resposta.desafio && areaDoDesafio.current) {
			const token = await resolverDesafio(
				areaDoDesafio.current,
				resposta.desafio,
			);
			body.set('cf-turnstile-response', token);
			resposta = await postar(body);
		}

		if (resposta.error || !resposta.info?.response.startsWith('250')) {
			throw new Error('Erro ao enviar email');
		}
	}, []);

	return { areaDoDesafio, enviar };
}
