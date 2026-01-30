import React, { FC, useState } from 'react';
import { slice } from 'lodash';
import { Avatar, AvatarGroup as MuiAvatarGroup, Tooltip } from '@mui/material';
import { optimizeImg } from '@/utils/helpers';

type AvatarGroupProps = {
	data: Record<string, any>[];
	maxItems?: number;
	justifyContent?: string;
};

const styles = {
	avatarContainer: {
		width: '100%',
		height: '28px',
		'& .MuiAvatarGroup-avatar': {
			height: '28px',
			width: '28px',
			fontSize: '12px',
		},
	},
};

export const AvatarGroup: FC<AvatarGroupProps> = ({
	data,
	maxItems = 4,
	justifyContent = 'start',
}) => {
	const [tooltipOpen, setTooltipOpen] = useState<boolean>(false);

	const showRemainingUsers = (data: Record<string, any>[], maxItems: number) => {
		return slice(data, maxItems - 1, data.length)
			.map((item) => item.userName)
			.join('\n');
	};

	return (
		<Tooltip
			open={tooltipOpen}
			title={showRemainingUsers(data, maxItems)}
			componentsProps={{ tooltip: { sx: { whiteSpace: 'pre-line' } } }}
		>
			<MuiAvatarGroup
				max={maxItems}
				sx={{ ...styles.avatarContainer, justifyContent: justifyContent }}
				slotProps={{
					additionalAvatar: {
						onMouseEnter: () => setTooltipOpen(true),
						onMouseLeave: () => setTooltipOpen(false),
					},
				}}
			>
				{data.length > 0 &&
					data.map((item) => (
						<Tooltip title={item.userName || item.name} key={item.id}>
							<Avatar alt={item.name} src={optimizeImg(item.pictureUrl, 32)} />
						</Tooltip>
					))}
			</MuiAvatarGroup>
		</Tooltip>
	);
};
