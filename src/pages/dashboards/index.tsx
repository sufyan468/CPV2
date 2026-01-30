import React from 'react';
import withAuth from '@/hooks/withAuth';
import DashboardComponent from '@/views/Dashboards';

const Dashboard = () => {
	return <DashboardComponent />;
};

Dashboard.displayName = 'Dashboards';
export default withAuth(Dashboard);
