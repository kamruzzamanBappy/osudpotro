import dynamic from 'next/dynamic';
import { useEffect, useState } from "react";
import { Col, Row } from "react-bootstrap";
import NumberFormat from "react-number-format";
import { useDispatch } from "react-redux";
import Cookies from "universal-cookie";
import { RootThumbImgUrl } from "../constants/const";
const CallForPrice = dynamic(() => import('./CallForPrice'));

const cookies = new Cookies();
const DiagnosticOrderItemData = ({ orderItem }) => {


    const [itemsInOrder, setItemsInOrder] = useState(null)
    const [deliveryFee, setDeliveryFee] = useState(0);
    const [pending,setPending] = useState(0)
    const [discount, setDiscount] = useState(0);
    const [subTotal, setSubTotal] = useState(0);
    const [grandTotal, setGrandTotal] = useState(0);
    const [paidAmount, setPaidAmount] = useState(0);
    const [pendingAmount, setPendingAmount] = useState(0);
    const dispatch = useDispatch();

    useEffect(() => {
        if (!!orderItem) {
            const { booked_item_data, sample_collection_charge, discount, 
                total_regular_price, grand_total, 
                paid_amount, pending_amount
            } = orderItem
            setItemsInOrder(booked_item_data)
            setDeliveryFee(sample_collection_charge);
            setDiscount(discount);
            setSubTotal(total_regular_price)
            setGrandTotal(grand_total)
            setPaidAmount(paid_amount)
            setPendingAmount(pending_amount)
        }
    }, [orderItem])


    return itemsInOrder !== null &&
        <>
            <div className="item-section pb-3">
                { itemsInOrder.map((item, idx) => {
                    return <Row className="profile-history-singel-order-area" key={idx}>
                        <Col
                            lg={2} xs={4}
                            className="history-singel-medical-img-area align-self-center"
                            style={{ backgroundImage: `url("${RootThumbImgUrl}${item.diagnostic_item_image}")` }}
                        ></Col>
                        <Col lg={7} xs={8} className="history-singel-title-area align-self-center">
                            <h4 className="mb-1">{item.diagnostic_item_name}</h4>
                        </Col>
                        <Col lg={3} xs={12} className="history-singel-pricing-area align-self-center">
                            <NumberFormat
                                value={item.price}
                                displayType={"text"}
                                thousandSeparator={true}
                                prefix={`৳`}
                                decimalScale={2}
                                fixedDecimalScale={true}
                                type="currency"
                                renderText={(value) => value}
                            />

                            {item.discount > 0 && <p className="product-price"> <span className='regular-price'>
                                <NumberFormat
                                    value={item.regular_price}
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
                        <h6 className="mb-0" style={{ paddingTop: '60px !important' }}>Sample Collection Charge</h6>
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

export default DiagnosticOrderItemData;