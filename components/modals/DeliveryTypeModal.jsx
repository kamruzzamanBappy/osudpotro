import DateFnsUtils from '@date-io/date-fns';
import { makeStyles } from '@material-ui/core';
import {
    KeyboardDatePicker, KeyboardTimePicker, MuiPickersUtilsProvider
} from '@material-ui/pickers';
import { map } from "lodash";
import moment from 'moment';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Button, Modal, Table } from 'react-bootstrap';
import NumberFormat from "react-number-format";
import { RootImgUrl, assetRootUrl } from '../../constants/const';
import { imageLoader } from "../../helpers/utils";
import Blink from "./../../components/Blink";
import Itooltip from './../../components/Itooltip';

// import { createTheme , ThemeProvider } from '@material-ui/core/styles';

const useStyle = makeStyles(theme => ({
    modalFooter:{
            
    },
    feeHeader:{
        width:110,
        [theme.breakpoints.down('sm')]: {
            width:100,
        },
    },
    btnWrap:{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        '& .price':{
            fontSize: 18,
            marginTop: 10,
            fontWeight: 600,
            '&::first-letter':{
                fontSize: 12,
                marginRight:2,
            }
        },
        '& .form-btn':{
            fontSize:'16px !important',
            '&.full':{
                marginLeft:5
            },
            [theme.breakpoints.down('sm')]: {
                fontSize:'14px !important',
            },
        }
    }
}))

