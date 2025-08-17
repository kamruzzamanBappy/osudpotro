// import { useEffect, useState } from "react";
import { Row, Col } from "react-bootstrap";
import { useSelector } from "react-redux";
import NumberFormat from "react-number-format";
import Itooltip from '../../components/Itooltip'

const PurchaseSummary = ({ latLong,isCustomerOrder,rewardBonus=0 }) => {
  const cartState = useSelector((state) => state.cart.cartTotal);
  // useEffect(() => {
  //   if (latLong !== null && isCustomerOrder ){ 
  //     fetchCartTotalFromServer('',latLong)
  //   }
  // }, [latLong,isCustomerOrder]);
  
  return cartState !== null ? (
    <>
      <div className="purchase-summary sub-total">
        <Row>
          <Col xs={6}>Sub Total</Col>
          <Col xs={6} style={{ textAlign: "end" }}>
            <NumberFormat
              value={cartState.sub_total}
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
          <Col xs={6} >
             <span className="del-fee">Delivery Fee {cartState.delivery_fee_msg !== '' && <Itooltip message={cartState.delivery_fee_msg}/>} </span>
            </Col>
          <Col xs={6} style={{ textAlign: "end" }}>
            <NumberFormat
              value={cartState.delievery_fee || 0}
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
        <Row nogutters="true">
          <Col xs={6}>Discount</Col>
          <Col xs={6} style={{ textAlign: "end" }}>
            - <NumberFormat
              value={cartState.discount || "0"}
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
        {rewardBonus !== 0 && (<Row nogutters="true">
          <Col xs={6}>Rewards</Col>
          <Col xs={6} style={{ textAlign: "end" }}>
            - <NumberFormat
              value={rewardBonus || "0"}
              displayType={"text"}
              thousandSeparator={true}
              prefix={`৳`}
              decimalScale={2}
              fixedDecimalScale={true}
              type="currency"
              renderText={(value) => value}
            />
          </Col>
        </Row>)}
      </div>
      <div className="purchase-summary grand-total">
        <Row nogutters="true">
          <Col xs={6}>Total</Col>
          <Col xs={6} style={{ textAlign: "end" }}>
            <NumberFormat
              value={cartState.cartTotal}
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
    </>
  ): <></>;
};

export default PurchaseSummary;
