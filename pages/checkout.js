import { filter, find, findIndex, includes, map } from "lodash";
import moment from 'moment';
import dynamic from 'next/dynamic';
import Router, { useRouter } from 'next/router';
import { useEffect, useState } from "react";
import { Button, Col, Nav, Row } from "react-bootstrap";
import Dropdown from "react-dropdown";
import "react-dropdown/style.css";
import { useDispatch, useSelector } from "react-redux";
import Swal from 'sweetalert2';
import Cookies from 'universal-cookie';
import allActions from "../actions";
import fireApi from "../api";
import Blink from '../components/Blink';
import MetaDecorator from "../components/MetaDecorator";
import AddAddressModal from "../components/modals/AddAddressModal";
import NoDataFound from "../components/NoDataFound";
import OrderHistoryList from "../components/OrderHistory";
import { defaultSEOImage } from "../constants/const";
import { LayoutProvider } from "../context/layoutContext";
import { checkResponseAndAuthState, emptyLogState } from "../helpers/functions";
const PurchaseSummary = dynamic(() => import('../containers/cart/PurchaseTotalContainer'));
const PrescriptionList = dynamic(() => import('../containers/PrescriptionListContainer'));
const OfferModal = dynamic(() => import('../components/modals/OfferModal'));
const RewardModal = dynamic(() => import('../components/modals/RewardModal'));
const AlertModal = dynamic(() => import('../components/modals/AlertModal'));
const ToastAlert = dynamic(() => import('../components/ToastAlert'));

const customerOrderPropertyToShow = ['name', 'address', 'contact']
const DeliveryTypeModal = dynamic(() => import('../components/modals/DeliveryTypeModal'));
const cookies = new Cookies();

