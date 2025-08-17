import dynamic from 'next/dynamic';
import Router from 'next/router';
import { useEffect, useState } from "react";
import { Col, Container, Row } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import Swal from 'sweetalert2';
import Cookies from "universal-cookie";
import allActions from "../actions";
import fireApi from "../api";
import Blink from '../components/Blink';
import CartItem from '../containers/cart/CartItemContainer';
import { LayoutProvider } from "../context/layoutContext";
import { checkResponseAndAuthState, emptyLogState } from '../helpers/functions';
const NoDataFound = dynamic(() => import('../components/NoDataFound'));
const PurchaseSummary = dynamic(() => import('../containers/cart/PurchaseTotalContainer'));
const cookies = new Cookies();

const Cart = (props) => {

  const { orderHistory = false } = props

  const [isGuestUser, setIsGuestUser] = useState(false)
  const currentUser = useSelector((state) => state.login.currentUser)
  const cartData = useSelector((state) => state.cart.cartData)
  const placeOrderData = useSelector((state) => state.placeOrder.placeOrderData);
  const [offerCode,setOfferCode] = useState('')
  const [selectedAddressId,setAddressId] = useState('')
  const [delId,setDelId] = useState(1)
  const [sealbox,setSealbox] = useState(0)
  const dispatch = useDispatch()


  useEffect(() => {
    if(placeOrderData.offerApplied !== undefined && placeOrderData.offerApplied.offerCode !== ''){
      setOfferCode(placeOrderData.offerApplied.offerCode)
    }
    if(placeOrderData.selectedAddress !== undefined && placeOrderData.selectedAddress !== ''){
      setAddressId(placeOrderData.selectedAddress)
    }
    if(placeOrderData.delievery_method_id !== undefined){
      setDelId(placeOrderData.delievery_method_id)
    }
    if(placeOrderData.is_sealbox !== undefined){
      setSealbox(placeOrderData.is_sealbox)
    }
  }, [placeOrderData]);

  useEffect(() => {
		window.scrollTo(0, 0)
    const user_type_cookie = cookies.get("user_type");
    if (user_type_cookie !== "user") {
      emptyLogState(dispatch)
      setIsGuestUser(true)
      Router.push({
				pathname: '/login',
				query: { from: Router.router.asPath },
			})
    }
  }, [])

  useEffect(() => {
    if (currentUser.userType && currentUser.userType === "user" ) {
      fetchCartTotalFromServer(selectedAddressId)
    }
  }, [currentUser,selectedAddressId])

  const fetchCartTotalFromServer = (addressId = '', latLong = null) => {
    const lat = latLong !== null ? latLong.lat : ''
    const long = latLong !== null ? latLong.long : ''
    let params = {address_id: addressId,lat,long,delievery_method_id:delId,is_sealbox:sealbox, enable_del_method_filter: true}
    if(offerCode !== ''){
      params['offer_code'] = offerCode
    }
    return fireApi
      .callApiWithToken(
        "cart/get_total",
        params,
        cookies.get("token"),
        cookies.get("user_id")
      )
      .then((res) => {
        if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
        
        // res.data.status = false;
        if(!res.data.status){
          Swal.fire('Error', res.data.message, 'error')
          if(!!offerCode){
            setOfferCode('')
          }
          if(res.data.total <= 0){
            dispatch(allActions.cartActions.emptyCart())
            dispatch(allActions.cartActions.calculateCartTotal(0))
          }
          
          return;
        }
        var { total, cart_count, delievery_fee,delievery_fee_message,discount} = res.data.data;
        
        dispatch(
          allActions.cartActions.calculateCartTotal({
            sub_total: cart_count,
            delievery_fee: delievery_fee,
            discount: discount,
            cartTotal: total,
            delivery_fee_msg:delievery_fee_message
          })
        );
      });
  };

  return (
    <>
      { !isGuestUser ?
        <LayoutProvider layout="Main">
          <Container>
              {!orderHistory && <p className="cart-heading">Cart</p>}
              <Row className="cart-page-content-area">
                <Col lg={8}>
                {cartData && cartData.length ? (
                    cartData.map((cartProd, index) => {
                       return (
                          <CartItem
                            key={cartProd.item_id}
                            item={cartProd}
                            img={cartProd.item_image}
                            name={cartProd.item_name}
                            data={cartProd.item_data}
                            currentUser={currentUser}
                            cookies={cookies}
                          />
                      );
                    })
                  ) : <NoDataFound />
                }
                </Col>
                {cartData && cartData.length ?  
                  <Col lg={4} className="purchase-summary-checkout-area">
                    <div className="purchase-summary-checkout purchase-summary-checkout-btn">
                      <PurchaseSummary />
                      <div className="d-flex justify-content-between purchase-summary-checkout-btns">
                        <Blink to="/">
                          <button className="checkout-edit-order buy-more mt-3 mt-md-5">
                            <i className="fa"></i> Buy More
                          </button>
                        </Blink>
                        <Blink to="/checkout-online-medicine-drug-store-bangladesh">
                          <button className="checkout-proceed-btn mt-3 mt-md-5">
                            <img src="/assets/images/checkout.svg" className="checkout-img"/>
                            Checkout
                          </button>
                        </Blink>
                      </div> 
                    </div>
                  </Col> : <></> }
              </Row>
            </Container>
        </LayoutProvider> : <></>
      }
    </>
  )
}

export default Cart
