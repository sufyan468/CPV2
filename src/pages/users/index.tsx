import React from 'react';
import UsersComponent from '@/views/Users';
import withAuth from '@/hooks/withAuth';

const Users = () => {
	return <UsersComponent />;
};

Users.displayName = 'Users';
export default withAuth(Users);
