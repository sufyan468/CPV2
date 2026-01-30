import React, { useState, useEffect, useRef } from 'react';
import { debounce } from 'lodash';
import { Box, Grid, Theme, Typography } from '@mui/material';
import { useTaskService } from '@/store/services/task.service';
import { MentionItemType, TaskType } from '@/utils/types';
import { Editor } from '@/components';
import { DEFAULT_FORMAT_OPTIONS_WITH_MENTION } from '@/utils/constants';

const styles = {
	editorStyle: {
		height: '450px',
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

type NotesProps = {
	task: TaskType;
	usersForMentions: MentionItemType[];
	handleUpdateNotes: (_key: string, _value: string) => void;
};

export const Notes = ({ task, usersForMentions, handleUpdateNotes }: NotesProps) => {
	const [notes, setNotes] = useState<string>(task.notes || '');
	const [isMentionableUsersUpdated, setIsMentionableUsersUpdated] = useState(false);
	const { updateTask } = useTaskService();

	const saveHandler = useRef(
		debounce(async (notes) => {
			await updateTask(task.id, { notes } as TaskType, null);
			handleUpdateNotes('notes', notes);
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
			setNotes('');
		} else {
			setNotes(editorText);
		}
		saveHandler.current(editorText);
	};

	return (
		<Box sx={{ height: '100%' }}>
			<Grid container direction={'column'} height={'100%'} gap={3} wrap="nowrap">
				<Grid item>
					<Typography fontSize="18px" color={(theme: Theme) => theme.textColor.primary}>
						Notes
					</Typography>
				</Grid>
				<Grid item flexGrow={1}>
					{isMentionableUsersUpdated ? (
						<Box sx={styles.emptyEditorContainer} />
					) : (
						<Editor
							onChange={handleChange}
							value={notes}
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
