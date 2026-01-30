import React, { useState, useRef, useEffect } from 'react';
import { debounce } from 'lodash';
import { Box, Grid, Theme, Typography } from '@mui/material';
import { useTaskService } from '@/store/services/task.service';
import { MentionItemType, TaskType } from '@/utils/types';
import { Editor } from '@/components';
import { DEFAULT_FORMAT_OPTIONS_WITH_MENTION } from '@/utils/constants';

const styles = {
	editorStyle: {
		height: '400px',
	},
	emptyEditorContainer: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		height: '450px',
		maxWidth: '630px',
		borderRadius: '8px',
		border: '1px solid #606e77',
	},
};

type SummaryContentProps = {
	task: TaskType;
	usersForMentions: MentionItemType[];
	handleUpdateSummary: (_key: string, _value: string) => void;
};

export const SummaryContent = ({
	task,
	usersForMentions,
	handleUpdateSummary,
}: SummaryContentProps) => {
	const [summary, setSummary] = useState<string>(task.summary || '');
	const [isMentionableUsersUpdated, setIsMentionableUsersUpdated] = useState(false);
	const { updateTask } = useTaskService();

	const saveHandler = useRef(
		debounce(async (summary) => {
			await updateTask(task.id, { summary } as TaskType, null);
			handleUpdateSummary('summary', summary);
		}, 1000),
	);

	useEffect(() => {
		setIsMentionableUsersUpdated(true);

		const timeout = setTimeout(() => {
			setIsMentionableUsersUpdated(false);
		}, 1000);

		return () => clearTimeout(timeout);
	}, [usersForMentions]);

	const handleChange = (editorText: string) => {
		const trimmedValue = editorText.trim();
		if (trimmedValue === '<p><br></p>') {
			setSummary('');
		} else {
			setSummary(editorText);
		}
		saveHandler.current(editorText);
	};

	return (
		<Box sx={{ height: '100%' }}>
			<Grid container direction={'column'} height={'100%'} gap={3} wrap="nowrap">
				<Grid item>
					<Typography fontSize="18px" color={(theme: Theme) => theme.textColor.primary}>
						Summary
					</Typography>
				</Grid>
				<Grid item>
					<Typography
						color={(theme: Theme) => theme.borderColor.divider}
						fontSize="12px"
						fontWeight="600"
					>
						Add a summary of the task.
					</Typography>
				</Grid>
				<Grid item flexGrow={1}>
					{isMentionableUsersUpdated ? (
						<Box sx={styles.emptyEditorContainer} />
					) : (
						<Editor
							onChange={handleChange}
							value={summary}
							customStyles={styles.editorStyle}
							formatOptions={DEFAULT_FORMAT_OPTIONS_WITH_MENTION}
							atValues={usersForMentions}
						/>
					)}
				</Grid>
			</Grid>
		</Box>
	);
};
