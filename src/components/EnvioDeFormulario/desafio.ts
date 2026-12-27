const SCRIPT =
	'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

type Turnstile = {
	render: (area: HTMLElement, opcoes: Record<string, unknown>) => string;
	remove: (id: string) => void;
};

declare global {
	interface Window {
		turnstile?: Turnstile;
	}
}

let carregamento: Promise<void> | undefined;

// Só carrega quando o servidor pede o desafio: quem envia uma vez não fala com a Cloudflare.
function carregarScript() {
	carregamento ??= new Promise<void>((resolve, reject) => {
		const script = document.createElement('script');
		script.src = SCRIPT;
		script.onload = () => resolve();
		script.onerror = () => {
			script.remove();
			carregamento = undefined;
			reject(new Error('O Turnstile não carregou'));
		};
		document.head.append(script);
	});
	return carregamento;
}

/** Mostra a caixa "não sou robô" dentro da área e devolve o token quando ela for resolvida. */
export async function resolverDesafio(area: HTMLElement, chave: string) {
	await carregarScript();

	const { turnstile } = window;
	if (!turnstile) throw new Error('O Turnstile não carregou');

	let id: string | undefined;
	try {
		return await new Promise<string>((resolve, reject) => {
			const falhar = () => {
				reject(new Error('O desafio não foi resolvido'));
				return true;
			};
			id = turnstile.render(area, {
				sitekey: chave,
				language: 'pt-br',
				theme: 'light',
				size: 'flexible',
				callback: resolve,
				'error-callback': falhar,
				'unsupported-callback': falhar,
			});
		});
	} finally {
		if (id) turnstile.remove(id);
	}
}
