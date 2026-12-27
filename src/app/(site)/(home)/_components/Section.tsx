import { twMerge } from 'tailwind-merge';

type Props = {
	title: string;
	// Use h1 só quando a seção for o título principal da página.
	heading?: 'h1' | 'h2';
	id?: string;
	children?: React.ReactNode;
	className?: string;
	jumpToClassName?: string;
};

const Section = ({
	title,
	heading: Heading = 'h2',
	children,
	className,
	jumpToClassName,
	id,
}: Props) => {
	return (
		<div className={twMerge('mx-auto w-full max-w-page py-16', className)}>
			<span id={id} className={jumpToClassName} />
			<Heading id={id} className="mb-16 text-xl font-semibold sm:text-3xl">
				{title}
			</Heading>
			{children}
		</div>
	);
};

export { Section };
