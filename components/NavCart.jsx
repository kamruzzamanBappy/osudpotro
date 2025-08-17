import { useSelector } from "react-redux";
import Blink from './Blink';
const NavCart = () => {
  const cartData = useSelector((state) => state.cart.cartData)

  return (
    <Blink to="/cart-online-medicine-drug-store-bangladesh" className="nav-cart">
      <i className="mat-icon cart_icon root-icon"></i>
      <span className="cart-qty">{ cartData.length }</span>
      <span className="label">
        Cart
      </span>
    </Blink>
  )
}

export default NavCart
