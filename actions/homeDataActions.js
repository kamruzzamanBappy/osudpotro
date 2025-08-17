import {
    SET_HOME_DATA,
    SET_HOME_SLIDERS,
    SET_HOME_BOTTOM_SLIDERS,
    SET_HOME_STRING
} from './types'

const setHomeData = (homeData) => {
    return {
        type: SET_HOME_DATA,
        payload: homeData
    }
}
const setHomeString = (homeData) => {
    return {
        type: SET_HOME_STRING,
        payload: homeData
    }
}

const setHomeSliders = (sliders) => {
    return {
        type: SET_HOME_SLIDERS,
        sliders
    }
}

const setHomeMobileBottomSliders = (sliders) => {
    return {
        type: SET_HOME_BOTTOM_SLIDERS,
        sliders
    }
}

export default {
    setHomeData,
    setHomeSliders,
    setHomeString,
    setHomeMobileBottomSliders
}