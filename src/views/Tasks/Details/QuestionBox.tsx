import React, { FC } from 'react';
import { Typography, Theme, Grid } from '@mui/material';
import { Select, TextField, Chip } from '@/components';

type Props = {
	questionLabel: string;
	questionText: string;
	chipLabel: string;
	responseText: string;
	isTextField?: boolean;
	isSelect?: boolean;
	isTextArea?: boolean;
};

const styles = {
	responseBox: {
		background: '#FFFBF8',
		border: ' 1px solid #995211',
		borderRadius: '8px',
		p: '16px',
	},
	boxText: {
		fontSize: '13px',
		color: 'text.secondary',
		lineHeight: '16px',
	},
	chip: {
		background: '#E69D59',
	},
	textField: {
		'& .MuiInputBase-root': {
			width: '100%',
			borderRadius: '8px',
			background: (theme: Theme) => theme.palette.secondary.main,
			p: '15px',
			input: {
				'&::placeholder': {
					color: '#606E77',
					opacity: 1,
				},
				height: 'inherit',
				fontSize: '13px',
				lineHeight: '15.6px',
				padding: 0,
			},
			fieldset: {
				borderColor: (theme: Theme) => theme.palette.text.primary,
			},
			'&.Mui-focused fieldset': {
				borderColor: (theme: Theme) => theme.palette.text.primary,
			},
			'&:hover fieldset': {
				borderColor: (theme: Theme) => theme.palette.text.primary,
			},
		},
	},
};

const QuestionBox: FC<Props> = ({
	questionLabel,
	isTextField,
	isSelect,
	isTextArea,
	questionText,
	chipLabel,
	responseText,
}) => {
	return (
		<Grid container direction={'column'} gap="16px" mb="40px">
			<Grid item>
				{isTextField && (
					<TextField
						label={questionLabel}
						placeholder={questionText}
						customStyle={styles.textField}
					/>
				)}
				{isSelect && (
					<Select
						name="select survey"
						label={questionLabel}
						placeholder={questionText}
						options={[]}
						onChange={() => {}}
					/>
				)}
				{isTextArea && (
					<TextField
						label={questionLabel}
						placeholder={questionText}
						multiline
						rows={5}
						customStyle={styles.textField}
					/>
				)}
			</Grid>
			<Grid item sx={styles.responseBox}>
				<Chip label={chipLabel} customStyle={styles.chip} />
				<Typography sx={styles.boxText}>{responseText}</Typography>
			</Grid>
		</Grid>
	);
};

export default QuestionBox;
