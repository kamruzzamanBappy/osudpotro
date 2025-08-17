const cart = (cartData) => {
  return {
    type: 'CART',
    cartData: cartData
  }
}

const calculateCartTotal = (cartTotal) => {
  return {
    type: 'CART_TOTAL',
    cartTotal: cartTotal
  }
}

const emptyCart = () => {
  return {
      type: 'EMPTY_CART'
  }
}

export default {
  cart,
  calculateCartTotal,
  emptyCart
}
