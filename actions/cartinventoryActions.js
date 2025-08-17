const cartInventory = (inventoryData) => {
  return {
    type: 'CART_INVENTORY',
    inventoryData: inventoryData
  }
}

export default {
  cartInventory
}
