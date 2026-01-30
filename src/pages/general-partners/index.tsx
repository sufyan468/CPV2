import React from 'react';
import GeneralPartnersComponent from '@/views/GeneralPartner';
import withAuth from '@/hooks/withAuth';

const GeneralPartner = () => {
	return <GeneralPartnersComponent />;
};

GeneralPartner.displayName = 'General Partners';
export default withAuth(GeneralPartner);
