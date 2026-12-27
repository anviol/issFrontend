/**
 * Dados estruturados (schema.org), lidos por buscadores e IAs. Só descreve o que a página já
 * mostra. O `<` vai escapado porque um texto do CMS com `</script>` fecharia a tag.
 */
export function JsonLd({ grafo }: { grafo: object[] }) {
	return (
		<script
			type="application/ld+json"
			dangerouslySetInnerHTML={{
				__html: JSON.stringify({
					'@context': 'https://schema.org',
					'@graph': grafo,
				}).replace(/</g, '\\u003c'),
			}}
		/>
	);
}
