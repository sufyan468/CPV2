export interface EventData {
	id?: number | string;
	title: string;
	allDay?: boolean;
	start: string | Date;
	end: string | Date;
	desc?: string;
	type?: string;
}

export const eventsData: EventData[] = [
	{
		id: 0,
		title: 'All Day Event very long title',
		allDay: true,
		type: 'todo',
		start: new Date(2023, 3, 1).toISOString(),
		end: new Date(2023, 3, 1).toISOString(),
	},
	{
		id: 1,
		title: 'Long Event',
		start: new Date(2023, 3, 4).toISOString(),
		end: new Date(2023, 3, 4).toISOString(),
	},
	{
		id: 2,
		title: 'Some Event',
		start: new Date(2023, 3, 4).toISOString(),
		end: new Date(2023, 3, 4).toISOString(),
	},
	{
		id: 3,
		title: 'Conference',
		start: new Date(2023, 3, 4).toISOString(),
		end: new Date(2023, 3, 4).toISOString(),
		desc: 'Big conference for important people',
	},
	{
		id: 5,
		title: 'Meeting',
		start: new Date(2023, 2, 10).toISOString(),
		end: new Date(2023, 2, 10).toISOString(),
		desc: 'Pre-meeting meeting, to prepare for the meeting',
	},
	{
		id: 5,
		title: 'Long Meeting',
		start: new Date(2023, 2, 10).toISOString(),
		end: new Date(2023, 2, 10).toISOString(),
		desc: 'Pre-meeting meeting, to prepare for the meeting',
	},
];
