import {
  SET_NAV_HEADER
} from '../actions/types';

const header = (state = [], action) => {
  switch (action.type) {
    case SET_NAV_HEADER:
      return {
        ...state,
        header: action.payload,
      };

    default:
      return state;
  }
};

export default header;
