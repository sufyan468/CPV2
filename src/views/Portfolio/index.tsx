import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Box } from '@mui/material';
import PortfolioCompanies from './PortfolioCompanies';
import Funds from './Funds';
import { SecondaryHeader, Tabs } from '@/components';
import { RootState } from '@/store/slices';

const PortfolioCompaniesAndFunds = () => {
	const user = useSelector((state: RootState) => state.me.data);
	const [selectedTab, setSelectedTab] = useState(0);
	const [isPortcoModalOpen, setIsPortcoModalOpen] = useState<boolean>(false);
	const [isFundModalOpen, setIsFundModalOpen] = useState<boolean>(false);

	const isSuperAdmin = user?.isSuperAdmin;

	const handleTabChange = (
		_event: React.SyntheticEvent<Element, Event>,
		newValue: number,
	) => {
		setSelectedTab(newValue);
	};

	return (
		<Box height="100%">
			<SecondaryHeader
				showPrimaryBtn={isSuperAdmin}
				primaryBtnText={selectedTab === 0 ? 'Add Portfolio Company' : 'Add Fund'}
				primaryBtnHandler={() =>
					selectedTab === 0 ? setIsPortcoModalOpen(true) : setIsFundModalOpen(true)
				}
				title={selectedTab === 0 ? 'Portfolio Companies' : 'Funds'}
				searchPlaceholder="Search portfolio companies..."
			/>

			<Box height="calc(100% - 78px)">
				<Tabs
					labels={['Portfolio Companies', 'Fund']}
					selectedTab={selectedTab}
					padding={0}
					handleTabChange={handleTabChange}
					components={[
						<PortfolioCompanies
							key="portfolioCompanies"
							isPortcoModalOpen={isPortcoModalOpen}
							setIsPortcoModalOpen={setIsPortcoModalOpen}
						/>,
						<Funds
							key="funds"
							isFundModalOpen={isFundModalOpen}
							setIsFundModalOpen={setIsFundModalOpen}
						/>,
					]}
				/>
			</Box>
		</Box>
	);
};

export default PortfolioCompaniesAndFunds;
