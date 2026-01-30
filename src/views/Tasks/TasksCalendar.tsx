import React, { FC } from 'react';
import Image from 'next/image';
import { Grid, Theme, ButtonGroup, Button, Typography } from '@mui/material';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import moment from 'moment';
import {
	ArrowBackIos as ArrowBackIosIcon,
	ArrowForwardIos as ArrowForwardIosIcon,
} from '@mui/icons-material';
import { eventsData } from '@/utils/events';
import CalendarIcon from '@/assets/icons/calendar.svg';

moment.locale('en-GB');
const localizer = momentLocalizer(moment);

interface CustomToolbarProps {
	date: Date;
	onNavigate: (_view: 'PREV' | 'NEXT' | 'TODAY') => void;
}

const styles = {
	heading: {
		fontSize: '18px',
		lineHeight: '22px',
		color: (theme: Theme) => theme.textColor.primary,
		display: 'flex',
		alignItems: 'center',
	},
	viewButtons: {
		height: '39px',
		width: '47px',
		'&:hover': {
			background: (theme: Theme) => theme.borderColor.searchField,
		},
	},
};

const CustomToolbar: FC<CustomToolbarProps> = ({ date, onNavigate }) => {
	const goToBack = () => {
		onNavigate('PREV');
	};

	const goToNext = () => {
		onNavigate('NEXT');
	};

	const goToToday = () => {
		onNavigate('TODAY');
	};

	return (
		<Grid container justifyContent="space-between" px={3} py={2}>
			<Typography sx={styles.heading}>
				{moment(date).format('MMMM')} {moment(date).format('YYYY')}
			</Typography>
			<ButtonGroup size="small" aria-label="small button group">
				<Button key="back" onClick={goToBack} sx={styles.viewButtons}>
					<ArrowBackIosIcon sx={{ fontSize: '12px', color: '#606E77' }} />
				</Button>
				<Button key="calender" onClick={goToToday} sx={styles.viewButtons}>
					<Image src={CalendarIcon} alt="Calendar" />
				</Button>
				<Button key="next" onClick={goToNext} sx={styles.viewButtons}>
					<ArrowForwardIosIcon
						fontSize="small"
						sx={{ fontSize: '12px', color: '#606E77' }}
					/>
				</Button>
			</ButtonGroup>
		</Grid>
	);
};

const TasksCalendar: FC = () => {
	return (
		<Calendar
			selectable
			views={['day', 'month']}
			components={{ toolbar: CustomToolbar as any }}
			localizer={localizer}
			defaultDate={new Date()}
			defaultView="month"
			events={eventsData}
			style={{ height: 'calc(100vh - 189px)', background: 'white' }}
			onSelectEvent={(event) => alert(event.title)}
		/>
	);
};

export default TasksCalendar;
