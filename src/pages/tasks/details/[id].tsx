import React from 'react';
import TaskDetailComponent from '@/views/Tasks/Details';
import withAuth from '@/hooks/withAuth';

const TaskDetail = () => {
	return <TaskDetailComponent />;
};

TaskDetail.displayName = 'Task Detail';
export default withAuth(TaskDetail);
