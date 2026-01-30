import React, { FC, Fragment, useCallback, useEffect, useRef } from 'react';
import ReactQuill, { Quill } from 'react-quill';
import 'quill-mention';
import 'quill-mention/dist/quill.mention.css';
import 'react-quill/dist/quill.snow.css';
import { InputLabel } from '@mui/material';
import { MentionItems } from './MentionItems';
import { MentionItemType } from '@/utils/types';

var Link = Quill.import('formats/link');

type QuillEditorProps = {
	atValues?: { id: string; value: string }[];
	onChange?: (value: string, e: any) => void;
	height?: string;
	toolbarOptions?: Record<string, any>;
	formatOptions?: string[];
	value?: string;
	showToolbar?: boolean;
	customStyles?: Record<string, any>;
	placeholder?: string;
	label?: string;
	propagation?: boolean;
};

const styles = {
	label: {
		fontSize: 13,
		fontWeight: 600,
		paddingBottom: 1,
		color: 'text.primary',
		lineHeight: '15.6px',
	},
};

const QuillEditor: FC<QuillEditorProps> = ({
	atValues = [],
	showToolbar = true,
	customStyles,
	value,
	onChange,
	toolbarOptions,
	formatOptions,
	placeholder,
	label,
	propagation = false,
}) => {
	const reference = useRef(null);

	const sourceCallback = useCallback(
		async (
			searchTerm: string,
			renderItem: (arg0: MentionItemType[] | undefined, arg1: string) => void,
			mentionChar: string,
		) => {
			if (atValues?.length > 0) {
				let values: MentionItemType[] = [];

				if (mentionChar === '@') {
					values = [...atValues];
				}

				if (searchTerm.length === 0) {
					renderItem(values, searchTerm);
				} else if (values) {
					const matches = atValues.filter((item: MentionItemType) =>
						item.value.toLowerCase().includes(searchTerm.toLowerCase()),
					);
					renderItem(matches, searchTerm);
				}
			}
		},
		[atValues],
	);

	const modules = {
		...(atValues.length > 0 && {
			mention: {
				allowedChars: /^[A-Za-z\sÅÄÖåäö]*$/,
				mentionDenotationChars: ['@'],
				source: sourceCallback,
				renderItem: MentionItems,
			},
		}),
		...(showToolbar
			? {
					toolbar: toolbarOptions || [
						[{ header: [1, 2, 3, 4, 5, 6, false] }],
						['bold', 'italic', 'underline', 'strike', 'blockquote'],
						[
							{ list: 'ordered' },
							{ list: 'bullet' },
							{ list: 'check' },
							{ indent: '-1' },
							{ indent: '+1' },
						],
						['image', 'code-block', 'link'],
						[{ background: [] }],
						[{ color: [] }],
					],
			  }
			: {
					toolbar: false,
			  }),
	};

	const formats = formatOptions || [
		'header',
		'font',
		'size',
		'bold',
		'italic',
		'underline',
		'strike',
		'blockquote',
		'list',
		'bullet',
		'indent',
		'link',
		'image',
		'code-block',
		'color',
		'background',
	];

	useEffect(() => {
		class CustomLink extends Link {
			static sanitize(url: string) {
				let value = super.sanitize(url);
				if (value) {
					for (let i = 0; i < this.PROTOCOL_WHITELIST.length; i++) {
						if (value.startsWith(this.PROTOCOL_WHITELIST[i])) {
							return value;
						}
					}
					return `http://${value}`;
				}
				return value;
			}
		}
		Quill.register(CustomLink);
	}, []);

	return (
		<>
			{label && <InputLabel sx={styles.label}>{label}</InputLabel>}
			<ReactQuill
				style={{
					color: '#0B0E1E',
					...customStyles,
				}}
				theme="snow"
				ref={reference}
				modules={modules}
				onChange={onChange}
				formats={formats}
				value={value}
				placeholder={placeholder}
				onKeyDown={
					propagation
						? (e) => {
								e.stopPropagation();
						  }
						: undefined
				}
			/>
		</>
	);
};

export default QuillEditor;
