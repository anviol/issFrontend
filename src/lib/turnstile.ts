// O "não sou robô" da Cloudflare (Turnstile). O primeiro envio de cada visitante passa direto, e
// os seguintes, nas próximas 24 horas, pedem o desafio. Quem conta é o servidor, pelo IP: se
// fosse o navegador, um robô só precisaria ignorar a regra.
//
// Os IPs ficam só na memória deste processo, somem em 24 horas ou quando o site reinicia, e não
// vão para log nem banco. Sem as duas chaves configuradas, o desafio fica desligado.
const JANELA = 24 * 60 * 60 * 1000;
const VERIFICACAO =
	process.env.TURNSTILE_VERIFY_URL ||
	'https://challenges.cloudflare.com/turnstile/v0/siteverify';

const envios = new Map<string, NodeJS.Timeout>();

/** A chave pública do desafio, ou null quando ele está desligado. */
export function chaveDoDesafio() {
	const { TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY } = process.env;
	return TURNSTILE_SITE_KEY && TURNSTILE_SECRET_KEY ? TURNSTILE_SITE_KEY : null;
}

/** O Caddy descarta o X-Forwarded-For que o visitante manda e grava o IP real. */
export function ipDoVisitante(request: Request) {
	const ips = request.headers.get('x-forwarded-for')?.split(',') ?? [];
	return ips.at(-1)?.trim() || 'desconhecido';
}

export const jaEnviou = (ip: string) => envios.has(ip);

/** Anota o IP e o descarta em 24 horas, o prazo prometido na Política de Privacidade. */
export function registrarEnvio(ip: string) {
	clearTimeout(envios.get(ip));
	envios.set(ip, setTimeout(() => envios.delete(ip), JANELA).unref());
}

export function esquecerEnvio(ip: string) {
	clearTimeout(envios.get(ip));
	envios.delete(ip);
}

/** Confirma com a Cloudflare que o token é verdadeiro. Cada token vale uma vez só. */
export async function desafioResolvido(token: string) {
	if (!token) return false;

	try {
		const resp = await fetch(VERIFICACAO, {
			method: 'POST',
			body: new URLSearchParams({
				secret: process.env.TURNSTILE_SECRET_KEY ?? '',
				response: token,
			}),
			signal: AbortSignal.timeout(10_000),
		});
		const { success } = await resp.json();
		return success === true;
	} catch (erro) {
		console.error('Turnstile: a verificação não respondeu.', erro);
		return false;
	}
}
