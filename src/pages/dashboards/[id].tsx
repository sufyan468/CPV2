import React from 'react';
import withAuth from '@/hooks/withAuth';
import DashboardDetailComponent from '@/views/Dashboards/Details';

const DashboardDetail = () => {
	return <DashboardDetailComponent />;
};

DashboardDetail.displayName = 'Dashboard Detail';
export default withAuth(DashboardDetail);
