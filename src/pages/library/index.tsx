import withAuth from '@/hooks/withAuth';
import LibraryComponent from '@/views/Library';

const Library = () => {
	return <LibraryComponent />;
};

Library.displayName = 'Library';

export default withAuth(Library);
