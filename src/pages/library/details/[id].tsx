import React from 'react';
import LibraryDetailsComponent from '@/views/Library/Details';
import withAuth from '@/hooks/withAuth';

const LibraryDetails = () => {
	return <LibraryDetailsComponent />;
};

LibraryDetails.displayName = 'Library Details';
export default withAuth(LibraryDetails);
