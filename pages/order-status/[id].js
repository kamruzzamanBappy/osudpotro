import { makeStyles } from '@material-ui/core';
import { findLastIndex, map } from 'lodash';
import moment from 'moment';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Router from 'next/router';
import { useEffect, useState } from 'react';
import { Col, Container, Modal, Row } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import Swal from 'sweetalert2';
import Cookies from 'universal-cookie';
import allActions from '../../actions';
import fireApi from "../../api";
import productpackImage from '../../assets/images/medicine_pharmacy_pack.webp';
import When from '../../components/When';
import { RootImgUrl } from '../../constants/const';
import { LayoutProvider } from "../../context/layoutContext";
import { checkResponseAndAuthState } from '../../helpers/functions';
import { imageLoader } from "../../helpers/utils";
const ProfileNav = dynamic(() => import('../../components/ProfileNav'))
const cookies = new Cookies()
const OrderItemData = dynamic(() => import('../../components/OrderItemData'));
const DiagnosticOrderItemData = dynamic(() => import('../../components/DiagnosticOrderItemData'));

const PayementMethods = {
    'cod' : 'Cash On Delivery',
    'osud_wallet' : 'osudpotro Reward',
    'ssl_commerz' : 'Online Payment',
    'bkash_online' : 'bKash',
    'nagad_online' : 'Nagad',
  }

const useStyle = makeStyles(theme => ({
    timelineWrap:{
        '& .timeline-head':{
            textAlign:'center',
            '& p':{
                fontSize:18,
                lineHeight:'21px',
                fontWeight:'600'
            }
        },
        '& .badge':{
            border:'0 !important',
            borderRadius: '0 !important',
            backgroundSize: 'cover',
            backgroundColor:'transparent !important',
            backgroundRepeat:'no-repeat'
        }
    },
    item:{
        '&.active':{
            '& .badge':{
               
            },
            '& .border-right':{
                borderColor: '#02b6b7!important'
            }
            
        } 
    }
}))

