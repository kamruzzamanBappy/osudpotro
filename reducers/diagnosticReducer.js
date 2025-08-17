import {
    DIAGNOSTIC_EMPTY_CART, DIAGNOSTIC_EMPTY_ORDER, REMOVE_ITEM_DIAGNOSTIC_CART, REMOVE_PATIENT_ADDRESSES, SET_DIAGNOSTIC_CART, SET_DIAGNOSTIC_DATA, SET_DIAGNOSTIC_PLACEORDER, SET_DIAGNOSTIC_SLIDERS, SET_PATIENT_ADDRESSES, SET_PATIENT_INFO, UPDATE_DIAGNOSTIC_CART
} from '../actions/types';

const defaultState = {
    diagnosticData: {},
    sliders: [],
    mobileSliders: [],
    cart:[],
    patient: null,
    addresses: [],
    orderData: null,
}

const diagnostic = (state = defaultState, action) => {
    switch (action.type) {
        case SET_DIAGNOSTIC_DATA:
            return { ...state, diagnosticData: action.payload }
        case SET_DIAGNOSTIC_CART:
            const addedItem = state.cart.find( item => item.diagnostic_item_id === action.payload.diagnostic_item_id)
            if(!addedItem){
                return { ...state, cart:[...state.cart,action.payload] }
            }else{
                return { ...state, cart: [...state.cart.filter(item => item.diagnostic_item_id !== addedItem.diagnostic_item_id), action.payload]}
            }
            return { ...state, diagnosticData: action.payload }
        case UPDATE_DIAGNOSTIC_CART:
            return { ...state, cart: action.payload}
        case SET_PATIENT_INFO:
            return {...state, patient: action.payload}
        case SET_PATIENT_ADDRESSES:
            return {...state, addresses: action.payload}
        case REMOVE_PATIENT_ADDRESSES:
            return {...state, addresses: []}
        case REMOVE_ITEM_DIAGNOSTIC_CART:
            return { ...state, cart: state.cart.filter(item => item.diagnostic_lab_location_id !== action.payload) }
        case SET_DIAGNOSTIC_PLACEORDER:
            return { ...state, orderData: action.order}
        case DIAGNOSTIC_EMPTY_ORDER:
            return { ...state, orderData: null}
        case DIAGNOSTIC_EMPTY_CART:
            return { ...state, cart: []}
        case SET_DIAGNOSTIC_SLIDERS:
            let sliders = [],
                mobileSliders = [];
            action.sliders.map(slider => {
                if (slider.is_mobile)
                    mobileSliders.push(slider)
                else
                    sliders.push(slider)
            })
            return { ...state, sliders, mobileSliders }
        default:
            return state
    }
}

export default diagnostic;