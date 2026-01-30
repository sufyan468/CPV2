import React, { FC, Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { Box, Divider, Grid, Theme } from '@mui/material';
import { useCommentService } from '@/store/services/comment.service';
import { Button, CommentCard, Editor, Loader, Menu, NoData } from '@/components';
import { CommentType, MentionItemType } from '@/utils/types';

const styles = {
	container: {
		height: 'calc(100vh - 388px)',
		overflowY: 'scroll',
		overflow: 'auto',
		p: '24px',
	},
	button: {
		fontSize: '13px',
		p: '15px 20px',
	},
	commentContainer: {
		flexGrow: 1,
	},
	editorStyle: {
		height: '100px',
	},
	emptyEditorContainer: {
		height: '100px',
		borderRadius: '8px',
		border: '1px solid #606e77',
	},
};

type CommentsProps = {
	usersForMentions: MentionItemType[];
	taskId: string;
};

export const Comments: FC<CommentsProps> = ({ taskId, usersForMentions }) => {
	const [message, setMessage] = useState<string>('');
	const [comments, setComments] = useState<CommentType[]>([]);
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
	const [isMentionableUsersUpdated, setIsMentionableUsersUpdated] = useState(false);
	const [selectedCommentIndex, setSelectedCommentIndex] = useState<number>(0);
	const { createComment, getComments, deleteComment, isLoadingComments } =
		useCommentService();
	const commentContainerRef = useRef<HTMLDivElement | null>(null);

	const handleChange = (value: string) => {
		const trimmedValue = value.trim();
		if (trimmedValue === '<p><br></p>') {
			setMessage('');
		} else {
			setMessage(value);
		}
	};

	const handleSetAnchor = (event: React.MouseEvent<HTMLElement>) => {
		setAnchorEl(event.currentTarget);
	};

	const handleRemoveAnchor = () => {
		setAnchorEl(null);
	};

	const getCommentsCallback = useCallback(async () => {
		const result = await getComments({
			taskId: taskId,
		});
		if (result.length > 0) {
			setComments(result);
		}
	}, [getComments, taskId]);

	const addCommentCallback = useCallback(async () => {
		const payload = {
			text: message,
			task: { id: taskId },
		};
		const response = await createComment(payload);

		setComments((prevComments) => [...prevComments, response]);
	}, [createComment, message, taskId]);

	const handleClick = () => {
		addCommentCallback();
		setMessage('');
	};

	useEffect(() => {
		getCommentsCallback();
	}, [getCommentsCallback]);

	useEffect(() => {
		const container = commentContainerRef.current;
		if (container) {
			container.scrollTop = container.scrollHeight;
		}
	}, [comments]);

	// Prevent comment editor from disappearing when task users are updated
	useEffect(() => {
		setIsMentionableUsersUpdated(true);

		const timeout = setTimeout(() => {
			setIsMentionableUsersUpdated(false);
		}, 1000);

		return () => clearTimeout(timeout);
	}, [usersForMentions]);

	const handleDeleteComment = async () => {
		const commentId = comments[selectedCommentIndex].id as string;
		await deleteComment(commentId);
		setComments((prevComments) =>
			prevComments.filter((_, index) => index !== selectedCommentIndex),
		);
		handleRemoveAnchor();
	};

	return (
		<Fragment>
			<Grid container direction="column" wrap="nowrap" height="calc(100vh - 186px)">
				<Grid item sx={styles.container} ref={commentContainerRef}>
					<Grid container direction="column" gap="10px">
						{isLoadingComments ? (
							<Box pt={2} height="60vh">
								<Loader backdrop={false} />
							</Box>
						) : comments.length > 0 ? (
							comments.map((comment: CommentType, index: number) => (
								<Grid item xs={12} key={index}>
									<CommentCard
										handleSetAnchorEl={(event) => {
											handleSetAnchor(event);
											setSelectedCommentIndex(index);
										}}
										comment={comment}
									/>
								</Grid>
							))
						) : (
							<NoData primaryText="No comments yet" />
						)}
					</Grid>
				</Grid>
				<Divider />
				<Grid
					item
					p="16px 24px"
					sx={{ borderTop: (theme: Theme) => `1px solid ${theme.borderColor.toolbar}` }}
				>
					<Grid container direction="column" gap="16px">
						<Grid item>
							{isMentionableUsersUpdated ? (
								<Box sx={styles.emptyEditorContainer} />
							) : (
								<Editor
									customStyles={styles.editorStyle}
									showToolbar={false}
									onChange={handleChange}
									value={message}
									atValues={usersForMentions}
									formatOptions={['mention']}
									placeholder="Add Comment"
								/>
							)}
						</Grid>
						<Grid item>
							<Button
								onClick={handleClick}
								disabled={message.trim() === ''}
								customStyles={styles.button}
								text="Send Comment"
							/>
						</Grid>
					</Grid>
				</Grid>
			</Grid>
			<Menu
				items={[
					{
						name: 'Delete',
						onClick: handleDeleteComment,
					},
				]}
				anchorEl={anchorEl}
				handleClose={handleRemoveAnchor}
			/>
		</Fragment>
	);
};

export default Comments;
