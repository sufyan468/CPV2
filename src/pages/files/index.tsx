import withAuth from '@/hooks/withAuth';
import FilesComponent from '@/views/Files';

const Files = () => {
	return <FilesComponent />;
};

Files.displayName = 'Files';
export default withAuth(Files);
