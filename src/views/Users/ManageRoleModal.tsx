import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Box } from '@mui/material';
import { Modal, Autocomplete, TextField } from '@/components';
import { USER_LEVELS } from '@/utils/constants';
import { isSubmitButtonDisabled } from '@/utils/helpers';
import { RoleType, SelectOptionsType } from '@/utils/types';
import { useRoleService } from '@/store/services/role.service';

type ManageRoleModalPropsType = {
	open: boolean;
	selectedRole: RoleType | null;
	handleClose: () => void;
	handleRoleUpdate: (role: RoleType) => void;
	handleSelectedRole: (role: null) => void;
	updateRolesList: (role: RoleType) => void;
};

interface ManageUserRoleSwitches {
	key: string;
	label: string;
	checked: boolean;
}

interface ManageRoleModalState {
	name: string;
	switches: ManageUserRoleSwitches[];
	userLevelEntities: SelectOptionsType[];
}

const manageUserRoleSwitches = [
	{
		key: 'viewDashboard',
		label: 'Has dashboard viewing permissions by default',
		checked: false,
	},
	{
		key: 'viewTask',
		label: 'Has task viewing permissions by default',
		checked: false,
	},
	{
		key: 'editTask',
		label: 'Has task editing permissions by default',
		checked: false,
	},
	{
		key: 'deleteTask',
		label: 'Has task deletion permissions by default',
		checked: false,
	},
	{
		key: 'createTask',
		label: 'User can create tasks',
		checked: false,
	},
	{
		key: 'manageUser',
		label: 'Can manage users and user role overrides',
		checked: false,
	},
	{
		key: 'assignBillingContact',
		label: 'Assign user as billing contact',
		checked: false,
	},
];

const initialState: ManageRoleModalState = {
	name: '',
	switches: manageUserRoleSwitches.map((switchObj) => ({ ...switchObj })),
	userLevelEntities: [],
};

const ManageRoleModal = ({
	selectedRole,
	open,
	handleClose,
	handleRoleUpdate,
	handleSelectedRole,
	updateRolesList,
}: ManageRoleModalPropsType) => {
	const [createRoleState, setCreateRoleState] = useState(initialState);
	const { createRole, updateRole, isLoadingRoles } = useRoleService();

	const validationSchema = Yup.object({
		name: Yup.string().required('User role is required'),
		userLevelEntities: Yup.array()
			.of(
				Yup.object({
					label: Yup.string(),
					value: Yup.string(),
				}),
			)
			.required('Entities is required')
			.min(1, 'Entities should have at least 1 element'),
	});

	useEffect(() => {
		if (selectedRole) {
			const convertedLevels = selectedRole?.levels.reduce(
				(acc: SelectOptionsType[], level) => {
					const userLevel = USER_LEVELS.find((userLevel) => userLevel.value === level);
					if (userLevel) {
						acc.push({
							name: userLevel.label,
							id: userLevel.value,
						});
					}
					return acc;
				},
				[],
			);

			const userRoleSwitches = manageUserRoleSwitches.map((roleSwitch) => ({
				...roleSwitch,
				checked: selectedRole[roleSwitch.key] as boolean,
			}));
			setCreateRoleState({
				name: selectedRole.name,
				switches: userRoleSwitches,
				userLevelEntities: convertedLevels,
			});
		} else {
			setCreateRoleState(initialState);
		}
	}, [selectedRole]);

	const formik = useFormik({
		initialValues: selectedRole
			? {
					name: createRoleState.name,
					userLevelEntities: createRoleState.userLevelEntities,
			  }
			: { name: '', userLevelEntities: [] },
		enableReinitialize: true,
		validationSchema: validationSchema,
		onSubmit: async (values, { resetForm }) => {
			const switchesKeysWithValue = createRoleState.switches.reduce(
				(acc: Record<string, any>, sw: ManageUserRoleSwitches) => {
					acc[sw.key] = sw.checked;
					return acc;
				},
				{},
			);
			const userLevelValues = values.userLevelEntities.map(
				(userLevelEntity: SelectOptionsType) => userLevelEntity.id,
			);
			const roleData = {
				...switchesKeysWithValue,
				name: values.name.trim(),
				levels: userLevelValues,
			};
			if (selectedRole) {
				updateUserRole(selectedRole.id, roleData);
			} else {
				createUserRole(roleData);
			}
		},
	});

	// const handleSwitchChange = (event: { target: { id: string; checked: boolean } }) => {
	// 	const updatedSwitches = createRoleState.switches.map((sw) =>
	// 		sw.key === event.target.id ? { ...sw, checked: event.target.checked } : sw,
	// 	);
	// 	setCreateRoleState({ ...createRoleState, switches: updatedSwitches });
	// };

	const createUserRole = async (roleData: Record<string, any>) => {
		const result = await createRole(roleData);
		updateRolesList(result);
		handleCloseModal();
	};

	const updateUserRole = async (id: string, roleData: Record<string, any>) => {
		const result = await updateRole(id, roleData);
		handleRoleUpdate(result);
		handleCloseModal();
	};

	const handleCloseModal = () => {
		setCreateRoleState(initialState);
		handleSelectedRole(null);
		formik.resetForm();
		handleClose();
	};

	return (
		<Modal
			open={open}
			title="Manage User Role"
			actionBtnTitle={'Save User Role'}
			handleClose={handleCloseModal}
			loading={isLoadingRoles}
			actionHandler={formik.handleSubmit}
			disabledBtn={isSubmitButtonDisabled(formik.touched, formik.errors)}
		>
			<Box>
				<TextField
					required
					name="name"
					label="User Role Name"
					placeholder="User Role Name"
					onChange={formik.handleChange}
					onBlur={formik.handleBlur}
					value={formik.values.name}
					error={formik.touched.name && Boolean(formik.errors.name)}
					helperText={formik.touched.name && formik.errors.name}
				/>
			</Box>
			<Box py={2}>
				<Autocomplete
					required
					multiple
					options={USER_LEVELS}
					label={'Applies to Entities'}
					name="userLevelEntities"
					placeholder="Search and Select"
					onChange={formik.handleChange}
					onBlur={formik.handleBlur}
					value={formik.values.userLevelEntities}
					error={
						formik.touched.userLevelEntities && Boolean(formik.errors.userLevelEntities)
					}
					helperText={
						formik.touched.userLevelEntities &&
						(formik.errors.userLevelEntities as string)
					}
				/>
			</Box>
			{/* {createRoleState.switches &&
				createRoleState.switches.map((item) => (
					<Box key={item.key} mb={1}>
						<FormControlLabel
							control={
								<Switch
									id={item.key}
									sx={{
										color: '#606E77',
										'&.Mui-checked': {
											color: '#606E77',
										},
									}}
									checked={item.checked}
									onChange={handleSwitchChange}
								/>
							}
							label={item.label}
						/>
					</Box>
				))} */}
		</Modal>
	);
};

export default ManageRoleModal;
