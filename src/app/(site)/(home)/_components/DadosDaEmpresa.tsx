import { JsonLd } from '@/components/JsonLd';
import { getContacts, getSocials } from '@/company-api/contato';
import { SITE_URL, telefoneInternacional } from '@/lib/seo';
import { ensureHttps } from '@/lib/utils';

/** Ficha da ISS para buscadores e IAs, com o contato e as redes que o rodapé mostra. */
export async function DadosDaEmpresa() {
	// Sem o CMS, quem mostra o erro é o rodapé. A ficha só deixa de sair.
	const dados = await Promise.all([getContacts(), getSocials()]).catch(
		() => null,
	);
	if (!dados) return null;

	const [contato, redes] = dados;
	const empresa = `${SITE_URL}/#empresa`;

	return (
		<JsonLd
			grafo={[
				{
					'@type': 'Organization',
					'@id': empresa,
					name: 'ISS Comércio',
					url: SITE_URL,
					logo: `${SITE_URL}/icon.png`,
					description:
						'Dealer oficial Mimaki no Brasil: plotters e impressoras de grande formato, consultoria e suporte técnico.',
					telephone: telefoneInternacional(contato.telefone),
					// O CMS guarda o endereço em um campo só, então vai inteiro na primeira linha.
					address: {
						'@type': 'PostalAddress',
						streetAddress: contato.endereco,
						addressCountry: 'BR',
					},
					sameAs: (redes ?? []).map(({ attributes }) =>
						ensureHttps(attributes.link),
					),
				},
				{
					'@type': 'WebSite',
					'@id': `${SITE_URL}/#site`,
					name: 'ISS Comércio',
					url: SITE_URL,
					inLanguage: 'pt-BR',
					publisher: { '@id': empresa },
				},
			]}
		/>
	);
}
