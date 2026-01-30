import React, { FC } from 'react';
import { Grid, Typography, Theme, Box } from '@mui/material';
import { Draggable, DroppableProvided, DraggableProvided } from 'react-beautiful-dnd';
import { Badge, TaskCard } from '@/components';
import { SwimlaneType, TaskType } from '@/utils/types';

type TaskContainerProps = {
	swimlane: SwimlaneType;
	provided: DroppableProvided;
	tasksData: TaskType[];
};

const styles = {
	container: {
		minHeight: 'calc(100vh - 240px)',
		border: (theme: Theme) => `1px solid ${theme.borderColor.searchField}`,
		borderRadius: '4px',
	},
	header: {
		backgroundColor: '#fff',
		borderBottom: '1px solid #E3F0F7',
		padding: '24px',
		borderRadius: '4px 4px 0 0',
		justifyContent: 'flex-start',
		alignItems: 'center',
	},
	title: {
		fontSize: '18px',
		lineHeight: '22px',
		color: (theme: Theme) => theme.textColor.dark,
	},
	droppableItem: {
		padding: '24px',
		display: 'flex',
		flexDirection: 'column',
		gap: '16px',
		overflowY: 'scroll',
		height: 'calc(100vh - 338px)',
	},
};

const Swimlane: FC<TaskContainerProps> = ({ tasksData = [], swimlane, provided }) => {
	const { title } = swimlane;

	return (
		<Box>
			<Grid container direction="column" sx={styles.container}>
				<Grid item>
					<Grid container sx={styles.header} gap={'10px'}>
						<Typography sx={styles.title}>{title}</Typography>
						<Badge count={tasksData.length} />
					</Grid>
				</Grid>
				<Grid item sx={styles.droppableItem} ref={provided.innerRef}>
					{tasksData.length > 0 &&
						tasksData.map((task: TaskType, index: number) => (
							<Draggable key={task.id} draggableId={task.id as string} index={index}>
								{(providedDraggable: DraggableProvided) => (
									<TaskCard task={task} provided={providedDraggable} />
								)}
							</Draggable>
						))}
				</Grid>
			</Grid>
			{provided.placeholder}
		</Box>
	);
};

export default Swimlane;
