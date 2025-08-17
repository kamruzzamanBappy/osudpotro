import {
    DIAGNOSTIC_EMPTY_CART, DIAGNOSTIC_EMPTY_ORDER, REMOVE_ITEM_DIAGNOSTIC_CART, REMOVE_PATIENT_ADDRESSES, SET_DIAGNOSTIC_CART, SET_DIAGNOSTIC_DATA, SET_DIAGNOSTIC_PLACEORDER, SET_DIAGNOSTIC_SLIDERS,
    SET_PATIENT_ADDRESSES, SET_PATIENT_INFO, UPDATE_DIAGNOSTIC_CART
} from './types'

const setHomeData = (homeData) => {
    return {
        type: SET_DIAGNOSTIC_DATA,
        payload: homeData
    }
}

const setHomeSliders = (sliders) => {
    return {
        type: SET_DIAGNOSTIC_SLIDERS,
        sliders
    }
}

const setCart = (data) => {
    return {
        type: SET_DIAGNOSTIC_CART,
        payload: data
    }
}
const updateCart = (data) => {
    return {
        type: UPDATE_DIAGNOSTIC_CART,
        payload: data
    }
}
const setPatient = (data) => {
    return {
        type: SET_PATIENT_INFO,
        payload: data
    }
}

const setPatientAddresses = (data) => {
    return {
        type: SET_PATIENT_ADDRESSES,
        payload: data
    }
}
const removePatientAddresses = () => {
    return {
        type: REMOVE_PATIENT_ADDRESSES,
    }
}
const setDiagnosticOrder = (order) => {
    return {
        type: SET_DIAGNOSTIC_PLACEORDER,
        order
    }
}

const removeFromCart = (data) => {
    return {
        type: REMOVE_ITEM_DIAGNOSTIC_CART,
        payload: data.diagnostic_lab_location_id
    }
}

const emptyCart = () => {
    return {
        type: DIAGNOSTIC_EMPTY_CART
    }
}
const emptyOrderData = () => {
    return {
        type: DIAGNOSTIC_EMPTY_ORDER,
    }
}


export default {
    setHomeData,
    setHomeSliders,
    setCart,
    updateCart,
    setPatient,
    emptyCart,
    setPatientAddresses,
    removePatientAddresses,
    setDiagnosticOrder,
    emptyOrderData,
    removeFromCart
}