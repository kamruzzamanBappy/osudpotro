import DateFnsUtils from '@date-io/date-fns';
import {
  KeyboardDatePicker, MuiPickersUtilsProvider
} from '@material-ui/pickers';
import { find, map, reduce } from "lodash";
import moment from 'moment';
import dynamic from 'next/dynamic';
import Router, { useRouter } from 'next/router';
import { useEffect, useState } from "react";
import { Button, Col, Nav, Row } from "react-bootstrap";
import Dropdown from "react-dropdown";
import "react-dropdown/style.css";
import NumberFormat from "react-number-format";
import { useDispatch, useSelector } from "react-redux";
import styled from "styled-components";
import Cookies from 'universal-cookie';
import allActions from "../actions";
import fireApi from "../api";
import Blink from '../components/Blink';
import MetaDecorator from "../components/MetaDecorator";
import { defaultSEOImage } from "../constants/const";
import { LayoutProvider } from "../context/layoutContext";
import { checkResponseAndAuthState, toFloat } from '../helpers/functions';
import handleDiagnostic from "../logicals/handleDiagnostics";
const PurchaseSummary = dynamic(() => import('../containers/cart/PurchaseTotalContainer'));
const PrescriptionList = dynamic(() => import('../containers/PrescriptionListContainer'));
const LabModal = dynamic(() => import('../components/modals/LabModal'));
const OfferModal = dynamic(() => import('../components/modals/OfferModal'));
const RewardModal = dynamic(() => import('../components/modals/RewardModalDiagnostic'));
const AlertModal = dynamic(() => import('../components/modals/AlertModal'));
const DiagnosticCartItem = dynamic(() => import('../components/DiagnosticCartItem'));

const cookies = new Cookies();

const { diagnosticActions, placeOrderActions } = allActions

const AppointInfo = styled(Row)`
  .patient-address{
    font-size:16px;
    margin-bottom: 30px;
  }
  .MuiSvgIcon-root {
    font-size: 18px !important;
  }
`
const OrderItems = styled.div`
  margin: 15px -15px;
  .col-md-6 {
    flex: 0 0 100%;
    max-width: 100%;
  }
  .cart-item {
    background: #fff;
    margin-bottom:15px;
    .lab-name {
      font-size: 16px;
      font-weight: 600;
    }
    .delete-cart{
      display:none;
    }
  }
`

