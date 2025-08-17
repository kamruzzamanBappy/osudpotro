import dynamic from 'next/dynamic';
import { useEffect, useState } from "react";
import { Col, Row } from "react-bootstrap";
import NumberFormat from "react-number-format";
import { useDispatch } from "react-redux";
import Cookies from "universal-cookie";
import { RootThumbImgUrl } from "../constants/const";
const CallForPrice = dynamic(() => import('../components/CallForPrice'));

const cookies = new Cookies();
const OrderItemData = ({ orderItem, daiagnostic = false }) => {
    const [itemsInOrder, setItemsInOrder] = useState(null)
    const [deliveryFee, setDeliveryFee] = useState(0);
    const [isCourier, setIsCourier] = useState(false);
    const [partialAmount,setPartialAmount] = useState(0)
    const [isPartial,setIsPartial] = useState(false)
    const [pending,setPending] = useState(0)
    const [discount, setDiscount] = useState(0);
    const [subTotal, setSubTotal] = useState(0);
    const [grandTotal, setGrandTotal] = useState(0);
    const [paidAmount, setPaidAmount] = useState(0);
    const [pendingAmount, setPendingAmount] = useState(0);
    const dispatch = useDispatch();

    useEffect(() => {
        if (!!orderItem) {
            const { order_data, delievery_fee, discount, 
                is_courier_delievery, amount, grand_total, 
                is_upfront_payment, upfront_amount,
                paid_amount, pending_amount
            } = orderItem
            setItemsInOrder(order_data)
            setDeliveryFee(delievery_fee);
            setDiscount(discount);
            setIsCourier(is_courier_delievery)
            setSubTotal(amount)
            setGrandTotal(grand_total)
            setIsPartial(is_upfront_payment)
            setPartialAmount(upfront_amount)
            setPaidAmount(paid_amount)
            setPendingAmount(pending_amount)

            if(is_upfront_payment){
                setPending(grand_total - upfront_amount)
            }
        }
    }, [orderItem])

    const getItemOrderPrice = item => {
        let price = 0;
        item.item_data.forEach(itm => {
            if (itm.qty > 0) price += itm.price * itm.qty
        })
        return parseFloat(price).toFixed(2)
    }


    const getItemOrderRegularPrice = item => {
        let regular_price = 0;
        item.item_data.forEach(itm => {
            if (itm.qty > 0) regular_price += itm.regular_price * itm.qty
        })
        return parseFloat(regular_price).toFixed(2)
    }
    return !!itemsInOrder &&
        <>
            <div className="item-section pb-3">
                { itemsInOrder.map((item, idx) => {
                    return <Row className="profile-history-singel-order-area" key={idx}>
                        <Col
                            lg={2} xs={4}
                            className="history-singel-medical-img-area align-self-center"
                            style={{ backgroundImage: `url("${RootThumbImgUrl}${item.item_image}")` }}
                        ></Col>
                        <Col lg={7} xs={8} className="history-singel-title-area align-self-center">
                            <h4 className="mb-1">{item.item_name}</h4>
                            <ul className="modal-list">
                                {item.item_data.map((itm, index) => {
                                    return itm.qty > 0 && <li key={index}>{`${itm.capacity} ${!item.is_showcasing ? `(৳${parseFloat(itm.price).toFixed(2)})` : ''} x ${itm.qty}`}</li>
                                })}
                            </ul>
                        </Col>
                        <Col lg={3} xs={12} className="history-singel-pricing-area align-self-center">
                            {!item.is_showcasing ? <NumberFormat
                                value={getItemOrderPrice(item)}
                                displayType={"text"}
                                thousandSeparator={true}
                                prefix={`৳`}
                                decimalScale={2}
                                fixedDecimalScale={true}
                                type="currency"
                                renderText={(value) => value}
                            />: <CallForPrice />}

                            {!item.is_showcasing && item.discount > 0 && <p className="product-price"> <span className='regular-price'>
                                <NumberFormat
                                    value={getItemOrderRegularPrice(item)}
                                    displayType={"text"}
                                    thousandSeparator={true}
                                    prefix={`৳`}
                                    decimalScale={2}
                                    fixedDecimalScale={true}
                                    type="currency"
                                    renderText={(value) => value}
                                />
                            </span></p>
                            }
                        </Col>
                    </Row>
                })
                }
            </div>
            <div className="py-3 pricing-aria" style={{ borderTop: "1px solid #dee2e6" }}>
                <Row className="profile-history-singel-order-area" key={Math.random()}>
                    <Col lg={9} sm={7} xs={7} className="align-self-center">
                        <h6 className="mb-0">Sub Total</h6>
                    </Col>
                    <Col lg={3} sm={5} xs={5} className="history-singel-pricing-area align-self-center">
                        <NumberFormat
                            value={subTotal}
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

                <Row className="profile-history-singel-order-area" key={Math.random()} >
                    <Col lg={9} sm={7} xs={7} className=" align-self-center">
                        <h6 className="mb-0" style={{ paddingTop: '60px !important' }}>Delivery Fee</h6>
                    </Col>
                    <Col lg={3} sm={5} xs={5} className="history-singel-pricing-area align-self-center">
                        <NumberFormat
                            value={deliveryFee}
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

                <Row className="profile-history-singel-order-area" key={Math.random()}>
                    <Col lg={9} sm={7} xs={7} className="align-self-center">
                        <h6 className="mb-0">Discount</h6>
                    </Col>
                    <Col lg={3} sm={5} xs={5} className="history-singel-pricing-area align-self-center">
                        <NumberFormat
                            value={discount}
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
                {isCourier && isPartial? (
                    <Row className="profile-history-singel-order-area" key={Math.random()} style={{ borderTop: "1px solid #dee2e6" }}>
                        <Col lg={9} sm={7} xs={7} className="align-self-center">
                            <h6 className="mb-2">Paid</h6>
                        </Col>
                        <Col lg={3} sm={5} xs={5} className="history-singel-pricing-area align-self-center">
                            <NumberFormat
                                value={partialAmount}
                                displayType={"text"}
                                thousandSeparator={true}
                                prefix={`৳`}
                                decimalScale={2}
                                fixedDecimalScale={true}
                                type="currency"
                                renderText={(value) => value}
                            />
                        </Col>
                        {
                        isPartial? (
                            <>
                                    <Col lg={9} sm={7} xs={7} className="align-self-center">
                                        <h6 className="mb-0">Pending</h6>
                                    </Col>
                                    <Col lg={3} sm={5} xs={5} className="history-singel-pricing-area align-self-center">
                                        <NumberFormat
                                            value={pending}
                                            displayType={"text"}
                                            thousandSeparator={true}
                                            prefix={`৳`}
                                            decimalScale={2}
                                            fixedDecimalScale={true}
                                            type="currency"
                                            renderText={(value) => value}
                                        />
                                    </Col>
                                </>
                            ): <></>
                            
                        }
                        
                    </Row>
                    
                ) : <></>}
                <Row className="profile-history-singel-order-area" key={Math.random()}>
                    <Col lg={9} sm={7} xs={7} className="align-self-center">
                        <h6 className="mb-0">Paid Amount</h6>
                    </Col>
                    <Col lg={3} sm={5} xs={5} className="history-singel-pricing-area align-self-center">
                        <NumberFormat
                            value={paidAmount}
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
                <Row className="profile-history-singel-order-area" key={Math.random()}>
                    <Col lg={9} sm={7} xs={7} className="align-self-center">
                        <h6 className="mb-0">Pending Amount</h6>
                    </Col>
                    <Col lg={3} sm={5} xs={5} className="history-singel-pricing-area align-self-center">
                        <NumberFormat
                            value={pendingAmount}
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
            <div className="py-2" style={{ borderTop: "1px solid #dee2e6" }}>
                <Row className="profile-history-singel-order-area" key={Math.random()} >
                    <Col lg={9} sm={7} xs={7} className="align-self-center">
                        <h5 className="mb-0">Total Amount</h5>
                    </Col>
                    <Col lg={3} sm={5} xs={5} className="history-singel-pricing-area align-self-center">
                        <NumberFormat
                            value={grandTotal}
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
        </>;
}

export default OrderItemData;