import {
    GET_CURRENT_USER,
    SET_CURRENT_USER,
    UPDATE_CURRENT_USER,
	LOGOUT_USER
} from '../actions/types'

const defaultState = {
	currentUser: {},
};

const login = (state = defaultState, action) => {
	switch (action.type) {
		case GET_CURRENT_USER:
			return {currentUser: state.currentUser }
		case SET_CURRENT_USER:
			return {...state, currentUser: action.userData }
		case UPDATE_CURRENT_USER:
			return { ...state, currentUser: action.userData }
		case LOGOUT_USER:
			return { ...state, currentUser: {} }
		default:
			return state;
	}
};

export default login;
