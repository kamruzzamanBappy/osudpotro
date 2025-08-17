
import { findIndex } from "lodash";
import moment from 'moment';
import dynamic from 'next/dynamic';
import Router, { useRouter } from 'next/router';
import { useEffect, useState } from "react";
import { Button, Col, Container, Modal, Nav, Row } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import Swal from 'sweetalert2';
import Cookies from "universal-cookie";
import allActions from "../actions";
import fireApi from "../api";
import Blink from '../components/Blink';
import MetaDecorator from '../components/MetaDecorator';
import PaymentMehod from "../components/PaymentMethod";
import When from "../components/When";
import { LayoutProvider } from "../context/layoutContext";
import { checkResponseAndAuthState, emptyLogState } from "../helpers/functions";

const AlertModal = dynamic(() => import('../components/modals/AlertModal'));
const cookies = new Cookies();

const PlaceOrder = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.login.currentUser)  
  const placeOrderData = useSelector((state) => state.placeOrder.placeOrderData)
  const {cartData,cartTotal} = useSelector((state) => state.cart) 

  const [trxID,setTrxID] = useState('')
  const [paymentId,setPaymentId] = useState('')
  let userType = cookies.get("user_type");

  const [isGuestUser, setIsGuestUser] = useState(false);
  const [activeMethod, setActiveMethod] = useState("cod")
  const [isAccepted,setIsAccepted] =  useState(false)
  const [acceptedErorr,setAcceptedErorr] = useState(false)
  const [customerOrder, setCustomerOrder] = useState(false)
  const [monthlyRepeatOrder, setMonthlyRepeatOrder] = useState(false)
  const [customerOrderAddress, setCustomerOrderAddress] = useState(null)
  const [alertMessage, setAlertMessage] = useState("");
  const [link, setLink] = useState(null);

  const [showAlertModal, setShowAlertModal] = useState(false)
  const [orerStatusModal, setOrderStatusModal ] = useState(false)
  const [hasCatalogueProduct, setHasCatalogueProduct] = useState(false)
  const [isPlaceOrderFetching, setPlaceOrderFetching] = useState(false)
  const [defaultDeliveryMethod,setDefaultMethod] = useState(8)
  const [paymentMethods,setPaymentMethods] = useState([])

  const getPaymentMethods = () => {
    return fireApi
      .callApiWithToken(
        "order/get_payment_methods",
        {},
        cookies.get("token"),
        cookies.get("user_id"),
        dispatch,
        'get'
      )
      .then((res) => {
        console.log
        if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
        if(!res.data.status){
          Swal.fire('Error', res.data.message, 'error')
          return;
        }
        const activePaymentMethods = res.data.data.filter(method => method.is_active)
        setPaymentMethods(activePaymentMethods)
      });
  };


  useEffect(() => {
    window.scrollTo(0, 0);
    if (userType !== "user") {
      emptyLogState(dispatch)
      setIsGuestUser(true)
      Router.push({
				pathname: '/login',
				query: { from: Router.router.asPath },
			})
    }

    const isCustomerOrder = localStorage.getItem('customerOrder')==="true"
    setCustomerOrder(isCustomerOrder)

    let defaultDelMethod = cookies.get("default_delivery_method")
    if(!!defaultDelMethod){
      setDefaultMethod(defaultDelMethod)
    }
  }, []);

  useEffect(()=>{
    if(currentUser.userType === 'user'){
      getPaymentMethods();
    }
  },[currentUser])

  useEffect(() => {
    if (cartData.length > 0 && findIndex(cartData, item=> item.is_showcasing === 1) !== -1) setHasCatalogueProduct(true);
  }, [cartData]);

  useEffect(() => {
    if (customerOrder) {
      setCustomerOrderAddress(JSON.parse(localStorage.getItem('customerOrderAddress')) || null)
    }
  }, [customerOrder])
  
  useEffect(() => {
    if(placeOrderData && placeOrderData.isCourierDelievery && activeMethod === 'cod'){
        setActiveMethod('ssl_commerz')
    }
  }, [placeOrderData]);

  useEffect(() => {
    if(placeOrderData && placeOrderData.reward_bonus>0 && cartTotal.cartTotal === 0 && !hasCatalogueProduct){
        setActiveMethod('osud_wallet')
    }
  }, [placeOrderData,cartTotal]);

  const setPaymentMethod = (method) =>{
    if(hasCatalogueProduct && (method === 'ssl_commerz' || method === 'osud_wallet')){
      setShowAlertModal(true);
      setAlertMessage("Please select cash on delivery. <span><strong>NB:</strong> Some cart items got no price. Our customer care will contact you with the updated price shortly!</span></p>");
      setLink(null);
      return
    }
    setActiveMethod(method)
  }

  const checkPlaceOrderRequirement = (trxID) =>{
    if (cartTotal && cartTotal.cartTotal < 1 || !trxID || isPlaceOrderFetching) {
      return false
    }

    if (activeMethod === "osud_wallet") {
      if (currentUser.wallet_amount < cartTotal.cartTotal) {
        setShowAlertModal(true);
        setAlertMessage("Insufficient balance in osudpotro reward ");
        setLink("/osudpotro-reward");
        return false;
      }
    }

    if (activeMethod === "credit") {
      if (!currentUser.remaining_credit || currentUser.remaining_credit < cartTotal.cartTotal) {
        setShowAlertModal(true);
        setAlertMessage("Insufficient credit");
        return;
      }
    }

    if (hasCatalogueProduct && placeOrderData.isCourierDelievery) {
      setShowAlertModal(true);
      setAlertMessage("Some of the item got showcasing price, please remove those item and order again!");
      setLink(null);
      return false;
    }
    return true;
  }

  const fetchTransacetionDetails = async () =>{
    return await fireApi
    .callApiWithToken(
      "users/get_tran_id",
      { tran_type: 'order' },
      cookies.get("token"),
			cookies.get("user_id")
    )
    .then((res) => {
      if(!checkResponseAndAuthState(res,dispatch,currentUser)) return false;
      if(!res.data.status){
        Swal.fire('Error', res.data.message, 'error')
        return;
      }
      let trx_id = res.data.data.tran_id;
      dispatch(allActions.placeOrderActions.placeOrder({trx_id}))
      return trx_id;
    })
  }

  

  const placeOrderToServer = async () => {
    if(!isAccepted) {
      setAcceptedErorr(true)
      return false;
    }
    if(isPlaceOrderFetching) return false;
    let trxID = await fetchTransacetionDetails()
    let isValidOrder = checkPlaceOrderRequirement(trxID)
    setPlaceOrderFetching(isValidOrder)
    if(!isValidOrder) return

    const deliveryMethodId = placeOrderData.delievery_method_id || defaultDeliveryMethod
    const isSealbox = placeOrderData.is_sealbox || false
    
    let params = {
      address_id: placeOrderData.selectedAddress,
      delievery_method_id: deliveryMethodId,
      payment_method: activeMethod,
      trx_id: trxID,
      instruction:placeOrderData.instruction || '',
      offer_code:
      placeOrderData.offerApplied &&
      placeOrderData.offerApplied.offerCode || "",
      prescription_id: JSON.stringify(placeOrderData.prescription_id)|| '',
      schedule_time: placeOrderData.schedule_time,
      is_sealbox:isSealbox,
      is_upfront_payment:placeOrderData.is_upfront_payment,
      os:'web',
      reward_bonus:placeOrderData.reward_bonus
    };

    let apiName = "order/order_web";

    if(customerOrder){
      params = {
        is_customer_care_order: 1,
        address: customerOrderAddress.address,
        address2:customerOrderAddress.address2,
        delievery_method_id: deliveryMethodId,
        payment_method: activeMethod,
        mobile: customerOrderAddress.contact,
        trx_id: trxID,
        name: customerOrderAddress.name,
        lat:customerOrderAddress.lat,
        long:customerOrderAddress.long,
        email:customerOrderAddress.email,
        instruction:placeOrderData.instruction || '',
        offer_code:
        placeOrderData.offerApplied &&
        placeOrderData.offerApplied.offerCode || "",
        is_sealbox:isSealbox,
        is_upfront_payment:placeOrderData.is_upfront_payment,
        os:'web',
      }
    }

    if(placeOrderData.scheduled){
      params['schedule_time'] = moment(placeOrderData.schedule_time).format('YYYY-MM-DD HH:mm:ss')
    }
    const merchant_token = cookies.get("merchant_token")

    if(!!merchant_token){
      params.merchant_token = merchant_token
    }
    

    fireApi
      .callApiWithToken(
        apiName, params,
        cookies.get("token"),
        cookies.get("user_id")
      )
      .then((res) => {
        if (!res || !res.data) {
          setPlaceOrderFetching(false)
          return false
        };

        if (res && res.token_refreshed) {
            let expiry = new Date()
            expiry.setDate(expiry.getDate() + 365)
            cookies.set("token", res.token, { path: "/", expires: expiry })
            if(!!user)  dispatch(allActions.loginActions.currentUserToStore({ ...user, token: res.token }))
        }
        if (res.data && activeMethod !== "osud_wallet") {
          if ('status' in res.data && !res.data.status) {
            setShowAlertModal(true);
            setAlertMessage(res.data.message);
            setPlaceOrderFetching(false)
            setLink("");
            return;
          }
        }
        if (!res.data.status && activeMethod !== "ssl_commerz") {
          setShowAlertModal(true);
          setAlertMessage(res.data.message)
          if (activeMethod === "osud_wallet") {
            setLink("/osudpotro-reward");
          }
          setPlaceOrderFetching(false)
          return;
        }
        cookies.set("tran_id", trxID, {path: "/"})
        if(customerOrder){
          localStorage.removeItem('customerOrderAddress')
          localStorage.removeItem('customerOrder')  
        } 
        if (!!res.data.data && !!res.data.data.gatewayPageUrl) {
          window.location.replace(res.data.data.gatewayPageUrl);
        }else{
          dispatch(allActions.cartActions.emptyCart())
          dispatch(allActions.placeOrderActions.emptyOrderData())
          setPlaceOrderFetching(false)
          cookies.remove('prescriptionIds', { path: '/' });
          router.push("/payment-success","/payment-success");
        }
    })
  }
  

  const seoData = {
    title:`Offer & Discount On Online Medicine Order In Dhaka | osudpotro`,
    description:`Online Medicine Shopping - Buy medicines online with home delivery at great discounts & offers from Bangladesh's top online pharmacy & most trusted medical store, osudpotro. `,
    keywords: `buy medicines in dhaka, Offer On Purchase, Discountsand offers`,
    og_url:`/place-your-cart-order-online-medicine-drug-in-bangladesh`,
    og_imageUrl: ``
  }
  
  return (
    <>
      { !isGuestUser ?
        <LayoutProvider layout="Main">
          <MetaDecorator seo = {seoData} />
          <div style={{ paddingTop: "50px", paddingBottom: "50px" }}>
            <Container>
              <Row>
                <Col lg={8} md={6} sm={12} className="pl-3">
                  <div className="title-heading checkout-heading">
                    Checkout Payment
                  </div>

                  <div className="payment-method-cont" >
                    { !!paymentMethods && paymentMethods.map((method,key) => {
                          return <PaymentMehod method={method} 
                                    data={placeOrderData} 
                                    cartTotal={cartTotal}
                                    isCustomer={customerOrder}
                                    activeMethod={activeMethod}
                                    setPaymentMethod={setPaymentMethod} 
                                    key={`method_${key}`}/>
                        })
                    }
                  </div>

                  <div  className={`acpt-area my-3 pr-2 arrange-for-me-checkmark border-heighlight`}>
                    <label className="container checkbox-wrap terms-label checkout-page-terms" id="monthly-repeat">
                      <span className="terms-checkbox">
                        <input
                          htmlFor="monthly-repeat"
                          name="monthly-repeat"
                          className="arrange-for-me-box"
                          type="checkbox"
                          value={monthlyRepeatOrder}
                          checked={monthlyRepeatOrder}
                          onChange={(e) => {
                            setMonthlyRepeatOrder(currMonthlyRepeatOrder => !currMonthlyRepeatOrder)
                          }}
                        />
                        <span className={`arrange-for-me-checkmark`}></span>
                      </span>
                      <div className="checkbox-content">
                        <h5>I want to buy this again</h5>
                        <span>After selecting this, our representative will confirm the next order generating date by calling you. You can also edit the items as you need.
                        </span> 
                      </div>
                      
                    </label>
                  </div>
                  <div className="acpt-area mt-3" className={`arrange-for-me-checkmark ${acceptedErorr ? 'checkouterror' : ''}`}>
                    <label className="container checkbox-wrap terms-label checkout-page-terms">
                      <span className="terms-checkbox">
                        <input
                          className="arrange-for-me-box"
                          type="checkbox"
                          value={isAccepted}
                          checked={isAccepted}
                          onChange={(e) => {
                            setIsAccepted(currIsAccepted => !currIsAccepted)
                            setAcceptedErorr(isAccepted)
                          }}
                        />
                        <span className={`arrange-for-me-checkmark ${acceptedErorr ? 'hasError' : ''}`}></span>
                      </span>
                      <span>
                        By clicking the check button below, I hereby agree to and accept the
                        <Blink to="/terms-and-conditions" as="/terms-and-conditions">
                          terms and conditions
                        </Blink>,
                        <Blink to="/disclaimer" as="/disclaimer">
                          legal disclaimer
                        </Blink>, 
                        <Blink to="/privacy-policy" as="/privacy-policy">
                          privacy policy
                        </Blink>, 
                        <Blink to="/refund-and-return-policy" as="/refund-and-return-policy">
                          refund and return policy
                        </Blink>
                        </span>
                    </label>
                  </div>

                </Col>
                <Col lg={4} md={6} sm={12}>
                  <div className="purchase-summary-checkout">
                    <div
                      style={{
                        textAlign: "center",
                        backgroundColor: "transparent",
                        marginTop: "15px",
                        marginBottom: "15px",
                      }}
                    >
                      <p style={{ fontSize: "24px" }}>
                      You can review this order before placing the order
                      </p>
                      <div className="purchase-summary-btn-area">
                        <Nav.Item as="li" >
                            <Blink to="/" ><i className="fa"></i> Buy More</Blink>
                       </Nav.Item>
                       <Nav.Item as="li">
                            <Blink to="/cart-online-medicine-drug-store-bangladesh">
                            <i className="fa">&#xf560;</i> Review Order
                            </Blink>
                       </Nav.Item>
                       <Nav.Item as="li">
                            <Nav.Link onClick={placeOrderToServer}>
                              <When condition={isPlaceOrderFetching}>
                                <i className="fa fa-spin mr-2">&#xf1ce;</i> 
                              </When>
                              <span className="palce-order-spn">Place Order</span>
                            </Nav.Link>
                       </Nav.Item>
                    </div>
                     
                    </div>
                  </div>
                </Col>
              </Row>
            </Container>
          </div>

          <AlertModal
            show={showAlertModal}
            message={alertMessage}
            buttonText="OK"
            link={link}
            linkText="Go to your reward"
            handleModalClose={() => setShowAlertModal(false)}
          />

          <Modal
            show={orerStatusModal}
            centered={true}
            keyboard={false}
            onHide={() => {
              setOrderStatusModal(false);
            }}
          >
            <Modal.Body
              style={{ display: "flex", justifyContent: "center", width: 500 }}
            >
              <div
                className="history-det-cont"
                style={{
                  borderTop: "2px solid #b9b9b9",
                  paddingTop: "25px",
                }}
              >
                <div className="checkout-page-title-area">
                  <span className="checkout-title-up">Order</span>
                  <span className="checkout-title-down">Summary</span>
                </div>

                {/* {cartData.map((cartItem, index) => (
                  <OrderHistoryList
                    item={cartItem}
                    is_checkout={true}
                    key={index}
                  />
                ))} */}
              </div>
            </Modal.Body>
            <Modal.Footer style={{ justifyContent: "center" }}>
              <Button
                className="guest-modal-footer-button"
                variant="secondary"
                onClick={() => setOrderStatusModal(false)}
              >
                OK
              </Button>
            </Modal.Footer>
          </Modal>
      </LayoutProvider> : <></>
      }
    </>
  );
};

export default PlaceOrder;
