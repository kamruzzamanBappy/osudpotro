import moment from 'moment';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Router, { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Col, Modal, Row } from "react-bootstrap";
import NumberFormat from "react-number-format";
import { useDispatch, useSelector } from "react-redux";
import styled from "styled-components";
import Swal from 'sweetalert2';
import Cookies from "universal-cookie";
import allActions from "../../actions";
import fireApi from "../../api";
import { RootImgUrl } from '../../constants/const';
import { imageLoader, shimmer, toBase64 } from "../../helpers/utils";
import NoDataFound from '../NoDataFound';
const LabForm = dynamic(() => import('../LabForm'));
const LabAddressForm = dynamic(() => import('../LabAddressForm'));
const DiagnosticCartItem = dynamic(() => import('../DiagnosticCartItem'));

const LabModalWrapper = styled(Modal)`
    .modal-content{
        background-color: #f3f7fb;
    }
    .crt-btn {
        min-width: 70px;
        font-size: 14px;
        height: 30px;
        border: 1px solid #218685;
        margin: 0;
        color: #238886;
        position: absolute;
        top: 5px;
        right: 40px;
        border-radius: 3px;
        &:hover{
            background-color:#238886;
            color:#fff;
        }
    }
    .modal-header{
        font-size: 18px;
        font-weight: 600;
        .close{
            padding: 0.6rem 0.8rem;
        }
        .fa{
            margin-right:10px;
            cursor:pointer;
            opacity:.8;
            :hover{
                opacity: 1;
            }
        }
    }
    .modal-body{
        .form-group{
            padding-right: 12px;
            .invalid-feedback{
                margin-left:10px;
                margin-top: -13px;
            }
            input {
                background-color: transparent;
            }
            .input-group {
                display: grid;
                grid-template-columns: 80px 80px;
                grid-gap: 10px;

                label {
                    position: relative;
                    height: 35px;
                    place-content: center;
                    display: grid;
                    margin-bottom: 0;
                    border: 1px solid #ccc;
                    border-radius: 3px;
                    cursor:pointer;
                    &.selected{
                        background-color: rgb(59 176 161 / 25%);
                        border-color: rgb(2 97 108 / 50%);
                        color: #015f6b;
                    }
                    input {
                        appearance: none;
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 2px;
                        height: 2px;
                        border: 0 !important;
                        &.form-control{
                            background:none !important;
                            :focus {
                                box-shadow: none !important;
                            }
                        }
                    }
                }
            }
        }
        
        .form-control{
            border: 0;
            border-bottom: 1px solid;
            border-radius: 0;
            margin: 10px 0 20px 10px;
            padding-left: 0;
        }
        .MuiFormControl-root{
            margin: 10px 0 20px 10px;
            width:100%;
        }
        .MuiIconButton-root{
            padding: 5px;
            .MuiSvgIcon-root{
                width: 0.7em;
                height: 0.7em;
            }
        }
        .form-control.is-valid {
            background: none;
            border-color: #ccc;
        }
    }
    .cart-item{
        position:relative;
        .delete-cart{
            position: absolute;
            top: -8px;
            left: -8px;
            font-size: 16px;
            padding: 5px;
            cursor: pointer;
            color: #ef262d;
        }
    }
    .cart-item,.lab-item {
        margin: 10px 0;
        padding: 10px;
        border-radius: 8px;
        background-color: #fff;
        box-shadow: rgb(0 0 0 / 8%) 0px 3px 5px -2px, rgb(0 0 0 / 4%) 0px 3px 6px 0px, rgb(0 0 0 / 7%) 0px 1px 12px 0px;
        .radio-btn{
            .fat{
                :hover{
                    background-color:#2f9b93;
                    border-color:#2f9b93;
                    cursor:pointer;
                    ::after{
                        content: '\\2714';
                        color: #fff;
                        font-size: 16px;
                        position: relative;
                        left: -2px;
                    }
                }
            }
        }
        .radio-btn.added{
            .fat{
                background-color:#2f9b93;
                border-color:#2f9b93;
                ::after{
                    content: '\\2714';
                    color: #fff;
                    font-size: 16px;
                    position: relative;
                    left: -2px;
                }
            }
        }
        .discount-label{
            font-size: 17px;
            display: block;
            text-align: right;
            font-weight: 500;
            color:#3a7b37;
        }

    }
    .lab-details {
        display: flex;
        margin-bottom: 5px;
    }
    .lab-info {
        display: flex;
        flex-direction: column;
        .lab-name {
            font-size: 16px;
            font-weight: 500;
            margin-bottom: 3px;
        }
        .rating {
            font-size: 12px;
            border-radius: 3px;
            background-color: #F0F1F5;
            color: #87888C;
            width: 25px;
            height: 23px;
            display: grid;
            place-content: center;
        }
        
    }
    .test-count {
        font-size: 14px;
        font-weight: 500;
        span {
            font-size: 12px;
        }
    }
    .test-list {
        font-size: 13px;
        list-style: none;
        margin: 8px 3px 15px;
        padding: 0;
    }
    .lab-footer{
        p{
            font-size: 14px;
            color: #C25881;
        }
    }
    .radio-btn{
        padding-left: 30px;
        margin-left: 10px;
        i{
            color: #777777;
            width: 25px;
            height: 25px;
            border: 1px solid #d5d3d3;
            font-size: 22px;
            display: grid;
            place-content: center;
            border-radius: 100%;
            @media (min-width: 576px) {
                width: 30px;
                height: 30px;
            }
            &.activeIcon{
                background: #2f9b93;
                color: #fff;
                border: 1px solid #2f9b93;
                font-size:14px
            }
        }
    }
    .btn-orange{
        background-color: #ec6919;
        &.green-varient {
            background-color: #00444d;
        }
    }
    .modal-footer{
        .row{
            margin: 0 -10px;
            width: calc(100% + 20px);
        }
        .price{
            .fa{
                cursor:pointer;
                color: #ec6919;
                font-size: 18px;
                position: relative;
                top: 2px;
            }
        }
        .amount-label{
            font-size: 16px;
            font-weight: 500;
        }
        .discount-label{
            font-size: 15px;
            display: block;
            font-weight: 500;
            color:#3a7b37;
        }
        .btn.book-btn{
            min-width: 100% !important;
            width: 100% !important;
            max-width: 100% !important;
            font-size: 16px;
            i{
                margin-right:5px;
            },
        }
        .checkout-img{
            filter: grayscale(1) brightness(100);
        }
    }
`
const cookies = new Cookies();
const { diagnosticActions } = allActions