const Checkout = () => {

  const router = useRouter()
  const dispatch = useDispatch()
  const currentUser = useSelector((state) => state.login.currentUser)
  const patientAddresses = useSelector((state) => state.diagnostic.addresses)
  const patient = useSelector((state) => state.diagnostic.patient)
  const cartItems = useSelector((state) => state.diagnostic.cart)
  const [alertText, setAlertText] = useState("Please add an address")

  const [showAlertModal, setShowAlertModal] = useState(false)
  const [showOfferModal, setShowOfferModal] = useState(false)
  const [showLabModal, setShowLabModal] = useState(false)
  const placeOrderData = useSelector((state) => state.placeOrder.placeOrderData)

  const [addressSelected, setAddressSelected] = useState(false)
  const [offerCodeMessage,setOfferCodeMessage] = useState('')
  const [offerCode,setOfferCode] = useState('')

  const [isPrescriptionRequired, setIsPrescriptionRequired] = useState(false)
  const [offers,setOffers] =useState([])

  const [showModal,setShowModal] = useState(false)
  const [selectedDate, setSelectedDate] = useState(moment().format('YYYY-MM-DDTHH:mm:ss'));
  const [isGuestUser, setIsGuestUser] = useState(false)
  const [spInstruction,setSpInstruction] = useState('')
  const [checkoutError,setCheckoutError] = useState(null)
  const [rewardBonus,setRewardBonus] = useState(0)
  const [handlingFee, setHandlingFee] = useState(100)
  const [modalEditData, setModalEditData] = useState({
    name: '',
    address: '',
    address2: '',
    is_primary: true,
    contact: '',
    email: ''
  })

  const [orderReview,setOrderReview] = useState({
    subTotal:0,
    handlingFee,
    discount:0,
    total:0,
    rewardBonus
  })

  const seoData = {
    title: "Online Pharmacy | Buy Medicine Online In Bangladeshs | osudpotro",
    description: "Online Medicine orders: You can order medicines online with osudpotro and they will be delivered to you within 2-5 hours in Dhaka Cities",
    keywords: "pharmacy, online pharmacy, ordering medicines online",
    og_url: "/",
    og_imageUrl: defaultSEOImage
  }

  const placeOrderController = fieldObj => dispatch(placeOrderActions.placeOrder(fieldObj))
  const confirmPrescriptions = () => {
    placeOrderController({prescription_id: preparePrescriptionIdList})
  }
  const handleSpacialInstruction = ()=>{
    placeOrderController({instruction:spInstruction})
  }

  const handleDateChange = (date) => {
    let datTime = moment(date).format('YYYY-MM-DDTHH:mm:ss')
    setSelectedDate(datTime);
    dispatch(diagnosticActions.setPatient({...addressSelected,appoint_date:datTime}))
  };

  const handleDropdownChange = (e) => {
    const address = find(patientAddresses,{'_id':e.value})
    setAddressSelected(address)
    dispatch(diagnosticActions.setPatient({...address,appoint_date:selectedDate}))
  }

  const handleOfferCodeDelete = () => {
    setOfferCode('')
    placeOrderController({offerApplied:undefined})
  }

  const handlShowModal = () =>{
    setShowModal(true)
  }

  const proceedPayment = () => {
    const orderData = {
      appoinment_date: patient.appoint_date || selectedDate,
      address_id: patient._id,
      booked_items: JSON.stringify(map(cartItems, item => {return {diagnostic_lab_item_id:item.diagnostic_lab_item_id}})),
      total_regular_price: orderReview.subTotal,
      discount: orderReview.discount,
      grand_total: orderReview.total,
      sample_collection_charge: orderReview.handlingFee,
      os: 'web',
      reward_bonus: toFloat(orderReview.rewardBonus),
    }

    dispatch(diagnosticActions.setDiagnosticOrder(orderData))
    Router.pushRoute('/place-order-diagnostic')
  }

  useEffect(()=>{
    window.scrollTo(0, 0)

    const user_type_cookie = cookies.get("user_type");
    if (user_type_cookie !== "user") {
      setIsGuestUser(true)
      Router.push({
				pathname: '/login',
				query: { from: Router.router.asPath },
			})
    }
    handleDiagnostic.getDiagnosticCart({diagnosticActions,dispatch,cookies})
  },[])
  
  useEffect(() =>{
    if(!!cartItems && cartItems.length > 0){
      const tolalSellPrice = reduce(cartItems, (prev, item) => prev + item.price, 0 )
      const tolalRegularPrice = reduce(cartItems, (prev, item) => prev + item.regular_price, 0 )
      const totalDiscount = tolalSellPrice - tolalRegularPrice;
      const total = tolalSellPrice + handlingFee - rewardBonus;

      setOrderReview({
        subTotal:tolalRegularPrice,
        handlingFee,
        discount: totalDiscount,
        total: total,
        rewardBonus
      })
      
      dispatch(diagnosticActions.setDiagnosticOrder({
        total_regular_price: tolalRegularPrice,
        discount: totalDiscount,
        grand_total: total,
        sample_collection_charge: handlingFee,
        reward_bonus: toFloat(rewardBonus)
      }))
    }
  },[cartItems,handlingFee])

  useEffect(() =>{
    if(currentUser.userType && currentUser.userType === "user" && !!cartItems && cartItems.length > 0){
      const params = {
        booked_items: JSON.stringify(map(cartItems, item => {return {diagnostic_lab_item_id: item.diagnostic_lab_item_id}})),
        updated_at: cookies.get('diagnosticCartUpdatedAt')
      };
      const cartUpdatedCookie = parseInt(cookies.get('diagnosticCartUpdatedAt'))
      const expiry = new Date();
      expiry.setDate(expiry.getDate() + 365)
      
      fireApi.callApiWithToken(
        "diagnostic/booking/update_cart",params,cookies.get('token'),cookies.get('user_id')
      )
      .then( res => {
        if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
        if(!cartUpdatedCookie || res.data.data.updated_at > cartUpdatedCookie ){
          dispatch(diagnosticActions.updateCart(res.data.data.booked_items))
          cookies.set("diagnosticCartUpdatedAt", res.data.data.updated_at, { path: "/", expires: expiry })
        }
      })
    }
  },[cartItems,currentUser])

  useEffect(() => {
    
    if(currentUser.userType && currentUser.userType === "user") {
      fireApi.callApiWithToken("offers/get_available",{},cookies.get('token'),cookies.get('user_id'),null,'get')
      .then( res => {
        if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
        setOffers(res.data.data)
      })

      fireApi
      .callApiWithToken(
        "diagnostic/booking/sample_collection_charge",{},cookies.get('token'),cookies.get('user_id'),null,'get'
      )
      .then(res => {
        if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
        setHandlingFee(res.data.data.sample_collection_change)
      })
    }
  }, [currentUser])

  useEffect(() => {
    if(patientAddresses.length > 0){
      dispatch(diagnosticActions.setPatient({...patientAddresses[0],appoint_date:selectedDate}))
    }
  },[patientAddresses])

  return (
    <>
      { !isGuestUser ?
        <>
          <MetaDecorator seo={seoData} />
          <LayoutProvider layout="Main">
            <div className="container checkout-page">
              <Row>
                <Col lg={8} md={12} sm={12} className="pl-3">
                  <div className="checkout-page-title-area address-title mb-0">
                    <div className="checkout-title">
                      <span className="checkout-title-up">Patient</span>
                      <span className="checkout-title-down">Address </span>
                    </div>
                  </div>
                  <Row className="pb-5">
                      <Col lg={6} md={6}>
                        <div >
                          <label className="cus-radio">
                              </label>
                              <Dropdown
                                controlClassName="address-drop-down"
                                menuClassName="address-menu-class"
                                options={ map(patientAddresses, option => { return {value:option._id,label:option.address } })}
                                onChange={(e) => handleDropdownChange(e)}
                                value={ !!patient && patient?._id || ''}
                                placeholder="Select an option"
                              />
                        </div>
                      </Col>
                      <Col lg={6} md={6}>
                        <button
                            onClick={() => setShowLabModal(true)}
                            className="checkout-add-address"
                          >
                            Add New Address
                        </button>
                      </Col>
                      <Col md="12">
                        <div className="checkout-page-title-area mt-5 mb-3">
                          <span className="checkout-title-up">Patient Details</span>
                        </div>
                        <AppointInfo>
                          <Col lg={6}>
                            <Row className="patient-address">
                              <Col xs={4}>Name</Col>
                                <Col xs={8} className="d-flex justify-content-between"><span>:</span><div className="w-75">{!!patient && patient.name}</div></Col>
                              <Col xs={4}>Age</Col>
                                <Col xs={8} className="d-flex justify-content-between"><span>:</span><div className="w-75">{!!patient && patient.age}</div></Col>
                              <Col xs={4}>Gender</Col>
                                <Col xs={8} className="d-flex justify-content-between"><span>:</span><div className="w-75">{!!patient && patient.gender}</div></Col>
                              <Col xs={4}>Phone Number</Col>
                                <Col xs={8} className="d-flex justify-content-between"><span>:</span><div className="w-75">{!!patient && patient.contact?.substr(3)}</div></Col>
                            </Row>
                          </Col>
                          <Col lg={6}>
                            <div className="checkout-page-title-area mb-0 w-100">
                              <span className="checkout-title-up">Appointment Date</span>
                            </div>
                            <MuiPickersUtilsProvider utils={DateFnsUtils}>
                              <KeyboardDatePicker
                                  disablePast
                                  margin="normal"
                                  id="date-picker-dialog"
                                  label="Select Date"
                                  format="dd/MM/yyyy"
                                  value={selectedDate}
                                  onChange={handleDateChange}
                                  KeyboardButtonProps={{
                                      'aria-label': 'change date',
                                  }}
                              />
                            </MuiPickersUtilsProvider>
                          </Col>
                        </AppointInfo>
                      </Col>
                      
                  </Row>

                  <div
                    className="history-det-cont"
                    style={{
                      borderTop: "2px solid #b9b9b9",
                      paddingTop: "25px",
                    }}
                  >
                    <div className="checkout-page-title-area mb-0">
                      <span className="checkout-title-up">Order</span>
                      <span className="checkout-title-down">Summary</span>
                    </div>

                    <OrderItems>
                      {cartItems?.map( cartItem => <DiagnosticCartItem  key={cartItem.diagnostic_item_id} cartItem={cartItem}/>)}
                    </OrderItems>
                    
                  </div>
                </Col>
                <Col
                  lg={4} md={12} sm={12}
                  className="purchase-summary-checkout-area"
                >
                  <div className={`offer-section ${placeOrderData && placeOrderData.offerApplied ? 'flex-column':''}`}>
                    {!placeOrderData ||
                        (!placeOrderData.offerApplied && (
                            <div className="offer-area" onClick={()=> setShowOfferModal(true)}>
                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
                                <path d="M341.65 181.65l-11.31-11.31c-6.25-6.25-16.38-6.25-22.63 0L170.35 307.72c-6.25 6.25-6.25 16.38 0 22.63l11.31 11.31c6.25 6.25 16.38 6.25 22.63 0l137.37-137.37c6.24-6.26 6.24-16.39-.01-22.64zM192 224c17.67 0 32-14.33 32-32s-14.33-32-32-32-32 14.33-32 32 14.33 32 32 32zm128 64c-17.67 0-32 14.33-32 32s14.33 32 32 32 32-14.33 32-32-14.33-32-32-32zm192-32c0-36.5-18.8-68.4-46.7-86.7 6.8-32.9-2.7-68.7-28.3-94.3-25.6-25.7-61.5-35.1-94.3-28.3C324.2 18.7 292.3 0 256 0s-68.3 18.7-86.7 46.7C136.4 39.9 100.6 49.4 75 75c-25.7 25.6-35.1 61.5-28.3 94.3C18.6 187.8 0 219.8 0 256c0 36.3 18.7 68.3 46.7 86.7-6.8 32.9 2.7 68.7 28.3 94.3 25.6 25.7 61.2 35.1 94.3 28.3 18.5 28.1 50.5 46.7 86.7 46.7 36.4 0 68.3-18.8 86.7-46.7 33.1 6.8 68.7-2.7 94.3-28.3 25.7-25.6 35.1-61.5 28.3-94.3 28.1-18.5 46.7-50.5 46.7-86.7zm-108.3 61.3c9.1 19.9 30.3 54.8-.7 85.8-28 28-55.3 14.5-85.8.7-7.7 20.6-17.3 60.2-61.2 60.2-45.3 0-54.7-42.8-61.2-60.2-21.1 9.6-54.9 30.2-85.9-.8-32-32-8.4-68.9-.7-85.8C87.6 309.5 48 299.9 48 256c0-45.3 42.8-54.7 60.3-61.3-9.1-19.9-30.3-54.8.7-85.8 32-32 68.9-8.4 85.8-.7C202.5 87.6 212.1 48 256 48c45.3 0 54.7 42.8 61.2 60.4 19.9-9.1 54.8-30.3 85.8.7 32 32 8.4 68.9.7 85.8 20.6 7.7 60.2 17.3 60.2 61.2 0 45.3-42.8 54.7-60.2 61.2z"/>
                              </svg>
                              <span className="aplyOffer">Apply Offer</span>
                            </div>
                        ))}
                      {placeOrderData && placeOrderData.offerApplied && (
                        <div className="offer-code-wrap">
                          <span>{offerCodeMessage}</span>
                          <span>
                            <i className="fa" onClick={()=> setShowOfferModal(true)} style={{cursor:'pointer',marginRight:8 }}>&#xf044;</i>
                            <i className="fa" onClick={()=> handleOfferCodeDelete()} style={{cursor:'pointer'}}>&#xf057;</i>
                          </span>
                        </div>
                      )}
                      <div className="offer-area">
                        { rewardBonus === 0 ? <i className="fa">&#xf06b;</i> : <></>}
                        <span className="aplyOffer">
                            <span onClick={()=>handlShowModal()}>{ rewardBonus === 0 ? 'Use Rewards' : 'Rewards applied' } </span> { rewardBonus !== 0 ? <i className="fa" onClick={()=>setRewardBonus(0)} style={{fontSize:14}}>&#xf057;</i> : <></> } 
                        </span>
                      </div>
                  </div>
                  <div className="special-instruction">
                    <label className="label">Special Instruction</label>
                    <textarea type="text" className="form-control" onBlur={handleSpacialInstruction}
                    value={spInstruction}
                    onChange={(e) => setSpInstruction(e.target.value)}
                    />
                  </div>
                  
                  <div className="purchase-summary-checkout">
                    <div className="purchase-summary sub-total">
                      <Row>
                        <Col xs="8">Sub Total</Col>
                        <Col xs="4" className="text-right">
                          <NumberFormat
                            value={orderReview.subTotal}
                            displayType={"text"}
                            thousandSeparator={true}
                            prefix={`৳`}
                            decimalScale={2}
                            fixedDecimalScale={true}
                            type="currency"
                            renderText={(value) => value}
                          />
                        </Col>
                      </Row>
                      <Row>
                        <Col xs="8">Discount</Col>
                        <Col xs="4" className="text-right">
                          <NumberFormat
                            value={orderReview.discount}
                            displayType={"text"}
                            thousandSeparator={true}
                            prefix={`৳`}
                            decimalScale={2}
                            fixedDecimalScale={true}
                            type="currency"
                            renderText={(value) => value}
                          />
                        </Col>
                      </Row>
                      { rewardBonus !== 0 &&
                        <Row>
                          <Col xs="8">Reward</Col>
                          <Col xs="4" className="text-right">
                            -<NumberFormat
                              value={rewardBonus}
                              displayType={"text"}
                              thousandSeparator={true}
                              prefix={`৳`}
                              decimalScale={2}
                              fixedDecimalScale={true}
                              type="currency"
                              renderText={(value) => value}
                            />
                          </Col>
                        </Row>
                      }
                      

                      <Row>
                        <Col xs="8">
                          <span className="del-fee">Sample Collection Charge </span>
                        </Col>
                        <Col xs="4" className="text-right">
                          <NumberFormat
                            value={handlingFee}
                            displayType={"text"}
                            thousandSeparator={true}
                            prefix={`৳`}
                            decimalScale={2}
                            fixedDecimalScale={true}
                            type="currency"
                            renderText={(value) => value}
                          />
                        </Col>
                      </Row>
                    </div>
                    <div className="purchase-summary grand-total">
                      <Row>
                        <Col xs="8">Total</Col>
                        <Col xs="4" className="text-right">
                          <NumberFormat
                            value={orderReview.total}
                            displayType={"text"}
                            thousandSeparator={true}
                            prefix={`৳`}
                            decimalScale={2}
                            fixedDecimalScale={true}
                            type="currency"
                            renderText={(value) => value}
                          />
                        </Col>
                      </Row>
                    </div>

                    <div className="purchase-summary-btn-area">
                      <Nav.Item as="li" >
                        <Blink to="/diagnostic/all-test" > 
                        <i className="fa"></i> Buy More 
                        </Blink>
                      </Nav.Item>
                      <Nav.Item as="li">
                        <Blink to="/diagnostic/all-test"> 
                          <i className="fa">&#xf303;</i> Edit Order 
                        </Blink>
                      </Nav.Item>
                      <Nav.Item as="li" >
                        <Button variant="primary" className="proceed-btn" type="button" onClick={() => proceedPayment()}>
                          Proceed to Payment
                        </Button>
                      </Nav.Item>
                    </div>
                  </div>
                </Col>
              </Row>
            </div>

            {/* <AddAddressModal
              show={addAddress}
              handleShow={setAddAddress}
              fromCheckout={true}
            /> */}

            <LabModal showModal={showLabModal} setShowModal={setShowLabModal} controlView="checkout"/>

            <OfferModal 
              show={showOfferModal}
              handleModalClose={() => setShowOfferModal(false)}
              setOfferCode={setOfferCode}
              offers={offers}
            />

            <RewardModal 
              show={showModal} 
              handleModalClose={() => setShowModal(false)} 
              setRewardBonus={setRewardBonus}
              diagnostic = {true}
            />

            <AlertModal
              show={showAlertModal}
              buttonText="OK"
              message={alertText}
              handleModalClose={() => setShowAlertModal(false)}
            />
          </LayoutProvider></> : <></>
      }
    </>
  );
};

export default Checkout;