const StatusTimeline = ({status}) => {
    const classes = useStyle()
    return map(status, (item,key)=> (
        <Row key={key} className={`${classes.item} ${item.is_done ? 'active' :''}`}>
            <div className="col-auto text-center flex-column d-none d-sm-flex">
                <Row className="h-50">
                    <Col className={key > 0 ? 'border-right': ''}>&nbsp;</Col>
                    <Col>&nbsp;</Col>
                </Row>
                <h5 className="m-2">
                    <span className="badge badge-pill bg-light border" 
                            style={{backgroundImage:`url(${RootImgUrl}${item.img})`}}
                    >&nbsp;</span>
                </h5>
                <Row className="h-50">
                    <Col className={key !== findLastIndex(status) ? 'border-right' : ''}>&nbsp;</Col>
                    <Col>&nbsp;</Col>
                </Row>
            </div>
            <Col className="py-2">
                <div className="card border-0">
                    <div className="card-body">
                        <h4 className="card-title text-muted">{item.value}</h4>
                        {item?.date_created && <p className="card-text"><i className="far">&#xf017;</i> {moment(item.date_created).format('LLLL')}</p>}
                    </div>
                </div>
            </Col>
        </Row>
    ))
}

const order_status = ({router}) => {
    const currentUser = useSelector((state) => state.login.currentUser)
    const [isGuestUser, setIsGuestUser] = useState(false)
    const [orderRef,setOrderRef] = useState('')
    const [timelineData,setTimelineData] = useState([])
    const [item,setItem] = useState(null)
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [itemStatus, setItemStatus] = useState("pending");
    const notCompletedYet = false;
    const [isDiagnostic,setDiagnostic] = useState(false)
    const [orderType,setOrderType] = useState(1)
    const classes = useStyle();
    const dispatch = useDispatch();

    const  fetchDataFromServer = () =>{
        fireApi.callApiWithToken(
            "order/get_info",
            { order_id: router.query.id },
            cookies.get("token"),
            cookies.get("user_id")
        ).then((res) => {
            if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
            if(!res.data.status){
                Swal.fire('Error', res.data.message, 'error')
                return;
            }
            setItem(res.data.data)
            setOrderRef(res.data.data.order_ref)
            setTimelineData(res.data.data.timeline_data)
        });
    }
    
    const  fetchBookDataFromServer = () =>{
        fireApi.callApiWithToken(
            "diagnostic/booking/booking_info",
            { booking_id: router.query.id },
            currentUser.token,
            currentUser._id,
            dispatch,
            'get'
        ).then((res) => {
            if (!res || !res.data || !res.data.status) return;

            if (res && res.token_refreshed) {
                var expiry = new Date()
                expiry.setDate(expiry.getDate() + 365)
                cookies.set("token", res.token, { path: "/", expires: expiry })
                dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, token: res.token }))
            }
            const bookItem = res.data.data;
            setItem(bookItem)
            setOrderRef(bookItem.booking_ref)
            setTimelineData(bookItem.timeline_data)
        });
    }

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
        }
    }

    const setOrderStatus = (status) => {
        switch (status) {
            case 0: {
              setItemStatus("Pending");
              break;
            }
            case 1: {
              setItemStatus("Accepted");
              break;
            }
            case 2: {
              setItemStatus("Packaging");
              break;
            }
            case 3: {
              setItemStatus("Dispatch");
              break;
            }
            case 4: {
              setItemStatus("On The Way");
              break;
            }
            case 5: {
              setItemStatus("Arrived");
              break;
            }
            case 6: {
              setItemStatus("Delivered");
              break;
            }
            case 7: {
              setItemStatus("Cancelled");
              break;
            }
            case 8: {
                setItemStatus("Processing");
                break;
              }
          }
    }


    useEffect(() => {
        window.scrollTo(0, 0)
        const user_type_cookie = cookies.get("user_type");
        if (user_type_cookie !== "user") {
            setIsGuestUser(true)
            Router.push({
                pathname: '/login',
                query: { from: Router.router.asPath },
            })
        }

        if(currentUser?.userType==="user") {
            if(router.query?.type !== '2'){
                fetchDataFromServer()
            }else{
                setDiagnostic(true)
                fetchBookDataFromServer()
            }
        }
    }, [currentUser])

    useEffect(()=>{
        if(item !== null){
            setOrderStatus(item.order_status)
        }
    },[item])

    useEffect(()=>{
        setOrderType(parseInt(router.query.type))
    },[])
    
    
    return !isGuestUser ?
            <LayoutProvider layout="Main">
                <Container className="profile-pages-content-area-container">
                    <Row>
                        <Col
                            lg={3}
                            md={12}
                            className="profile-pages-content-area-item-nav"
                        >
                            <ProfileNav />
                        </Col>
                        <Col
                            lg={9}
                            md={12}
                            className="profile-pages-content-area-item-content"
                        >
                            <div className="title-heading mb-0">
                                <span className="title-heading-small-styles">Order</span>
                                Status
                            </div>
                            <div className={classes.timelineWrap}>
                                <div className="timeline-head">
                                <Image loader={imageLoader} src={productpackImage} alt="OrderStatus" width={200} height={209}/>
                                    <p> {orderRef !== '' ? `ORDER ID : ${orderRef} ` :''}</p>
                                </div>
                                {timelineData.length>0 ? <StatusTimeline status={timelineData} /> : <></>}
                            </div>
                            <Row>
                                <Col className="d-flex justify-content-center">
                                    <button className="btn btn-theme text-white" type="button"  onClick={() => { setShowDetailsModal(true)}}>
                                        Order Details
                                    </button>
                                </Col>
                                
                            </Row>
                        </Col>
                    </Row>
                    
                </Container>

                <Modal show={showDetailsModal} centered onHide={() => setShowDetailsModal(false)} keyboard={false} size="lg" className="historyAction" data-diagnostic={isDiagnostic}>
                    <Modal.Header closeButton >
                        {item !== null ? (<div style={{ width: "95%" }}>
                            <div className="track-details-modal">
                                <span>
                                    <b>Order Ref:</b>
                                </span>
                                <span>{isDiagnostic? item.booking_ref : item.order_ref}</span>
                            </div>
                            <div className="track-details-modal">
                                <span>
                                    <b>Order Placed On:</b>
                                </span>
                                <span>
                                    {new Date(item.placed_on * 1000).toDateString().slice(4)}
                                </span>
                            </div>
                            
                            <When condition={orderType === 2}>
                                <div className="track-details-modal">
                                    <span>
                                        <b>Appointment Date:</b>
                                    </span>
                                    <span>
                                        {new Date(item.appoinment_date).toDateString().slice(4)}
                                    </span>
                                </div>
                            </When>
                            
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
                        </div>) : <></>}
                    </Modal.Header>
                    <Modal.Body  style={{  borderBottom:"1px solid #dee2e6"}}>
                        {item !== null ? (<div className="itemsWrapper" style={{  borderBottom: "1px solid #dee2e6"}}>
                        { isDiagnostic ? 
                            <DiagnosticOrderItemData orderItem={item} />
                            :<OrderItemData orderItem={item} />
                        }
                        </div>) : <></>}
                    </Modal.Body>
                </Modal>

            </LayoutProvider> : <></>
               
}
export default order_status;