import moment from "moment";
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { useEffect, useState } from "react";
import { Button, Col, Modal, Row } from "react-bootstrap";
import NumberFormat from "react-number-format";
import { useDispatch, useSelector } from "react-redux";
import Swal from 'sweetalert2';
import Cookies from "universal-cookie";
import allActions from "../actions";
import fireApi from "../api";
import { RootThumbImgUrl } from "../constants/const";
const ProgressBar = dynamic(() => import('../components/ProgressBar'));
const OrderItemData = dynamic(() => import('../components/OrderItemData'));
const CallForPrice = dynamic(() => import('../components/CallForPrice'));
const StarRating  = dynamic(() => import('../components/StarRating'))
const FeedbackModal  = dynamic(()=> import('./modals/FeedBackModal'))
const cookies = new Cookies();

const PayementMethods = {
  'cod': 'Cash On Delivery',
  'osud_wallet': 'osudpotro Reward',
  'ssl_commerz': 'Online Payment',
  'bkash_online' : 'bKash',
  'nagad_online' : 'Nagad',
}

const OrderHistoryList = ({
  item,
  is_checkout = false,
  history = false,
  notCompletedYet = false,
  setRefetch,
  diagnostic = false
}) => {
  const dispatch = useDispatch()
  const currentUser = useSelector((state) => state.login.currentUser)
  const [totalQuantity, setTotalQuantity] = useState(0)
  const [priceOfProduct, setPriceOfProduct] = useState(0)
  const [regularPriceOfProduct, setRegularPriceOfProduct] = useState(0)
  const [unitPrice, setUnitPrice] = useState(0)
  const [totalDiscount, setTotalDiscount] = useState(0)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [detailsClicked, setDetailsClicked] = useState(false)
  const [confirmWithUserModal, setConfirmWithUserModal] = useState(false)
  const [itemStatus, setItemStatus] = useState("pending")
  const [actionForUser, setActionForUser] = useState("Cancel")
  const [modalOrderId, setModalOrderId] = useState("")
  const [showFeedbackModal,setShowFeedbackModal] = useState(false)
  const [orderItem, setOrderItem] = useState(null)
  const router = useRouter()

  const [feedback,setFeedback] = useState({
    deliveryRating:0,
    productRating:0,
    customerCareRating:0,
    suggestions:''
  })


  useEffect(() => {
    switch (item.order_status) {
      case 0: {
        setItemStatus("Pending");
        setActionForUser("Cancel");
        break;
      }
      case 1: {
        setItemStatus("Accepted");
        setActionForUser("Cancel");
        break;
      }
      case 2: {
        setItemStatus("Packaging");
        setActionForUser("Cancel");
        break;
      }
      case 3: {
        setItemStatus("Dispatch");
        setActionForUser("Cancel");
        break;
      }
      case 4: {
        setItemStatus("On The Way");
        setActionForUser("Track Your Order");
        break;
      }
      case 5: {
        setItemStatus("Arrived");
        setActionForUser("Track Your Order");
        break;
      }
      case 6: {
        setItemStatus("Delivered");
        setActionForUser("Order again");
        break;
      }
      case 7: {
        setItemStatus("Cancelled");
        setActionForUser("Order again");
        break;
      }
    }
    return () => {
      setItemStatus({})
      setActionForUser({})
    }
  }, [item])

  const handleClose = () => {
    setShowDetailsModal(false)
    setConfirmWithUserModal(false)
    setShowFeedbackModal(false)
  };

  useEffect(() => {
    if (!history) {
      let totalQuantityTmp = 0;
      let priceOfProductTmp = 0;
      let regularPriceOfProductTmp = 0;
      let totalDiscountTmp = 0;
      item &&
        item.item_data &&
        item.item_data.map((singleData) => {
          setUnitPrice(singleData.price);
          totalQuantityTmp = totalQuantityTmp + singleData.qty;
          priceOfProductTmp += singleData.qty * singleData.price;
          totalDiscountTmp += singleData.qty * singleData.discount;
          regularPriceOfProductTmp += singleData.qty * singleData.regular_price;
        });
      setTotalQuantity(totalQuantityTmp);
      setPriceOfProduct(priceOfProductTmp);
      setRegularPriceOfProduct(regularPriceOfProductTmp);
      setTotalDiscount(totalDiscountTmp);
    } else {
      setPriceOfProduct(item.grand_total);
      setRegularPriceOfProduct(item.grand_total);
    }
    
    return () => {
      setTotalQuantity({})
      setPriceOfProduct({})
      setRegularPriceOfProduct({})
      setTotalDiscount({})
      setUnitPrice({})
    }
  }, [item])

  const getCartDataFromServer = async () => {
    return await fireApi
      .callApiWithToken(
        "cart/get", {},
        currentUser.token,
        currentUser._id,
        dispatch
      ).then(async (res) => {
        if (!res || !res.data || !res.data.status) return;
        if (res && res.token_refreshed) {
          var expiry = new Date()
          expiry.setDate(expiry.getDate() + 365)
          cookies.set("token", res.token, { path: "/", expires: expiry })
          dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, token: res.token }))
        }
        await dispatch(allActions.cartActions.cart(res.data.data));
      });
  };

  const handleReorder = () => {
    let apiName = "";
    if (actionForUser === "Cancel") {
      apiName = "order/cancel";
    } else if (actionForUser === "Order again") {
      apiName = "order/repeat";
    } else {
      return
    }
    return fireApi
      .callApiWithToken(
        apiName,
        { order_id: item._id },
        currentUser.token,
        currentUser._id
      )
      .then((res) => {
        if (!res || !res.data ) return
        if(!res.data.status){
          Swal.fire('Error', res.data.message, 'error')
          return;
        }
        if (res && res.token_refreshed) {
          var expiry = new Date()
          expiry.setDate(expiry.getDate() + 365)
          cookies.set("token", res.token, { path: "/", expires: expiry })
          dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, token: res.token }))
        }
        getCartDataFromServer()
        setConfirmWithUserModal(false)
        router.push('checkout', '/checkout-online-medicine-drug-store-bangladesh')
      });
  };

  const getPaymentStatus = (status) => {
    switch (status) {
      case 0:
        return 'Pending'
      case 1:
        return 'Success'
      case 2:
        return 'Partial'
      default:
        return ''
        break;
    }
  }

  return (
    <>
      <Row className="profile-history-singel-order-area px-0 mx-0 mx-lg-3">
        <Col
          lg={2} xs={2}
          className="history-singel-medical-img-area align-self-center"
          style={{
            backgroundImage: is_checkout ? `url("${RootThumbImgUrl}${item.item_image}")` : `url("${RootThumbImgUrl}appImage/deli.png")`,
          }}
        ></Col>
        <Col lg={7} xs={7} className="history-singel-title-area align-self-center">
          {
            is_checkout ? (
              <>
                <h4 className="mb-1">{item.item_name} <span className="sku" title={item.sku_type || ''}>{item.sku_type || ''}</span></h4>
                <ul className="purchased-prod-list-in-cart">
                  {item?.item_data.map((dataItem, index) => {
                      return  dataItem.qty ? (
                            <li key={`diq_${Math.floor(Math.random() * 9999)}_${index}`}>
                              {dataItem.capacity || ""} x {dataItem.qty} {!item.is_showcasing && 
                              <> (
                                <NumberFormat
                                  value={dataItem.price || 0}
                                  displayType={"text"}
                                  thousandSeparator={true}
                                  prefix={`৳`}
                                  decimalScale={2}
                                  fixedDecimalScale={true}
                                  type="currency"
                                  renderText={(value) => value}
                                /> x {dataItem.qty} 
                                ) 
                              </>}
                            </li>
                          ) : <></>
                    })}
                </ul>
                {history && <span className="order-denger-Btn"> {itemStatus || ""} </span>}
              </>
            ) : (
              <>
                <h4 className="mb-1">{item.order_ref}</h4>
                <p className="history-item-desc mb-1"> <strong>Order Date: </strong>
                  {moment(new Date(item.placed_on * 1000)).format("DD-MMM-YYYY")}
                </p>
                {history && <span className="order-denger-Btn mb-2 d-inline-block"> {itemStatus || ""} </span>}
                {itemStatus !== 'Cancelled' && <StarRating title="Give feedback for this order" 
                            count={item.average_rating % 1 > 0.5 
                                    ? Math.ceil(item.average_rating) 
                                    : Math.floor(item.average_rating)
                                  } 
                            feedbackModal={setShowFeedbackModal}  
                            order={item} 
                            setOrderItem={setOrderItem} /> }
              </>
            )
          }

        </Col>
        <Col lg={3} xs={3} className="history-singel-pricing-area align-self-center">
          {!item.is_showcasing ?
            <p className="pro-pricing-number product-price">
              <NumberFormat
                value={priceOfProduct}
                displayType={"text"}
                thousandSeparator={true}
                prefix={`৳`}
                decimalScale={2}
                fixedDecimalScale={true}
                type="currency"
                renderText={(value) => value}
              />
              {!history && totalDiscount > 0 &&
                <span className='regular-price'>
                  <NumberFormat
                    value={regularPriceOfProduct}
                    displayType={"text"}
                    thousandSeparator={true}
                    prefix={`৳`}
                    decimalScale={2}
                    fixedDecimalScale={true}
                    type="currency"
                    renderText={(value) => value}
                  />
                </span>
              }
            </p> : <CallForPrice />}

            {!is_checkout ? 
              <p>
                {
                  itemStatus !== 'Cancelled' &&
                  <button className="history-btn" type="button" onClick={() => {
                    setModalOrderId(item._id)
                    setConfirmWithUserModal(true)
                  }}>
                    {actionForUser}
                  </button>
                }
                  <button className="history-btn" type="button" onClick={() => {
                    router.push(`order-status/:id`,`order-status/${item._id}?type=${diagnostic?2:1}`)
                   }}>
                    Details
                  </button>
              </p>
            : <></>
            }
        </Col>
      </Row>

      <Modal show={confirmWithUserModal} centered onHide={handleClose} keyboard={false}>
        <Modal.Header closeButton></Modal.Header>
        <Modal.Body className="guest-modal-message">
          Do you Really Want to {actionForUser} the Current Order?
        </Modal.Body>
        <Modal.Footer
          className="guest-modal-footer"
          style={{ justifyContent: "center" }}
        >
          <Button
            className="guest-modal-footer-button mr-2"
            variant="secondary"
            onClick={() => handleReorder()}
          >
            Yes
          </Button>
          <Button
            className="guest-modal-footer-button" variant="secondary"
            onClick={() => setConfirmWithUserModal(false)}
          >
            No
          </Button>
        </Modal.Footer>
      </Modal>

      <FeedbackModal 
        showFeedbackModal = {showFeedbackModal}
        handleClose = {handleClose}
        orderItem = {orderItem}
        setRefetch = {setRefetch}
      />
      
    </>
  );
};

export default OrderHistoryList
