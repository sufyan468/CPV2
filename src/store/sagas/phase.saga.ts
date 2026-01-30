import { all, takeEvery, put, call } from 'redux-saga/effects';
import { isEmpty } from 'lodash';
import { TaskMenuItemsType } from '@/utils/types';
import { GET_PHASES, GET_PHASES_SUCCESS } from '../actions';

function* getPhases({ payload }: { payload: Record<string, any> }) {
	const phases: TaskMenuItemsType[] = yield call(payload.getPhases, {
		isCount: true,
		...(!isEmpty(payload.taskFilters) && { taskFilters: payload.taskFilters }),
	});
	const totalTasks = phases.reduce(
		(sum: number, obj: TaskMenuItemsType) => sum + obj.taskCount,
		0,
	);
	phases.unshift({ id: 'all', name: 'All', taskCount: totalTasks });
	yield put({ type: GET_PHASES_SUCCESS, payload: phases });
}

export default function* phaseSaga(): Generator {
	yield all([takeEvery(GET_PHASES, getPhases)]);
}
