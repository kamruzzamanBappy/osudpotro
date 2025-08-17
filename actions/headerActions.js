import {
    SET_NAV_HEADER
} from './types';

const setNavHeader = (headerData) => {
    return {
        type: SET_NAV_HEADER,
        payload: headerData
    }
}

export default {
    setNavHeader
}