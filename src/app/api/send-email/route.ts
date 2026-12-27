import { NextResponse } from 'next/server';
import { SendEmailResponse } from '@/@types/form';
import { api } from '@/company-api/api';
import * as contactTemplate from '@/lib/templates/contact';
import {
	chaveDoDesafio,
	desafioResolvido,
	esquecerEnvio,
	ipDoVisitante,
	jaEnviou,
	registrarEnvio,
} from '@/lib/turnstile';

const TOKEN_DO_DESAFIO = 'cf-turnstile-response';
const NAO_INFORMADO = 'Não informado';

// O formulário envia o texto 'undefined' nos campos opcionais que não foram tocados.
function limpar(value: FormDataEntryValue | null) {
	const texto = typeof value === 'string' ? value.trim() : '';
	return texto === 'undefined' ? '' : texto;
}

export async function POST(
	request: Request,
): Promise<
	NextResponse<SendEmailResponse | { error: string; desafio?: string }>
> {
	const formData = await request.formData().catch(() => null);

	if (!formData) {
		return NextResponse.json(
			{ error: 'Requisição inválida.' },
			{ status: 400 },
		);
	}

	// Lido e retirado aqui, porque todo campo que sobra vai para o e-mail.
	const token = limpar(formData.get(TOKEN_DO_DESAFIO));
	formData.delete(TOKEN_DO_DESAFIO);

	const templateData: Record<string, unknown> = {};

	formData.forEach((value, key) => {
		if (key !== 'message' && key !== 'Produto') {
			templateData[key] = limpar(value) || NAO_INFORMADO;
		}
	});

	const mensagem = limpar(formData.get('message'));
	const temDados = Object.values(templateData).some(
		(value) => value !== NAO_INFORMADO,
	);

	if (!mensagem && !temDados) {
		return NextResponse.json(
			{ error: 'Formulário sem dados.' },
			{ status: 400 },
		);
	}

	const desafio = chaveDoDesafio();
	const ip = ipDoVisitante(request);
	const primeiroEnvio = !jaEnviou(ip);

	if (desafio && !primeiroEnvio && !(await desafioResolvido(token))) {
		return NextResponse.json(
			{ error: 'Confirme que você não é um robô.', desafio },
			{ status: 403 },
		);
	}

	// Conta antes de enviar, para vários envios simultâneos não passarem todos como o primeiro.
	if (desafio) registrarEnvio(ip);

	const product = limpar(formData.get('Produto'));
	if (product) {
		templateData['Produto'] = product;
	}

	const message = mensagem
		? `<p><strong>Mensagem: </strong>${contactTemplate.escapeHtml(mensagem)}</p>`
		: '';

	const template = contactTemplate.createTemplate(templateData);

	const data = new Date().toLocaleString('pt-BR', {
		timeZone: 'America/Sao_Paulo',
	});

	// Sem destinatário: o Strapi envia para os e-mails publicados em "Email de envio".
	const body = new FormData();
	body.append(
		'subject',
		`${product ? 'Solicitação de Orçamento via Site' : 'Solicitação de Contato via Site'} (${data})`,
	);

	const greeting = `<p>Mensagem enviada pelo formulário do site.</p>`;
	body.append('message', greeting + template + message);

	let enviado = false;
	try {
		const resp = await api<SendEmailResponse>({
			url: '/email/send',
			fetchOptions: {
				method: 'POST',
				body,
			},
		});
		enviado = !resp.error;
		return NextResponse.json(resp);
	} finally {
		// O e-mail que não saiu não conta: o cliente tenta de novo sem desafio.
		if (!enviado && primeiroEnvio) esquecerEnvio(ip);
	}
}
