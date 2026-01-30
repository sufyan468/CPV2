import React from 'react';
import { useRouter } from 'next/router';
import withAuth from '@/hooks/withAuth';
import TasksComponent from '@/views/Tasks';

const TaskPhase = () => {
	const router = useRouter();
	const { query } = router;
	const phase = query.phase as string;

	return <TasksComponent phase={phase?.toLowerCase()} />;
};

TaskPhase.displayName = 'Tasks';
export default withAuth(TaskPhase);
