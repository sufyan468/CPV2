import React from 'react';
import PortfolioCompaniesComponent from '@/views/Portfolio';
import withAuth from '@/hooks/withAuth';

const PortfolioCompanies = () => {
	return <PortfolioCompaniesComponent />;
};

PortfolioCompanies.displayName = 'Portfolio Companies';
export default withAuth(PortfolioCompanies);
