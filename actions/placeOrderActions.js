const placeOrder = (placeOrderData) => {
    return {
        type: "PLACEORDER",
        payload: placeOrderData
    }
}
const emptyOrderData = () => {
    return {
        type: "EMPTY_ORDER_DATA",
    }
}

export default {
    placeOrder,
    emptyOrderData
}