import { combineReducers } from '@reduxjs/toolkit';
import storage from 'redux-persist/lib/storage';
import { persistReducer } from 'redux-persist';
import authSlice from './auth.slice';
import meSlice from './me.slice';
import phaseSlice from './phase.slice';
import filterChipsSlice from './filterChips.slice';

const phasePersistConfig = {
	key: 'phase',
	storage,
	whitelist: ['currentPhase'],
};

const rootReducer = combineReducers({
	auth: authSlice,
	me: meSlice,
	phase: persistReducer(phasePersistConfig, phaseSlice),
	filterChips: filterChipsSlice,
});
export default rootReducer;
export type RootState = ReturnType<typeof rootReducer>;
