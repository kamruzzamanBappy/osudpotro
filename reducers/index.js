import { combineReducers } from 'redux'
import blog from './blogDataReducer'
import cartInventory from './cartinventoryReducer'
import cart from './cartReducer'
import diagnostic from './diagnosticReducer'
import header from './headerReducer'
import home from './homeDataReducer'
import login from './loginReducer'
import offers from './offersReducer'
import placeOrder from './placeOrderReducer'
import PrescriptionList from './prescriptionReducer'
import handleSocket from './socketData'
import transactionsHistory from './transactionReducer'


export default combineReducers({
  login,
  home,
  diagnostic,
  blog,
  header,
  cartInventory,
  cart,
  offers,
  transactionsHistory,
  PrescriptionList,
  placeOrder,
  handleSocket
})