const Checkout = () => {

  const router = useRouter()
  const dispatch = useDispatch()
  const currentUser = useSelector((state) => state.login.currentUser)
  const cartFromRedux = useSelector((state) => state.cart.cartData) || []
  const cartTotal = useSelector((state) => state.cart.cartTotal)
  const [cartData, setCartData] = useState([...cartFromRedux])
  const [customerOrder, setCustomerOrder] = useState(false)
  const [customerOrderAddress, setCustomerOrderAddress] = useState(null)
  const [alertText, setAlertText] = useState("Please add an address")

  const [showAlertModal, setShowAlertModal] = useState(false)
  const [showOfferModal, setShowOfferModal] = useState(false)

  const placeOrderData = useSelector((state) => state.placeOrder.placeOrderData)

  const [primaryAddress, setPrimaryAddress] = useState(null)
  const [otherAddresses, setOtherAddresses] = useState([])
  const [addAddress, setAddAddress] = useState(false)
  const [isPrimarySelected, setIsPrimarySelected] = useState(true)
  const [addressSelected, setAddressSelected] = useState(false)
  const [selectedAddressId, setSelecedAddressId] = useState('')
  const [latLong, setLatLong] = useState(null)
  const [offerCodeMessage,setOfferCodeMessage] = useState('')
  const [offerCode,setOfferCode] = useState('')

  const [isPrescriptionRequired, setIsPrescriptionRequired] = useState(false)
  const [customerOrderPrivilege, setCustomerOrderPrivilege] = useState(false)
  const [deliveryPopup, setDeliveryPopup] = useState(false)
  const [preparePrescriptionIdList, setPreparePresriptionIdList] = useState([])
  const [sealboxObj, setSealboxObj] = useState(null)
  const [offers,setOffers] =useState([])

  const [scheduled,setScheduled] = useState(false)
  const [showModal,setShowModal] = useState(false)
  const [deliveryTypes, setDeliveryTypes] = useState([])
  const [isCourierDelievery, setIsCourierDelievery] = useState(false)
  const [showDeliveryModal,setShowDeliveryModal] = useState(false)
  const [deliverySchedule,setDeliverySchedule] = useState(moment().format('YYYY-MM-DDTHH:mm:ss'))
  const [isSealbox,setIsSealbox] = useState(0)
  const [isGuestUser, setIsGuestUser] = useState(false)
  const [payment,setPayment] = useState(null)
  const [selectedDeliveryType,setSelectedDeliveryType] = useState(8)
  const [spInstruction,setSpInstruction] = useState('')
  const [checkoutError,setCheckoutError] = useState(null)
  const [rewardBonus,setRewardBonus] = useState(0)
  const [showPrescriptionAlert,setShowPrescriptionAlert] = useState(false)
  const [modalEditData, setModalEditData] = useState({
    name: '',
    address: '',
    address2: '',
    is_primary: true,
    contact: '',
    email: ''
  })

  const swipperParams = {
    slidesPerView: 2,
    spaceBetween: 10,
  }

  const seoData = {
    title: "Online Pharmacy in Bangladesh | Buy Medicines Online, Fast Home Delivery | osudpotro",
    description: "Online Medicine orders: You can order medicines online with osudpotro and they will be delivered to you within 2-5 hours in Dhaka Cities",
    keywords: "pharmacy, online pharmacy, ordering medicines online",
    og_url: "/",
    og_imageUrl: defaultSEOImage
  }
  
  useEffect(() => {
    if(!!router.query.e){
      Swal.fire('Payment Failed', decodeURI(router.query.e).replace(/-/,' ').toLocaleUpperCase() , 'error')
    }
  },[])

  const placeOrderController = fieldObj => {
    if(!!fieldObj.selectedAddress){
      let expiry = new Date()
      expiry.setDate(expiry.getDate() + 1)
      let isPrimary = true;
      if(!!currentUser.addressBook){
        let address = currentUser.addressBook.find(address => address._id == fieldObj.selectedAddress)
        if(!!address){
          isPrimary = address.is_primary
        }else{
          cookies.remove('selectedAddress', { path: "/"})
        }
      }
      cookies.set('selectedAddress',JSON.stringify({isPrimary,addressId:fieldObj.selectedAddress}),{ path: "/", expires: expiry })
    }
    let newObj = fieldObj
    if(!!placeOrderData){
      newObj = { ...placeOrderData, ...fieldObj}
    }
    dispatch(allActions.placeOrderActions.placeOrder(newObj))
  }

  const confirmPrescriptions = () => {
    placeOrderController({prescription_id: preparePrescriptionIdList})
  }

  const getCustomerOrderAddressView = address => {
    return map(address, (field, index) => {
      if (includes(customerOrderPropertyToShow, index))
        return <li key={index}>{field}</li>
    })
  }

  const getPlaceOrderUrl = () => {
    if (!customerOrder && !!placeOrderData && !!selectedAddressId) {
      return { to: "/place-order", as: "/place-your-cart-order-online-medicine-drug-in-bangladesh" }
    } else if (customerOrder && customerOrderAddress !== null && customerOrderAddress.address !== '' ) {
      return { to: "/place-order", as: "/place-your-cart-order-online-medicine-drug-in-bangladesh" }
    } else {
      return { to: "/checkout", as: "/checkout-online-medicine-drug-store-bangladesh" }
    }
  }

  const fetchCartTotalFromServer = (delType,updateDeliveryType=true) => {
    let lat = '', long = ''

    if(latLong !== null && customerOrder) {
      lat = latLong.lat
      long = latLong.long
    }
    const params = { address_id: '',lat,long,enable_del_method_filter: true}
    if(!customerOrder){
      params['address_id'] = selectedAddressId
    }
    
    if(delType !== undefined){
      params['delievery_method_id'] = delType
    }
    if(offerCode !== ''){
      params['offer_code'] = offerCode
    }
    if(rewardBonus !== 0){
      params['reward_bonus'] = parseFloat(rewardBonus).toFixed(2)
    }
    if(sealboxObj !== null && sealboxObj !== undefined){
      params['is_sealbox'] = sealboxObj.is_sealbox
    }

    let expiry = new Date()
    expiry.setDate(expiry.getDate() + 1)

    return fireApi
      .callApiWithToken(
        "cart/get_total",
        params,
        cookies.get("token"),
			  cookies.get("user_id"),
      )
      .then((res) => {
        if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
        if((offerCode !== '' && !res.data.status) || !res.data.status){

          if(res.data.total <= 0){
            dispatch(allActions.cartActions.emptyCart())
            dispatch(allActions.cartActions.calculateCartTotal(0))
          }

          setCheckoutError({status:true,message:res.data.message})
          Swal.fire('Error', res.data.message, 'error')
          if(!!offerCode){
            setOfferCode('')
          }
          setRewardBonus(0)
          return;
        }
        setCheckoutError(null)
        if(offerCode !== ''){
          setOfferCodeMessage(res.data.message)
          placeOrderController({offerApplied: {offerCode}})
        }
        if(rewardBonus !== 0){
          setRewardBonus(rewardBonus)
          let newObj = {
            reward_bonus: rewardBonus
          }
          if(offerCode !== ''){
            newObj ={...newObj,offerApplied: {offerCode}}
          }
          placeOrderController({...newObj})
        }
        const { total, cart_count, delievery_fee,delievery_fee_message,discount, delievery_methods,del_fee_popup,is_courier_delievery,sealbox,upfront_amount } = res.data.data;
        if(updateDeliveryType){
          setDeliveryTypes(delievery_methods) 
          setDeliveryPopup(del_fee_popup)
          let defaultDeliveryMethod = delievery_methods[0].delievery_method_id
          cookies.set("default_delivery_method", defaultDeliveryMethod, { path: "/", expires: expiry });
        }
        
        if(is_courier_delievery && sealboxObj === null)  setSealboxObj(sealbox)
        setIsCourierDelievery(is_courier_delievery)
        setPayment({total,upfront_amount})
        dispatch(
          allActions.cartActions.calculateCartTotal({
            sub_total: cart_count,
            delievery_fee: delievery_fee,
            discount: discount,
            cartTotal: total,
            delivery_fee_msg:delievery_fee_message
          })
        );
        return true;
      });
  }

  const getCartDataFromServer = async (offerCode = '') => {
    let params= {}
    if(!!offerCode){
      params['offer_code'] = offerCode
    }
    if(!!selectedAddressId){
      params['address_id'] = selectedAddressId
    }

    if(!!selectedDeliveryType){
      params['delievery_method_id'] = selectedDeliveryType
    }

    return await fireApi
      .callApiWithToken(
        "cart/get", params,
        cookies.get("token"),
			  cookies.get("user_id"),
        dispatch
      ).then(async (res) => {
        if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
        if(!res.data.status){
          if(!!offerCode){
            setOfferCode('')
          }
          Swal.fire('Error', res.data.message, 'error')
          return;
        }
        setCartData(res.data.data)
        await dispatch(allActions.cartActions.cart(res.data.data));
      });
  };

  const handleSpacialInstruction = ()=>{
    placeOrderController({instruction:spInstruction})
  }

  const checkPlaceOrderValid = (selectedDeliveryType,isPartialPayment=false) => {
    if (!customerOrder && placeOrderData && !selectedAddressId) {
      setShowAlertModal(true)
      return
    }
    if (customerOrder && customerOrderAddress === null) {
      setShowAlertModal(true)
      return
    }

    let newPlaceOrderData = {
      delievery_method_id: selectedDeliveryType,
      is_sealbox:isSealbox,
      instruction:spInstruction,
      is_upfront_payment:0,
      isCourierDelievery,
      reward_bonus:rewardBonus,
      selectedAddress:selectedAddressId,
    }
    if(isPartialPayment){
      newPlaceOrderData = {...newPlaceOrderData,is_upfront_payment:1}
    }
    if(scheduled){
      newPlaceOrderData = {...newPlaceOrderData,scheduled,schedule_time:moment(deliverySchedule).format('YYYY-MM-DD HH:mm:ss')}
    }
    placeOrderController({...newPlaceOrderData})
    router.push(getPlaceOrderUrl().to,getPlaceOrderUrl().as)
  }

  const handlePrimaryAddressSelected = () => {
    setIsPrimarySelected(true);
    if(!!primaryAddress){
      const {_id} = primaryAddress
      setRewardBonus(0)
      setSelecedAddressId(_id);
      placeOrderController({selectedAddress: _id})
    }else{
      setSelecedAddressId('');
      placeOrderController({selectedAddress: ''})
    }
  }

  const handleOtherAddressSelected = () => {
    setIsPrimarySelected(false);
    if (otherAddresses.length > 0) {
      const {_id,address} =  otherAddresses[0]
      setRewardBonus(0)
      setAddressSelected(address)
      setSelecedAddressId(_id);
      placeOrderController({selectedAddress: _id})
    }
  }

  const handleDropdownChange = (e) => {
    const address = find(otherAddresses,{'address':e.value})
    setRewardBonus(0)
    setAddressSelected(address.address)
    setSelecedAddressId(address._id);
    placeOrderController({selectedAddress: address._id})
  }

  const handleDeliveryModal = () => {
    if(checkoutError !== null && checkoutError.status){
      Swal.fire('Error', checkoutError.message, 'error')
      return;
    }
    if(selectedAddressId === '' ||  (customerOrder && customerOrderAddress === null)){
      Swal.fire('Error', 'Please select or add an address to proceed payment', 'error')
          return;
    }

    if(deliveryPopup){
      setShowDeliveryModal(true)
    } else{
      dispatch(allActions.placeOrderActions.placeOrder({...placeOrderData}))
      router.push(getPlaceOrderUrl().to,getPlaceOrderUrl().as)
    }
  }

  const handleCustomerOrderCheck = () => {
    setCustomerOrder(currCustomerOrder => !currCustomerOrder)
    localStorage.setItem('customerOrder', !customerOrder)
    setDeliveryPopup(customerOrder)
  }

  const handleOfferCodeDelete = () => {
    setOfferCode('')
    placeOrderController({offerApplied:undefined})
  }

  const handlShowModal = () =>{
    if(rewardBonus !== 0){
      if (selectedAddressId !== '' && !customerOrder) {
        setRewardBonus(0)
      }
    }
    else
      setShowModal(true)
  }

  useEffect(()=>{
    window.scrollTo(0, 0)
    const isCustomerOrder = JSON.parse(localStorage.getItem('customerOrder'))
    
    const user_type_cookie = cookies.get("user_type");
    if (user_type_cookie !== "user") {
      emptyLogState(dispatch)
      setIsGuestUser(true)
      Router.push({
				pathname: '/login',
				query: { from: Router.router.asPath },
			})
    }

    if(isCustomerOrder !== null )
      setCustomerOrder(isCustomerOrder)
  },[])

  useEffect(() => {
    
    if(currentUser.userType && currentUser.userType === "user") {
      fireApi
      .callApiWithToken(
        "offers/get_available",
        {},
        cookies.get("token"),
			  cookies.get("user_id"),
        null,
        'get'
      )
      .then(res => {
        if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
        if(!res.data.status){
          Swal.fire('Error', res.data.message, 'error')
          return;
        }
        setOffers(res.data.data)
      })

      const addressBook = currentUser.addressBook
      if (!!addressBook) {
          const primAddr = find(addressBook,'is_primary')
          const otherAddr = filter(addressBook, ab => !ab.is_primary)
  
          setOtherAddresses(otherAddr)
          if(primAddr){
            setPrimaryAddress(primAddr)
          }
      }
  
      if (currentUser.is_custom_order_available) {
        setCustomerOrderPrivilege(true)
      }

      let selectedAddress = cookies.get('selectedAddress');
     
      if(!!selectedAddress && !!currentUser && !!currentUser.addressBook){
        setIsPrimarySelected(selectedAddress.isPrimary)
        setSelecedAddressId(selectedAddress.addressId)
        let address = currentUser.addressBook.find(address => address._id == selectedAddress.addressId)
        if(!!address){
          if(!address.is_primary){
            setAddressSelected(address.address)
            placeOrderController({selectedAddress: address._id})
          }
        }else{
          cookies.remove('selectedAddress',{ path: "/"})
        }
      }
    }
    
  }, [currentUser])


  useEffect(() => {
    if(currentUser && currentUser.userType === "user" && isPrimarySelected && !!primaryAddress){
      setSelecedAddressId(primaryAddress._id)
    }
  }, [currentUser,isPrimarySelected,primaryAddress])

  useEffect(() => {
    if (!selectedAddressId && !!primaryAddress) {
        setSelecedAddressId(primaryAddress._id)
        placeOrderController({selectedAddress: primaryAddress._id})
    }
  }, [selectedAddressId,primaryAddress])

  useEffect(() => {
    if (customerOrder) {
      setCustomerOrderAddress(JSON.parse(localStorage.getItem('customerOrderAddress')) || null)
    }
  }, [customerOrder])

  useEffect(()=>{
    setCartData([...cartFromRedux])
  },[cartFromRedux])

  useEffect(() => {
    if (customerOrderAddress !== null) {
      const {
        lat,
        long,
        name,
        address,
        contact,
        is_primary
      } = customerOrderAddress

      setLatLong({ lat, long })
      setModalEditData({
        name: name || '',
        address: address || '',
        is_primary: is_primary || 1,
        contact: contact || '',
      })
    }
  }, [customerOrderAddress]);

  useEffect(()=>{
    if(placeOrderData && placeOrderData.instruction && placeOrderData.instruction !== ''){
      setSpInstruction(placeOrderData.instruction)
    }
    if(placeOrderData && placeOrderData.offerApplied && !!placeOrderData.offerApplied.offerCode){
      setOfferCode(placeOrderData.offerApplied.offerCode)
    }

  },[placeOrderData])

  useEffect(() => {
    if (selectedAddressId !== '' && !customerOrder) {
      fetchCartTotalFromServer()
      getCartDataFromServer()
    }
  }, [selectedAddressId,customerOrder,rewardBonus]);

  useEffect(() => {
      fetchCartTotalFromServer()
      getCartDataFromServer(offerCode)
  }, [offerCode]);


  useEffect(() => {
    if (customerOrder) {
      fetchCartTotalFromServer()
      getCartDataFromServer(offerCode)
    }
  }, [latLong]);

  useEffect(()=>{
    if(cartFromRedux.length > 0 && findIndex(cartFromRedux,item => item.is_prescription_required) !== -1 ){
      setShowPrescriptionAlert(true)
    }
  },[])


  return (
    <>
      { !isGuestUser ?
        <>
          <MetaDecorator seo={seoData} />
          <LayoutProvider layout="Main">
            <div className="container checkout-page">
              {cartData && cartData.length ? (
                <Row>
                  <Col lg={8} md={12} sm={12} className="pl-3">
                    <div className="checkout-page-title-area address-title">
                      <div className="checkout-title">
                        <span className="checkout-title-up">Select</span>
                        <span className="checkout-title-down">{customerOrder && 'Customer'} Address </span>
                      </div>
                      <div className="custom-order">
                        {
                          customerOrderPrivilege ?
                            <label className="theme-check-box-label" >
                              <input
                                className="theme-check-box"
                                type="checkbox"
                                value={customerOrder}
                                checked={customerOrder}
                                onChange={() => handleCustomerOrderCheck()}
                              />
                              <span></span> Customer Order
                            </label> : <></>
                        }
                      </div>
                    </div>
                    {!customerOrder ?
                      <Row className="pb-5">
                        {
                          !!primaryAddress && Object.keys(primaryAddress).length ? (
                            <Col lg={6} md={6}>
                              <div style={{ padding: "0px 15px" }}>
                                <label className="cus-radio">
                                  Primary Address.
                                <input
                                    type="radio"
                                    checked={isPrimarySelected}
                                    value={"primary"}
                                    name="address"
                                    onChange={() => handlePrimaryAddressSelected()}
                                  />
                                  <span
                                    className="checkmark"
                                    style={{ marginTop: 0 }}
                                  ></span>
                                  <p className="primary_adress_area">
                                    {primaryAddress.address}
                                  </p>
                                </label>
                              </div>
                            </Col>
                          ) : <></>
                        }
                        <Col lg={6} md={6}>
                          <div style={{ padding: "0px 15px", borderLeft: "2px solid #e5e5e5", }}>
                            {otherAddresses.length ? (
                              <>
                                <label className="cus-radio">
                                  Other Delivery Addresses.
                                <input
                                    type="radio"
                                    checked={!isPrimarySelected}
                                    value={"other"}
                                    name="address"
                                    onChange={() => handleOtherAddressSelected()}
                                  />
                                  <span
                                    className="checkmark"
                                    style={{ marginTop: 0 }}
                                  ></span>
                                </label>
                                <Dropdown
                                  controlClassName="address-drop-down"
                                  menuClassName="address-menu-class"
                                  options={!isPrimarySelected ? map(otherAddresses, 'address'): []}
                                  onChange={(e) => handleDropdownChange(e)}
                                  value={ addressSelected || otherAddresses[0].address}
                                  placeholder="Select an option"
                                />
                              </>
                            ) : <></>
                            }
                            <button
                              onClick={() => setAddAddress(true)}
                              className="checkout-add-address"
                            >
                              Add New Address
                          </button>
                          </div>
                        </Col>
                      </Row>
                      :
                      <Row className="pb-5">
                        {customerOrderAddress !== null &&
                          <Col lg={12} md={12} sm={12} className="pl-3">
                            <ul className="customer-address">
                              {getCustomerOrderAddressView(customerOrderAddress)}
                            </ul>
                          </Col>
                        }
                        <Col lg={12} md={12} sm={12} className="pl-3">
                          <button onClick={() => setAddAddress(true)} className="checkout-add-address"> 
                            {customerOrder && customerOrderAddress !== null ? `Update Address` : `Add New Address`} 
                          </button>
                        </Col>
                      </Row>
                    }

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

                      {cartData.map((cartItem, index) => (
                        <OrderHistoryList
                          item={cartItem}
                          is_checkout={true}
                          key={`hist_${index}`}
                        />
                      ))}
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
                          <span className="aplyOffer" onClick={()=>handlShowModal()}>
                              { rewardBonus === 0 ? 'Use Rewards' : 'Rewards applied' } { rewardBonus !== 0 ? <i className="fa" style={{fontSize:14}}>&#xf057;</i> : <></> } 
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
                      <PurchaseSummary 
                        latLong={latLong} 
                        isCustomerOrder={customerOrder}   
                        rewardBonus={rewardBonus}
                      />
                      <div className="purchase-summary-btn-area">
                        <Nav.Item as="li" >
                          <Blink to="/" > 
                          <i className="fa"></i> Buy More 
                          </Blink>
                        </Nav.Item>
                        <Nav.Item as="li">
                          <Blink to="/cart-online-medicine-drug-store-bangladesh"> 
                            <i className="fa">&#xf303;</i> Edit Order 
                          </Blink>
                        </Nav.Item>
                        <Nav.Item as="li" >
                          <Button variant="primary" className="proceed-btn" type="button" onClick={() => handleDeliveryModal()}>
                            {!!deliveryPopup ?  'Select Delivery Method' : 'Proceed to Payment'}
                          </Button>
                        </Nav.Item>
                      </div>
                    </div>
                  </Col>
                </Row>
              ) : <NoDataFound />}
            </div>

            <AddAddressModal
              show={addAddress}
              editData={modalEditData}
              handleShow={setAddAddress}
              fromCheckout={true}
              forCustomer={customerOrder}
              customerOrderAddress={customerOrderAddress}
              setCustomerOrderAddress={setCustomerOrderAddress}
            />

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
            />

            <ToastAlert message="Prescription is required for this order" 
                      showAlert={showPrescriptionAlert} 
                      setShowAlert = {setShowPrescriptionAlert}/>

            <AlertModal
              show={showAlertModal}
              buttonText="OK"
              message={alertText}
              handleModalClose={() => setShowAlertModal(false)}
            />

            <DeliveryTypeModal 
              customerOrder={customerOrder}
              deliveryTypes={deliveryTypes}
              showDeliveryModal={showDeliveryModal}
              setShowDeliveryModal={setShowDeliveryModal}
              setScheduled={setScheduled}
              setDeliverySchedule={setDeliverySchedule}
              isCourierDelievery={isCourierDelievery}
              checkPlaceOrderValid={checkPlaceOrderValid}
              sealbox={sealboxObj}
              setSealbox={setSealboxObj}
              isSealbox={isSealbox}
              setIsSealbox={setIsSealbox}
              payment={payment}
              selectedDeliveryType={selectedDeliveryType}
              placeOrderController={placeOrderController}
              setSelectedDeliveryType={setSelectedDeliveryType}
              fetchCartTotalFromServer={fetchCartTotalFromServer}
            />
          </LayoutProvider>
        </> : <></>
      }
    </>
  );
};

export default Checkout;
