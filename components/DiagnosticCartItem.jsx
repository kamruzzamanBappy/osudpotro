import { Col, Row } from "react-bootstrap";
import NumberFormat from "react-number-format";
import { useDispatch } from "react-redux";
import allActions from "../actions";

const { diagnosticActions } = allActions
const DiagnosticCartItem = ({cartItem}) => {
    const dispatch = useDispatch()
    return (
        <Col md="6">
            <div className="cart-item p-3">
                <Row>
                    <Col lg="6">
                        <label className="lab-name mb-1">{cartItem.diagnostic_item_name}</label>
                        <p className="test-count mb-1">{cartItem.diagnostic_lab_name}</p>
                    </Col>
                    <Col lg="6">
                        <label className="price mb-0 d-block text-right font-weight-bold">
                            <NumberFormat
                                value={Math.abs(cartItem.price)}
                                displayType={"text"}
                                thousandSeparator={true}
                                prefix={`৳`}
                                decimalScale={2}
                                fixedDecimalScale={true}
                                type="currency"
                                renderText={(value) => value}    
                            />
                        </label>
                    </Col>
                </Row>
                <i className="fa delete-cart" onClick={()=>dispatch(diagnosticActions.removeFromCart(cartItem))}>&#xf057;</i>
            </div>
        </Col>
    )
}
 
export default DiagnosticCartItem;