const LabItem = ({labItem, inCartItem, isChecked}) => {
    const [item,setItem] = useState(labItem)
    const dispatch = useDispatch()

    useEffect(()=>{
        setItem(labItem)
    },[labItem])
    
    const handleLabClick = () =>{
        dispatch(diagnosticActions.setCart(item))
        const expiry = new Date();
        expiry.setDate(expiry.getDate() + 365)
        cookies.set("diagnosticCartUpdatedAt", moment().unix(), { path: "/", expires: expiry })
    }

    return (
        <Col md="6">
            <div className="lab-item">
                <Row>
                    <Col lg="8" className='lab-details'>
                        <Image loader={imageLoader} src={`${RootImgUrl}${item?.diagnostic_lab_logo}`}
                                blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(80, 64))}`}
                                placeholder="blur"
                                alt='category name' width={80} height={64} className='lab-logo'/>
                        <div className='lab-info ml-2'>
                            <label className='lab-name'>{item?.diagnostic_lab_name}</label>
                            <span className='rating'>{item?.rating}</span>
                        </div>
                    </Col> 
                    <Col lg="4">
                        <label className='price mb-0 d-block text-right font-weight-bold'>
                            <NumberFormat
                                value={Math.abs(item?.price)}
                                displayType={"text"}
                                thousandSeparator={true}
                                prefix={`৳`}
                                decimalScale={2}
                                fixedDecimalScale={true}
                                type="currency"
                                renderText={(value) => value}    
                            />
                        </label>
                        {!!item?.discount && <span className='discount-label'>Flat {item?.discount}% off</span>}
                    </Col> 
                </Row>
                <p className='test-count mt-3 mb-1'>Test Abaialble <span>(1)</span></p>
                <ul className='test-list'>
                    <li><i dangerouslySetInnerHTML={{ __html: `✔`}} className='mr-2'></i> {item?.diagnostic_item_name}</li>
                </ul>
                <div className="d-flex justify-content-between lab-footer align-items-center">
                    {/* <p className="mb-0"> View Price Breakup </p> */}
                    <div className={`radio-btn text-right ml-auto ${isChecked ? 'added' : ''}`} onClick={handleLabClick}> 
                        <i className={`fat`}></i>
                    </div>
                </div>
            </div>
            
        </Col>
    )
}

const  LabModal = ({showModal, setShowModal, testItem, controlView}) => {
    const dispatch = useDispatch()
    const [labItems, setLabItems] = useState([])
    const [view,setView] = useState(controlView || '')
    const [cartTotal, setCartTotal] = useState(0)
    const [patient,setPatient] = useState(null)
    const cartItems = useSelector(state => state.diagnostic.cart)
    const [addressData,setAddressData] = useState(null)
    const patientAddreses = useSelector( state => state.diagnostic.addresses ) 

    const router = useRouter()
    
    const get_lab_items = async (id) => {
        try{
            const response = await fireApi.callApiWithToken(`diagnostic/item/get_item_labs`,{item_id:id},cookies.get("token"),cookies.get("user_id"),dispatch,'get')
            if(response.data.status){
                setLabItems(response.data.data)
            }
        }catch(error) {
            console.log(error)
        }
    }

    useEffect(() => {
        if(!!testItem){
            get_lab_items(testItem.diagnostic_item_id)
        }
    },[testItem])

    useEffect(()=>{
        const total = cartItems.reduce(function (prev, curr) {
            return prev + curr.price;
          }, 0)
        setCartTotal(total)
    },[cartItems])

    const handleChechkout = () => {
        const user_type_cookie = cookies.get("user_type");
        if (user_type_cookie !== "user") {
            Swal.fire({
                title: '<strong>Login</strong>',
                icon: 'warning',
                html:'Login or Sign Up to buy book a test or access you account',
                confirmButtonText: 'LOGIN/SIGN UP',
            }).then((result) => {
                /* Read more about isConfirmed, isDenied below */
                if (result.isConfirmed) {
                    Router.push({
                        pathname: '/login',
                        query: { from: Router.router.asPath },
                    })
                } 
            })
        }else{
            const hasPatientData = !!patientAddreses && patientAddreses.length > 0
            if(view === 'checkout' ){
                dispatch(diagnosticActions.setPatient(addressData))
                Router.pushRoute('/checkout-diagnostic')
            }else{
                if(hasPatientData){
                    dispatch(diagnosticActions.setPatient(patientAddreses[0])) 
                    Router.pushRoute('/checkout-diagnostic')
                }else{
                    setView('checkout')
                }
            }
        }
    }

    return ( 
        <LabModalWrapper
            show={showModal}
            onHide={() => setShowModal(false)}
            backdrop="static"
            keyboard={false}
            centered={true}
            className="lab-modal-area"
            size="lg"
        >
            <Modal.Header closeButton> 
                { view === 'cart' && <><i className="fa mt-1 " onClick={() => setView('')}>&#xf060;</i> Diagnostic Cart</>}
                { view === 'checkout' && <>
                    { !controlView && <i className="fa mt-1 " onClick={() => setView('')}>&#xf060;</i>} Patient Info</>
                }
                { view === 'address' && <><i className="fa mt-1 " onClick={() => setView('checkout')}>&#xf060;</i> Patient Address</>}
                { view === '' && <><span>Select Lab for "{!!testItem && testItem.diagnostic_item_name}" </span><button className='btn btn-sm crt-btn' onClick={() => setView('cart')}>Cart</button></>}
            </Modal.Header> 

            <Modal.Body className="lab-modal-body">
                <Row className={(view === '' && !labItems.length) || (view === 'cart' && !cartItems.length) ? `d-flex justify-content-center`:''}>
                    {   view === 'cart' && (!!cartItems.length ? 
                        cartItems?.map( cartItem => <DiagnosticCartItem  key={cartItem.diagnostic_item_id} cartItem={cartItem}/>) : 
                        <NoDataFound w={200} h={200} fs={1.4} msg='Cart Items'/>)}
                    {view === '' && labItems.length === 0 && <NoDataFound w={200} h={200} fs={1.4} msg='Lab'/>}
                    {view === '' && labItems?.map( labItem => {
                        const inCartItem = cartItems.find(item => item.diagnostic_item_id === labItem.diagnostic_item_id )
                        const isChecked = !!inCartItem ? inCartItem.diagnostic_lab_item_id === labItem.diagnostic_lab_item_id : false
                        
                        return <LabItem  key={labItem.diagnostic_lab_id} labItem={labItem} inCartItem={inCartItem} isChecked={isChecked}/>
                    })}
                    {view === 'checkout' && <Col><LabForm setView={setView} setPatient={setPatient} addressData={addressData}/></Col>}
                    {view === 'address' && <Col><LabAddressForm setView={setView} setAddressData={setAddressData} patient={patient}/></Col>}
                </Row>
            </Modal.Body>
            {view !== 'address' &&
                <Modal.Footer>
                    <Row>
                        <Col sm="6">
                            <span className='amount-label'>Total Amount</span>
                            <label className='price my-1 d-block
                            font-weight-bold'>
                                <NumberFormat
                                    value={Math.abs(cartTotal)}
                                    displayType={"text"}
                                    thousandSeparator={true}
                                    prefix={`৳`}
                                    decimalScale={2}
                                    fixedDecimalScale={true}
                                    type="currency"
                                    renderText={(value) => value}    
                                />
                                <div className="fa ml-2" onClick={() => setView('cart')}>&#xf106;</div>
                            </label>
                            {/* <span className='discount-label'>You Save 148</span> */}
                        </Col>
                        <Col sm="6">
                            <Row className='pt-3 pt-md-0'>
                                <Col className='pr-1 pl-0'>
                                    <button type="button" className="btn book-btn btn-green text-white" disabled={!cartTotal} 
                                        onClick={() => setShowModal(false)} >
                                        <i className="fa"></i>
                                        Add More
                                    </button>
                                </Col>
                                <Col className='pl-1 pr-0'>
                                    <button type="button" className="btn book-btn btn-orange text-white ml-auto" disabled={!cartTotal} 
                                        onClick={() => handleChechkout()} > 
                                        <img src="/assets/images/checkout.svg" className="checkout-img" />
                                        Next
                                    </button>
                                </Col>
                            </Row>
                        </Col>
                    </Row>
                </Modal.Footer>
            }
        </LabModalWrapper>
    );
}
 
export default LabModal;