import { renderToString } from 'react-dom/server';
import { Avatar, Box } from '@mui/material';

export const MentionItems = (props: Record<string, any>) => {
	return renderToString(
		<Box style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
			<Avatar
				src={props?.pictureUrl}
				alt={props?.value}
				style={{
					width: 32,
					height: 32,
					borderRadius: '50%',
					backgroundColor: 'rgb(189, 189, 189)',
					overflow: 'hidden',
					fill: 'rgb(255, 255, 255)',
					color: 'rgb(255, 255, 255)',
					textAlign: 'center',
				}}
			/>
			<Box style={{ fontFamily: 'MuseoSans', fontSize: '14px' }}>{props?.value}</Box>
		</Box>,
	);
};
