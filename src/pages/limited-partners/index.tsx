import React from 'react';
import LimitedPartnersComponent from '@/views/LimitedPartner';
import withAuth from '@/hooks/withAuth';

const LimitedPartners = () => {
	return <LimitedPartnersComponent />;
};

LimitedPartners.displayName = 'Limited Partners';
export default withAuth(LimitedPartners);
