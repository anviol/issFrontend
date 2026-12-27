'use client';

import { useCallback } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { PatternFormat } from 'react-number-format';
import { toast } from 'react-toastify';

import { Button } from '@/components/ui/button';
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Section } from '../(home)/_components/Section';
import { Label } from '@/components/ui/label';
import { SendEmailResponse, TFormOptions } from '@/@types/form';

type BuiltSchema = {
	email: string;
	message: string;
	[key: string]: string;
};

type Props = {
	fields: TFormOptions['data'];
	product: string | null;
};

export const ClientForm = ({ fields: allFields, product }: Props) => {
	// O e-mail é um campo fixo. Um campo igual cadastrado no CMS pediria o dado duas vezes.
	const fields = allFields.filter(
		({ attributes }) => !/^e-?mail$/i.test(attributes.campo.trim()),
	);
	const formSchema = buildSchema(fields);

	const form = useForm<Valores>({
		resolver: zodResolver(formSchema),
		// Começar com texto vazio, e não com undefined, é o que faz o reset apagar o que está na tela.
		defaultValues: valoresVazios([
			'email',
			'message',
			...fields.map(({ attributes }) => attributes.campo),
		]),
	});

	async function onSubmit(values: Valores) {
		try {
			await toast.promise(sendMail(values as BuiltSchema), {
				pending: 'Enviando sua requisição',
				success: 'Requisição enviada com sucesso!',
				error:
					'Não foi possível enviar sua requisição. Por favor, tente novamente.',
			});
			form.reset();
		} catch {
			// O toast já avisou do erro, e os campos continuam preenchidos para o cliente tentar de novo.
		}
	}

	const sendMail = useCallback(
		async (props: BuiltSchema) => {
			const { email, ...formData } = props;

			const body = new FormData();

			body.append('E-mail', email);

			Object.entries(formData).forEach(([key, value]) => {
				body.append(key, value);
			});

			body.append('Produto', product || '');

			const resp = await fetch(`/api/send-email`, {
				method: 'POST',
				body: body,
			});

			const respJson: SendEmailResponse & { error: string } = await resp.json();

			const { info, error } = respJson;

			if (error || !info.response.startsWith('250')) {
				throw new Error('Erro ao enviar email');
			}
		},
		[product],
	);

	return (
		<Section
			heading="h1"
			title="Entre em contato conosco"
			className="pb-40"
		>
			{product && (
				<div className="mb-8">
					<Label htmlFor="product">{'Produto'}</Label>
					<Input id={'product'} value={product} readOnly disabled />
				</div>
			)}

			<Form {...form}>
				<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2">
					<FormField
						control={form.control}
						name="email"
						render={({ field }) => (
							<FormItem className="flex h-full flex-col space-y-1">
								<FormLabel>
									Email <span className="text-red-500"> *</span>
								</FormLabel>
								<FormControl>
									<Input placeholder={'Email'} {...field} />
								</FormControl>

								<FormMessage />
							</FormItem>
						)}
					/>

					{fields.map(({ id, attributes }) => {
						const { campo, obrigatorio } = attributes;
						const placeholder =
							campo === 'Telefone' || campo === 'Whatsapp'
								? '(DD) 99999-9999'
								: campo;

						const format = maskByInputName(campo);

						return (
							<FormField
								key={String(id)}
								control={form.control}
								name={campo}
								render={({ field }) => (
									<FormItem>
										<FormLabel>
											{campo}
											{obrigatorio && <span className="text-red-500"> *</span>}
										</FormLabel>
										<FormControl>
											{format ? (
												<PatternFormat
													format={format}
													{...field}
													placeholder={placeholder}
													customInput={Input}
												/>
											) : (
												<Input placeholder={placeholder} {...field} />
											)}
										</FormControl>

										<FormMessage />
									</FormItem>
								)}
							/>
						);
					})}

					<FormField
						control={form.control}
						name="message"
						render={({ field }) => (
							<FormItem className="flex h-full flex-col space-y-1">
								<FormLabel>
									Mensagem <span className="text-red-500"> *</span>
								</FormLabel>
								<FormControl>
									<Textarea
										className="min-h-44 max-w-full"
										placeholder="Digite sua mensagem"
										{...field}
									/>
								</FormControl>

								<FormMessage />
							</FormItem>
						)}
					/>

					<Button
						size="lg"
						className="w-full bg-issYellow px-10 text-lg text-black hover:bg-issYellow hover:brightness-90 md:w-auto"
						type="submit"
					>
						Enviar
					</Button>
				</form>
			</Form>
		</Section>
	);
};

// Campo vazio conta como não preenchido: o opcional passa, e o obrigatório pede o preenchimento,
// em vez de reclamar do formato. Vale para o campo apagado e para o formulário limpo após o envio.
const vazioParaUndefined = (value: string | undefined) =>
	value !== undefined && !value.trim() ? undefined : value;

const valoresVazios = (nomes: string[]): Valores =>
	Object.fromEntries(nomes.map((nome) => [nome, '']));

// Todo campo recebe texto e devolve texto, ou nada quando é opcional e ficou vazio.
type Campo = z.ZodType<string | undefined, string | undefined>;
type Valores = Record<string, string | undefined>;

function buildSchema(fields: TFormOptions['data']) {
	const schemaShape: Record<string, Campo> = {
		email: z.preprocess(
			vazioParaUndefined,
			z.string({ message: 'campo obrigatório' }).email(`e-mail inválido.`),
		),
		message: z.preprocess(
			vazioParaUndefined,
			z
				.string({ message: 'campo obrigatório' })
				.min(10, {
					message: 'Deve conter pelo menos 10 caracteres.',
				})
				.max(250, {
					message: 'Deve conter no máximo 250 caracteres.',
				}),
		),
	};

	const phoneNumberRegex = /^\(?\d{2}\)?\s?(9?\d{4})-?\d{4}$/;

	fields.forEach(({ attributes }) => {
		let schema;

		const { campo, obrigatorio } = attributes;

		switch (campo) {
			case 'Telefone':
			case 'Whatsapp':
				schema = z
					.string({ message: 'campo obrigatório' })
					.regex(phoneNumberRegex, `formato de telefone inválido`);
				break;
			default:
				schema = z
					.string({ message: 'campo obrigatório' })
					.trim()
					.min(1, { message: 'campo obrigatório' });
		}

		schemaShape[campo] = z.preprocess(
			vazioParaUndefined,
			obrigatorio ? schema : schema.optional(),
		);
	});

	return z.object(schemaShape);
}

// receive input name and return input mask pattern based on the name
function maskByInputName(inputName: string) {
	const phoneMask = '(##) #####-####';
	const cpfMask = '###.###.###-##';
	const cnpjMask = '##.###.###/####-##';
	const cepMask = '#####-###';

	switch (inputName.toLowerCase()) {
		case 'telefone':
		case 'whatsapp':
			return phoneMask;
		case 'cpf':
			return cpfMask;
		case 'cnpj':
			return cnpjMask;
		case 'cep':
			return cepMask;
		default:
			return '';
	}
}
