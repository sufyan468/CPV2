import React from 'react';
import ProfileComponent from '@/views/Profile';
import withAuth from '@/hooks/withAuth';

const Profile = () => {
	return <ProfileComponent />;
};

Profile.displayName = 'Profile';
export default withAuth(Profile);
