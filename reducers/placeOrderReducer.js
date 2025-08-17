const INIT_STATE = {
    placeOrderData: {},
};

const placeOrder = (state = INIT_STATE, action) => {
    switch (action.type) {
    case 'PLACEORDER':
        return {
            ...state,
            placeOrderData:{
                ...state.placeOrderData,
                ...action.payload
            },
        }
    case 'EMPTY_ORDER_DATA':
        return {
            ...state,
            placeOrderData: {},
        }
    default:
        return state
    }
}

export default placeOrder