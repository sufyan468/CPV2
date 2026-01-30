import { all, spawn } from 'redux-saga/effects';
import authSaga from './auth.saga';
import phaseSaga from './phase.saga';

export default function* rootSaga() {
	yield all([spawn(authSaga)]);
	yield all([spawn(phaseSaga)]);
}
