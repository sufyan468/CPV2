import React, { useState } from 'react';
import Image from 'next/image';
import { Grid, Typography, Theme, Avatar } from '@mui/material';
import { Tabs } from '@/components';
import DropdownRightIcon from '@/assets/icons/DropdownRight.svg';
import ProductsIcon from '@/assets/icons/Products.svg';

const styles = {
	container: {
		overflow: 'hidden',
		border: (theme: Theme) => `1px solid ${theme.borderColor.searchField}`,
		borderRadius: '4px',
		height: '624px',
		flexWrap: 'nowrap',
	},
	textContainer: {
		padding: 3,
		backgroundColor: (theme: Theme) => theme.palette.common.white,
		borderBottom: (theme: Theme) => `1px solid ${theme.borderColor.searchField}`,
	},
	cardContainer: {
		border: (theme: Theme) => `1px solid ${theme.borderColor.searchField}`,
		background: (theme: Theme) => theme.palette.common.white,
		padding: 2,
		borderRadius: '8px',
	},
	chevronIcon: { height: '24px', width: '24px', color: 'text.secondary' },
	avatar: { height: '50px', width: '50px', borderRadius: '8px' },
};

const Products = () => {
	const [selectedTab, setSelectedTab] = useState(0);

	const handleTabChange = (event: React.ChangeEvent<{}>, newValue: number) => {
		setSelectedTab(newValue);
	};

	return (
		<Grid container direction="column" sx={styles.container}>
			<Grid item>
				<Grid container gap="10px" alignItems="center" sx={styles.textContainer}>
					<Image src={ProductsIcon} alt="icon" height={20} width={20} />
					<Typography fontSize="18px" color="#121212">
						Products
					</Typography>
				</Grid>
			</Grid>
			<Grid item height="calc(100% - 71px)" overflow="auto">
				<Tabs
					padding={0}
					tabHeaderPadding="0px"
					variant="fullWidth"
					labels={['Available', 'Purchased']}
					selectedTab={selectedTab}
					handleTabChange={handleTabChange}
					components={[
						<Grid container p={3} key="Available" gap={1}>
							{[...new Array(12)].map((_, index) => (
								<Grid item key={`${index}`} xs={12}>
									<Grid
										key={index}
										container
										alignItems="center"
										sx={styles.cardContainer}
										gap={2}
									>
										<Grid item>
											<Avatar
												src="https://mui.com/static/images/avatar/2.jpg"
												sx={styles.avatar}
											/>
										</Grid>
										<Grid item flex="1">
											<Typography fontSize="18px" color="error.main" fontWeight={300}>
												Product Name
											</Typography>
											<Typography color="textPrimary" fontSize="14px" fontWeight={300}>
												Lorem ipsum dolor sit amet
											</Typography>
										</Grid>
										<Grid item>
											<Image
												src={DropdownRightIcon}
												alt="DropdownRightIcon"
												height={20}
												width={20}
											/>
										</Grid>
									</Grid>
								</Grid>
							))}
						</Grid>,
					]}
				/>
			</Grid>
		</Grid>
	);
};

export default Products;
