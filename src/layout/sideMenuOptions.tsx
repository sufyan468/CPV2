import Dashboards from '@/assets/icons/Dashboards.svg';
import Files from '@/assets/icons/Files.svg';
import GeneralPartners from '@/assets/icons/GeneralPartners.svg';
import LimitedPartners from '@/assets/icons/LimitedPartners.svg';
import Library from '@/assets/icons/Library.svg';
import PortfolioCompanies from '@/assets/icons/PortfolioCompanies.svg';
import Tasks from '@/assets/icons/Tasks.svg';
import Users from '@/assets/icons/Users.svg';
import { SidebarMenuType } from '@/utils/types';

export const sideMenuOptions: SidebarMenuType[] = [
	{
		name: 'Tasks',
		icon: Tasks,
		path: '/tasks/[phase]',
		isMulti: true,
	},
	{
		name: 'Dashboards',
		icon: Dashboards,
		path: '/dashboards',
	},
	{
		name: 'Library',
		icon: Library,
		path: '/library',
	},
	{
		name: 'Users',
		icon: Users,
		path: '/users',
	},
	{
		name: 'Files',
		icon: Files,
		path: '/files',
	},
	{
		name: 'Limited Partners',
		icon: LimitedPartners,
		path: '/limited-partners',
	},
	{
		name: 'General Partners',
		icon: GeneralPartners,
		path: '/general-partners',
	},
	{
		name: 'Portfolio Companies',
		icon: PortfolioCompanies,
		path: '/portfolio-companies',
	},
];
