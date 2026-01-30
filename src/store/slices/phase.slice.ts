import { createSlice } from '@reduxjs/toolkit';
import { TaskMenuItemsType } from '@/utils/types';

type InitialStateType = {
	currentPhase: string;
	taskSubMenuItems: TaskMenuItemsType[];
};

const initialState: InitialStateType = {
	currentPhase: 'all',
	taskSubMenuItems: [],
};

const prepare = (
	payload?: Record<string, any>,
	meta?: Record<string, any>,
	error?: Record<string, any>,
) => {
	return { payload: { ...payload }, meta: { ...meta }, error: { ...error } };
};

export const phaseSlice = createSlice({
	name: 'phase',
	initialState,
	reducers: {
		GET_PHASES: {
			reducer: () => {},
			prepare,
		},
		GET_PHASES_SUCCESS: {
			reducer: (state, action) => {
				state.taskSubMenuItems = action.payload;
			},
			prepare,
		},
		SET_CURRENT_PHASE: {
			reducer: (state, { payload }) => {
				state.currentPhase = payload.currentPhase;
			},
			prepare,
		},
	},
});

export const { GET_PHASES, GET_PHASES_SUCCESS, SET_CURRENT_PHASE } = phaseSlice.actions;

export default phaseSlice.reducer;