const DeliveryTypeModal = ({customerOrder,deliveryTypes, showDeliveryModal, setShowDeliveryModal,
    checkPlaceOrderValid,setDeliverySchedule, setScheduled,isCourierDelievery,sealbox,setSealbox,
    isSealbox,setIsSealbox,payment,selectedDeliveryType,setSelectedDeliveryType,fetchCartTotalFromServer,placeOrderController}) => {
    const classes = useStyle()

    const [isScheduled,setIsScheduled] = useState(false)
    const [selectedDate, setSelectedDate] = useState(moment().format('YYYY-MM-DDTHH:mm:ss'));
    const [delId,setDelId] = useState(8)

    const handleDateChange = (date) => {
        let datTime = moment(date).format('YYYY-MM-DDTHH:mm:ss')
        if(moment(date).utc() <= moment().add(3, 'hours').utc()){
            datTime = moment().add(3, 'hours').format('YYYY-MM-DDTHH:mm:ss')
        }
        setSelectedDate(datTime);
        setDeliverySchedule(datTime)
        
    };

    const onRadioChange = (e) => {
        const methodId = parseInt(e.target.value)
        setDelId(methodId)
        if(!customerOrder){
            fetchCartTotalFromServer(methodId,false)
        }
        
    };

    const handleOnchange = (val) =>{
        setDelId(val)
        if(!customerOrder){
            fetchCartTotalFromServer(val,false)
        }
    }

    useEffect(()=>{
        if(deliveryTypes.length>0){
            setDelId(deliveryTypes[0].delievery_method_id)
        }
    },[deliveryTypes])

    useEffect(()=>{
        setSelectedDeliveryType(delId)
        placeOrderController({delievery_method_id:delId})
    },[delId])

    useEffect(()=>{
        if(sealbox!== null && sealbox!== undefined){
            setIsSealbox(sealbox.is_sealbox)
            if(!customerOrder){
                fetchCartTotalFromServer(delId,false)
            }
        }
    },[sealbox])


    const renderDeliveryTypes = (deliveryTypes) => {
        return map(deliveryTypes,(deliveryType,key) => {
            const {title, delievery_fee, delievery_method_id,message } = deliveryType
            return <tr key={`dtp-${key}`} >
                        <td>
                        <label className={`cus-radio cs-${selectedDeliveryType}-${delievery_method_id} ${selectedDeliveryType === delievery_method_id ? 'checked' : '' }`}>
                            <input
                                type="radio"
                                checked={selectedDeliveryType === delievery_method_id}
                                value={delievery_method_id}
                                onChange={onRadioChange}
                            />
                            <span className="checkmark"></span>
                        </label>
                        </td>
                        <td onClick={()=>handleOnchange(delievery_method_id)}>
                            {title}
                            <span className="info-msg">{message}</span>
                        </td>
                        <td onClick={()=>setSelectedDeliveryType(delievery_method_id)} className="tbl-price">
                            <NumberFormat
                                value={delievery_fee}
                                displayType={"text"}
                                thousandSeparator={true}
                                prefix={`৳`}
                                decimalScale={2}
                                fixedDecimalScale={true}
                                type="currency"
                                renderText={(value) => value}
                            />
                        </td>
                    </tr>
        })
    }
    
    const renderCourierInfo = () => {
        return (    <tr>
                        <td className="courier-text" colSpan="3">
                            Courier Partner
                            <Image loader={imageLoader} src={`${assetRootUrl}curior_service.webp`} alt={'courier services'} width={376} height={62} lazy="true"/>
                        </td>
                    </tr>
        )
    }

    const onSealBoxChange = () => {
        setIsSealbox(isSealbox => !isSealbox? 1 : 0)
        setSealbox({...sealbox,is_sealbox: !isSealbox})
    }

    useEffect(()=>{
        setScheduled(isScheduled)
    },[isScheduled])

    

    return (
        <Modal
        show={showDeliveryModal}
        onHide={() => setShowDeliveryModal(false)}
        backdrop="static"
        keyboard={false}
        centered={true}
        className="arrange-me-modal-area"
        >
        <Modal.Header className="delivery-modal-header" closeButton></Modal.Header>
            <Modal.Body className="delivery-modal justify-content-center" >
                <Table>
                    <thead>
                        <tr>
                            <th></th>
                            <th>Delivery Methods</th>
                            <th className={classes.feeHeader}>Delivery Fee</th>
                        </tr>
                    </thead>
                    <tbody>
                    { deliveryTypes.length> 0 ? renderDeliveryTypes(deliveryTypes) : <></>}
                    {
                        isCourierDelievery ? renderCourierInfo(): <></>
                    }
                    </tbody>
                </Table>
                

                { 
                    !isCourierDelievery 
                    ? (<label className={`checkbox-wrap checkout-page-terms check-input ${selectedDeliveryType === 1 ? 'show' : ''}`}>
                        <span className="terms-checkbox">
                            <input
                            className="arrange-for-me-box"
                            type="checkbox"
                            value={isScheduled}
                            checked={isScheduled}
                            onChange={(e) => setIsScheduled(isScheduled => !isScheduled)}
                            />
                            <span className="arrange-for-me-checkmark "></span>
                        </span>
                        <span>
                            Do you want to schedule the delivery? 
                        </span>
                    </label>)
                    : sealbox !== null ? (
                    <label className={`sealbox-label checkbox-wrap checkout-page-terms check-input show`}>
                        <div className="label-wrap">
                            <div className="terms-checkbox">
                                <input
                                className="arrange-for-me-box"
                                type="checkbox"
                                value={isSealbox }
                                checked={isSealbox}
                                onChange={() => onSealBoxChange()}
                                />
                                <span className="arrange-for-me-checkmark "></span>
                            </div>
                            <div className="lbl-text">
                                <span className="txt">Sealbox </span> <Itooltip message={sealbox.message}/>
                                <p>This box will keep the Medicine secure &amp; Safe</p>
                            </div>
                        </div>
                        <div className="sealbox-price">
                            <NumberFormat
                                value={sealbox.original_sealbox_price}
                                displayType={"text"}
                                thousandSeparator={true}
                                prefix={`৳`}
                                decimalScale={2}
                                fixedDecimalScale={true}
                                type="currency"
                                renderText={(value) => value}
                            />
                        </div>
                    </label>): <></>
                }
               
                <div className={`scheduler-wrap ${isScheduled && selectedDeliveryType === 1 ? 'show' : ''}`}>
                    <MuiPickersUtilsProvider utils={DateFnsUtils}>
                        <div className="row">
                            <div className="col">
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
                            </div>
                            <div className="col">
                                <KeyboardTimePicker
                                    margin="normal"
                                    id="time-picker"
                                    label="Select Time"
                                    value={selectedDate}
                                    onChange={handleDateChange}
                                    KeyboardButtonProps={{
                                        'aria-label': 'change time',
                                    }}
                                />
                            </div>
                        </div>
                    </MuiPickersUtilsProvider>
                </div>
                <div className='modal-body-note'> 
                    <p className='urgent-text'>For urgent delivery please contact with us.</p>
                    <p className='urgent-icons'>
                        <Blink to={`tel:09610001122`}><Image src={`${RootImgUrl}assets/Call.webp`} alt="call" className="" width={30} height={30} lazy="true"/></Blink>
                        <Blink to={`https://www.facebook.com/osudpotro/`}><Image src={`${RootImgUrl}assets/pngegg.webp`} alt="oplfacebook" className="" width={30} height={30} lazy="true"/></Blink>
                        <Blink to={`https://api.whatsapp.com/send?phone=+8801313980033`}><Image src={`${RootImgUrl}assets/whatsapp-icon.webp`} alt="whatsapp" className="" width={30} height={30} lazy="true"/></Blink>
                    </p>
                </div>

            </Modal.Body>

        <Modal.Footer className={`${classes.modalFooter} delivery-modal-footer ${isCourierDelievery ? 'multi':''} pb-3`}>
            
            {
                isCourierDelievery && payment !== null && payment.upfront_amount !== 0 && (<span className={classes.btnWrap}><Button
                    className="guest-modal-footer-button form-btn mt-0 px-3"
                    variant="secondary"
                    type="button"
                    onClick={() => checkPlaceOrderValid(selectedDeliveryType,true)}
                    >
                    Partial Payment
                    </Button>
                    
                        <span className="price">{payment !== null ? 
                            <NumberFormat
                                value={payment.upfront_amount}
                                displayType={"text"}
                                thousandSeparator={true}
                                prefix={`৳`}
                                decimalScale={2}
                                fixedDecimalScale={true}
                                type="currency"
                                renderText={(value) => value}
                            />
                            
                            : ''}</span>
                    
                    </span>)
            }
            <span className={classes.btnWrap}>
                <Button
                className="guest-modal-footer-button form-btn mt-0"
                variant="secondary"
                type="button"
                onClick={() => checkPlaceOrderValid(selectedDeliveryType)}
                >
                { !isCourierDelievery || (payment !== null &&  payment.total === 0) ? 'Proceed to Payment' : 'Full Payment'}
                </Button>
            
                <span className="price">{payment !== null && payment.total !== 0 && isCourierDelievery? 
                    <NumberFormat
                        value={payment.total}
                        displayType={"text"}
                        thousandSeparator={true}
                        prefix={`৳`}
                        decimalScale={2}
                        fixedDecimalScale={true}
                        type="currency"
                        renderText={(value) => value}
                    />
                    
                    : ''}</span>
            
            </span>
            
        </Modal.Footer>
        </Modal>
    );
};
export default DeliveryTypeModal;
