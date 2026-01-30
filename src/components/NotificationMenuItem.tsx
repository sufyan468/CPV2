import React, { FC } from 'react';
import { Grid, Theme, Typography, Box } from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { NOTIFICATION_TYPE, WORKFLOW_STATUS } from '@/utils/enums';
import { formatDate } from '@/utils/helpers';
import { NotificationType } from '@/utils/types';

const styles = {
	container: {
		border: (theme: Theme) => `1px solid ${theme.borderColor.searchField}`,
		borderRadius: '4px',
		backgroundColor: (theme: Theme) => theme.palette.common.white,
		p: 2,
		cursor: 'pointer',
	},
	notificationHeading: {
		fontSize: '13px',
		color: (theme: Theme) => theme.palette.text.primary,
		mb: 0.5,
	},
	circleIcon: {
		width: '8px',
		height: '8px',
		background: '#69A6B4',
		borderRadius: '100%',
	},
};

type NotificationMenuItemProps = {
	onClick: () => void;
	notification: NotificationType;
};

export const NotificationMenuItem: FC<NotificationMenuItemProps> = ({
	onClick,
	notification,
}) => {
	const { type, task, organization, referencedUser, dashboard } = notification;
	const getNotificationMessage = () => {
		switch (type) {
			case NOTIFICATION_TYPE.START_TASK_REMINDER:
				return (
					<>
						<b>{task?.name}</b> is ready to begin
					</>
				);

			case NOTIFICATION_TYPE.DUE_TASK_REMINDER:
				return (
					<>
						<b>{task?.name}</b> is due soon
					</>
				);

			case NOTIFICATION_TYPE.OVERDUE_TASK_REMINDER:
				return (
					<>
						<b>{task?.name}</b> is overdue
					</>
				);

			case NOTIFICATION_TYPE.OVERDUE_TASK_FOLLOWUP_REMINDER:
				return (
					<>
						<b>{task?.name}</b> was due on <b>{task && task.dueDate}</b>
					</>
				);

			case NOTIFICATION_TYPE.TASK_SUBMITTED:
				return (
					<>
						<b>{task?.name}</b> is ready for you to review.
					</>
				);

			case NOTIFICATION_TYPE.TASK_MARKED_AS_IN_REVIEW:
				return (
					<>
						<b>{task?.name}</b> is ready for you to review.
					</>
				);

			case NOTIFICATION_TYPE.TASK_MOVED_TO_WORKING_FROM_IN_REVIEW:
				return (
					<>
						<b>{referencedUser?.userName}</b> move <b>{task?.name}</b>
						{' back to “Working” from “In Review”'}
					</>
				);

			case NOTIFICATION_TYPE.TASK_MARKED_AS_NEEDS_ATTENTION:
				return (
					<>
						<b>{task?.name}</b> has been reviewed and needs attention.
					</>
				);

			case NOTIFICATION_TYPE.TASK_MARKED_AS_REQUIRES_RESUBMISSION:
				return (
					<>
						<b>{task?.name}</b> has been reviewed and requires resubmission.
					</>
				);

			case NOTIFICATION_TYPE.TASK_MOVED_TO_FEEDBACK_SHARED_WITH_CONTACT_FROM_NEEDS_ATTENTION:
				return (
					<>
						<b>{task?.name}</b> has been reviewed and needs attention.
					</>
				);

			case NOTIFICATION_TYPE.TASK_MOVED_TO_SUBMISSION_PENDING_FROM_REQUIRE_RESUBMISSION:
				return (
					<>
						<b>{task?.name}</b> has been reviewed and requires resubmission.
					</>
				);

			case NOTIFICATION_TYPE.USER_FEEDBACK_ON_TASK:
				return (
					<>
						<b>{referencedUser?.userName}</b> has responded to feedback on{' '}
						<b>{task?.name}</b>
					</>
				);

			case NOTIFICATION_TYPE.EXTERNAL_USER_COMMENT_ON_TASK:
				return (
					<>
						<b>{referencedUser?.userName}</b> commented on <b>{task?.name}</b>
					</>
				);

			case NOTIFICATION_TYPE.USER_MENTIONED_IN_TASK_COMMENT:
			case NOTIFICATION_TYPE.USER_MENTIONED_IN_TASK_NOTES:
			case NOTIFICATION_TYPE.USER_MENTIONED_IN_TASK_SUMMARY:
				return (
					<>
						<b>{referencedUser?.userName}</b> mentioned you in <b>{task?.name}</b>
					</>
				);

			case NOTIFICATION_TYPE.TASK_ALL_DATA_RECEIVED:
				return (
					<>
						All the data has been received for <b>{task?.name}</b>
					</>
				);

			case NOTIFICATION_TYPE.DASHBOARD_SHARED_WITH_USER:
				return (
					<>
						<b>{dashboard?.name}</b> has been shared with you.
					</>
				);

			case NOTIFICATION_TYPE.NEW_ORGANIZATION_CREATED:
				return (
					<>
						A new <b>{organization?.level}</b> has been created:{' '}
						<b>{organization?.name}</b>
					</>
				);

			case NOTIFICATION_TYPE.NEW_USER_ADDED_TO_TASK:
				return (
					<>
						<b>{task?.name}</b> has been shared with you
					</>
				);

			case NOTIFICATION_TYPE.TASK_SURVEY_REOPENED:
				return (
					<>
						<b>{referencedUser?.userName}</b> reopened <b>{task?.name}</b>
					</>
				);
			case NOTIFICATION_TYPE.TASK_WORKFLOW_NOT_UPDATED_FOR_7_DAYS:
				return (
					<>
						<b>{task?.name}</b>
						{task?.workflowStatus === WORKFLOW_STATUS.REQUIRES_RESUBMISSION
							? 'requires resubmission'
							: 'needs attention'}
						.
					</>
				);

			case NOTIFICATION_TYPE.TASK_WORKFLOW_NOT_UPDATED_FOR_10_DAYS:
				return (
					<>
						<b>{task?.name}</b> has not been updated for 10 days.
					</>
				);

			default:
				return;
		}
	};

	return (
		<Grid
			container
			alignItems="center"
			gap={1}
			mb={1}
			sx={styles.container}
			onClick={onClick}
			wrap="nowrap"
		>
			{!notification.isRead && (
				<Grid item textAlign="left">
					<Box sx={styles.circleIcon} />
				</Grid>
			)}
			<Grid item flexGrow={1} textAlign="left">
				<Typography variant="body1" sx={{ ...styles.notificationHeading }}>
					{getNotificationMessage()}
				</Typography>

				<Typography variant="body2" sx={{ fontSize: '12px', color: '#606E77' }}>
					{formatDate(notification.createdAt)}
				</Typography>
			</Grid>
			<Grid item textAlign="right">
				<Typography variant="body2">
					<ChevronRightIcon fill="rgba(96, 110, 119, 1)" height="16px" width="16px" />
				</Typography>
			</Grid>
		</Grid>
	);
};
