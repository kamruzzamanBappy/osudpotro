import {
    SET_HOME_DATA,
    GET_HOME_DATA,
    SET_HOME_SLIDERS,
    SET_HOME_STRING,
    GET_HOME_SLIDERS,
    SET_HOME_BOTTOM_SLIDERS
} from '../actions/types'

const defaultState = {
    homeData: [],
    homeString:[],
    sliders: [],
    mobileSliders: [],
    bottomSlider: []
}

const home = (state = defaultState, action) => {
    switch (action.type) {
        case SET_HOME_DATA:
            return { ...state, homeData: action.payload }
        case SET_HOME_STRING:
            return { ...state, homeString: action.payload }
        case SET_HOME_SLIDERS:
            let sliders = [],
                mobileSliders = [];
            action.sliders.map(slider => {
                if (slider.is_mobile)
                    mobileSliders.push(slider)
                else
                    sliders.push(slider)
            })
            return { ...state, sliders, mobileSliders }
        case GET_HOME_DATA:
            return { homeData: state.homeData }
        case GET_HOME_SLIDERS:
            return { sliders: state.sliders }
        case SET_HOME_BOTTOM_SLIDERS:
            return { ...state,bottomSlider: action.sliders }
        default:
            return state
    }
}

export default home