import { RawToMarkdown } from '@/components/ReactMarkdown';

type Props = {
	data: string;
};

export const Supplies = ({ data }: Props) => {
	return (
		<div className="py-2">
			<ul className="list-inside list-disc">
				<RawToMarkdown
					text={data}
					className={'text-justify leading-9'}
					components={{
						h1: ({ node: _node, children, className: _className, ...props }) => {
							return (
								<h2
									className={
										'!my-[0.67em] !rounded !bg-muted !p-1 !px-4 !text-base !font-semibold'
									}
									{...props}
								>
									{children}
								</h2>
							);
						},
					}}
				/>
			</ul>
		</div>
	);
};
