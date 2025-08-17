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
import { checkResponseAndAuthState } from '../helpers/functions';
import { getIsShowCasingStatus } from "../helpers/trackOrderFunctions";
const ProgressBar = dynamic(() => import('../components/ProgressBar'));
const OrderItemData = dynamic(() => import('./OrderItemData'));
const DiagnosticOrderItemData = dynamic(() => import('./DiagnosticOrderItemData'));

const CallForPrice = dynamic(() => import('../components/CallForPrice'));

const cookies = new Cookies();
const PayementMethods = {
  'cod' : 'Cash On Delivery',
  'osud_wallet' : 'osudpotro Reward',
  'ssl_commerz' : 'Online Payment',
}

const TrackItem = ({ item,is_checkout = false, history = false,notCompletedYet = false, diagnostic = false }) => {
  const router = useRouter()
  const dispatch = useDispatch();
  const isShowcasing=getIsShowCasingStatus(item.order_data);
  const currentUser = useSelector((state) => state.login.currentUser);
  const [totalDiscount, setTotalDiscount] = useState(0);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [confirmWithUserModal, setConfirmWithUserModal] = useState(false);
  const [itemStatus, setItemStatus] = useState("pending");
  const [actionForUser, setActionForUser] = useState("Cancel");
  const [modalOrderId, setModalOrderId] = useState("");
  const [statusCount,setStatusCount] = useState(0)
  const [itemId,setItemId] = useState(item._id)
  const [orderItem,setOrderItem] = useState(null)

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
    if(diagnostic){
      setItemId(item.booking_id)
    }
  }, []);

  const  fetchDataFromServer = (order_id) =>{
      fireApi.callApiWithToken(
          "order/get_info",
          { order_id },
          cookies.get("token"),
          cookies.get("user_id")
      ).then((res) => {
          if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
          if(!res.data.status){
              Swal.fire('Error', res.data.message, 'error')
              return;
          }
          setOrderItem(res.data.data)
      });
  }

  const handleClose = () => {
    setShowDetailsModal(false);
    setConfirmWithUserModal(false);
  };

  useEffect(() => {
    if(!diagnostic)
      setStatusCount(item.order_status)
    else
      setStatusCount(item.booking_status)
      
  }, [item]);

  const handleReorder = () => {
    let apiName = "";
    if (actionForUser === "Cancel") {
      apiName = "order/cancel";
    } else if (actionForUser === "Order again") {
      apiName = "order/repeat";
    } else {
      return;
    }
    return fireApi
      .callApiWithToken(
        apiName,
        { order_id: item._id },
        currentUser.token || cookies.get("token"),
        currentUser._id || cookies.get("user_id")
      )
      .then((res) => {
        if (!res || !res.data ) return;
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
        setConfirmWithUserModal(false)
        window.location.reload()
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
        <Col lg={6} xs={5} className="history-singel-title-area align-self-center">
          {
            is_checkout ? (
              <>
                <h4 className="mb-1">{item.item_name}</h4>
                {history && <span className="order-denger-Btn"> { itemStatus || "" } </span>}
              </>
            ) : (
              <>
                <h4 className="mb-1">{!!diagnostic ? item.booking_ref : item.order_ref}</h4>
                <p className="history-item-desc mb-1"> <strong>Order Date: </strong> 
                  { moment(new Date(item.placed_on * 1000)).format("DD-MMM -YYYY") } 
                </p>
                {item.appoinment_date !== undefined && 
                  <p className="history-item-desc mb-1"> <strong>Appointment Date: </strong> 
                  { moment(new Date(item.appoinment_date)).format("DD-MMM -YYYY") } 
                </p>
                }
                <span className="order-denger-Btn"> { itemStatus || "" } </span>
              </>
            )
          }
        </Col>
        <Col lg={4} xs={5} className="history-singel-pricing-area align-self-center">
        {!isShowcasing ?
          <p className="pro-pricing-number product-price">
            
          <NumberFormat
              value={item.grand_total}
              displayType={"text"}
              thousandSeparator={true}
              prefix={`৳`}
              decimalScale={2}
              fixedDecimalScale={true}
              type="currency"
              renderText={(value) => value}
          />
          {!history && totalDiscount>0  &&
          
          <span className='regular-price'>
            <NumberFormat
                value={item.grand_total}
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
          <p>
            {!is_checkout ? 
              <>
              {
                  statusCount < 1 &&
                  <button className="history-btn" type="button"  onClick={() => { 
                    setModalOrderId(itemId)
                    fetchDataFromServer(itemId)
                    setShowDetailsModal(true)
                    }}>
                    {actionForUser} 
                  </button>
              }
              
              <button className="history-btn" type="button"  onClick={() => { 
                router.push(`order-status/:id`,`order-status/${itemId}?type=${diagnostic?2:1}`)
                }}>
                Track Details
              </button>
              </>
              : <></>
            }
            
          </p>
          
        </Col>
      </Row>

      
      <Modal show={showDetailsModal} centered onHide={handleClose} keyboard={false} size="lg" className="historyAction">
        <Modal.Header closeButton >
          <div style={{ width: "95%" }}>
            <div className="track-details-modal">
              <span>
                <b>Order Ref:</b>
              </span>
              <span>{diagnostic ? item.booking_ref :item.order_ref }</span>
            </div>
            <div className="track-details-modal">
              <span>
                <b>Order Placed On:</b>
              </span>
              <span>
                {new Date(item.placed_on * 1000).toDateString().slice(4)}
              </span>
            </div>
            <div className="track-details-modal">
              <span>
                <b>Payment Method:</b>
              </span>
              <span>{PayementMethods[item.payment_method]}</span>
            </div>
            <div className="track-details-modal">
              <span>
                <b>Order Status:</b>
              </span>
              <span>{itemStatus}</span>
            </div>
            <div className="track-details-modal">
              <span>
                <b>Payment Status:</b>
              </span>
              <span>{getPaymentStatus(item.payment_status)}</span>
            </div>
            <div style={{ paddingTop: "10px" }}>
              {notCompletedYet && (
                <ProgressBar
                  bgcolor={"#ed1c24"}
                  completed={(item.order_status * 100) / 5}
                />
              )}
            </div>
          </div>
        </Modal.Header>
        <Modal.Body  style={{  borderBottom:"1px solid #dee2e6"}}>
          <div className="itemsWrapper" style={{  borderBottom: "1px solid #dee2e6"}}>
            { diagnostic ? 
              <DiagnosticOrderItemData orderItem={item} />
              :<OrderItemData orderItem={orderItem} />
            }
          </div>
        </Modal.Body>
        <Modal.Footer
          className="guest-modal-footer"
          style={{ justifyContent: "center" }}
        >
          <Button
            className="guest-modal-footer-button"
            variant="secondary"
            onClick={() => {
              setShowDetailsModal(false)
              setConfirmWithUserModal(true)
            }}
          >
            {actionForUser}
          </Button>
        </Modal.Footer> 
      </Modal>
      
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
    </>
  );
};

export default TrackItem;
