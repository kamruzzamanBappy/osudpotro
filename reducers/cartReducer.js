const INIT_STATE = {
    cartData: [],
    cartTotal: {sub_total:0,delievery_fee:0,discount:0,cartTotal:0,delivery_fee_msg:''},
};
  

const cart = (state = INIT_STATE, action) => {
    switch (action.type) {
        case 'CART':
            return {
                ...state,
                cartData: action.cartData
            }
        case 'CART_TOTAL':
            return {
                ...state,
                cartTotal: action.cartTotal
            }
        case 'EMPTY_CART':
            return INIT_STATE
        default:
            return state
    }
}

export default cart