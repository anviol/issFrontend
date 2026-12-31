import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

/** Tamanho que WhatsApp, LinkedIn e Facebook mostram inteiro. */
export const TAMANHO_DA_PREVIA = { width: 1200, height: 630 };

// Acima disto o PNG de algumas fotos passa de 300 KB, e o WhatsApp ignora imagem pesada.
const AREA_DA_FOTO = { width: 460, height: 350 };

const ler = (...caminho: string[]) => readFile(join(process.cwd(), ...caminho));

type Foto = { url: string; width: number; height: number; mime: string };

type Props = {
	titulo: string;
	apoio: string;
	foto?: Foto;
};

/** Imagem da prévia de um link, com a foto do produto quando houver. */
export async function desenharPrevia({ titulo, apoio, foto }: Props) {
	const [icone, regular, semiBold, imagem] = await Promise.all([
		ler('src', 'app', 'icon.png'),
		ler('src', 'assets', 'fonts', 'Poppins-Regular.ttf'),
		ler('src', 'assets', 'fonts', 'Poppins-SemiBold.ttf'),
		foto && baixar(foto),
	]);

	// Nome de modelo não tem espaço, então a letra diminui para ele caber em uma linha.
	const largura = imagem ? 560 : 1040;
	const maiorPalavra = Math.max(...titulo.split(' ').map((p) => p.length));
	// Título de vídeo é uma frase, e no tamanho dos modelos não caberia na altura.
	const maximo = titulo.length > 40 ? 52 : 76;
	const corpo = Math.min(maximo, Math.floor(largura / (maiorPalavra * 0.66)));

	return new ImageResponse(
		<div
			style={{
				width: '100%',
				height: '100%',
				display: 'flex',
				flexDirection: 'column',
				background: '#fff',
				color: '#1d1d1b',
				fontFamily: 'Poppins',
				borderBottom: '24px solid #fbba16',
			}}
		>
			<div
				style={{
					flex: 1,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					padding: '56px 72px 0',
				}}
			>
				<div style={{ display: 'flex', flexDirection: 'column', width: largura }}>
					<div
						style={{
							fontSize: corpo,
							fontWeight: 600,
							lineHeight: 1.15,
							textWrap: 'balance',
						}}
					>
						{titulo}
					</div>
					<div style={{ marginTop: 20, fontSize: 34, color: '#52525b' }}>
						{apoio}
					</div>
				</div>
				{imagem && foto && (
					<div
						style={{
							display: 'flex',
							...AREA_DA_FOTO,
							alignItems: 'center',
							justifyContent: 'center',
						}}
					>
						<img src={imagem} alt="" {...caber(foto, AREA_DA_FOTO)} />
					</div>
				)}
			</div>
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					gap: 20,
					padding: '0 72px 40px',
					fontSize: 32,
					fontWeight: 600,
				}}
			>
				<img
					src={`data:image/png;base64,${icone.toString('base64')}`}
					alt=""
					width={72}
					height={72}
				/>
				ISS Comércio
			</div>
		</div>,
		{
			...TAMANHO_DA_PREVIA,
			fonts: [
				{ name: 'Poppins', data: regular, weight: 400 },
				{ name: 'Poppins', data: semiBold, weight: 600 },
			],
			// O padrão é um ano. Assim a troca da foto ou do nome no CMS aparece no dia seguinte.
			headers: { 'Cache-Control': 'public, max-age=86400' },
		},
	);
}

/** O gerador só lê PNG e JPEG. Em outro formato, ou sem o CMS, a prévia sai sem a foto. */
async function baixar({ url, mime }: Foto) {
	if (!['image/png', 'image/jpeg'].includes(mime)) return undefined;

	const host = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL;
	// A capa de vídeo já vem com o endereço completo, e o host só entra no caminho do CMS.
	const resposta = await fetch(new URL(url, host), {
		cache: 'no-store',
		signal: AbortSignal.timeout(5000),
	}).catch(() => null);
	if (!resposta?.ok) return undefined;

	const dados = Buffer.from(await resposta.arrayBuffer());
	return `data:${mime};base64,${dados.toString('base64')}`;
}

function caber(foto: Foto, area: { width: number; height: number }) {
	const escala = Math.min(area.width / foto.width, area.height / foto.height);
	return {
		width: Math.round(foto.width * escala),
		height: Math.round(foto.height * escala),
	};
}
