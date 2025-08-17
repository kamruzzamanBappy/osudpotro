import { filter } from 'lodash';
import { useEffect, useState } from "react";
import { Button, Col, Modal, Row } from "react-bootstrap";
import NumberFormat from "react-number-format";
import { useDispatch, useSelector } from "react-redux";
import Swal from 'sweetalert2';
import allActions from "../../actions";
import fireApi from "../../api";
import CallForPrice from '../../components/CallForPrice';
import { RootThumbImgUrl } from "../../constants/const";
import { checkResponseAndAuthState } from '../../helpers/functions';
import CartProdQuantityMgt from "./CartProductQuantityMgtContainer";

const CartItem = ({ item, img, name, data, currentUser, cookies }) => {
  const dispatch = useDispatch();
  const [paramsArray, setParamsArray] = useState([]);
  const [openCartModal, setOpenCartModal] = useState(false);
  const [confirmWithCartModal, setConfirmWithCartModal] = useState(false);
  const [itemTotal, setItemTotal] = useState(0);
  const [regularTotal, setRegularTotal] = useState(0);
  const [totalNumOfItems, setTotalNumOfItems] = useState(0);
  const [hasDiscount, setHasDiscount] = useState(false);

  const currentCart = useSelector((state) => state.cart.cartData) || [];
  const placeOrderData = useSelector(
    (state) => state.placeOrder.placeOrderData
  );
  const hideCartModal = () => setOpenCartModal(false);

  const handleCartItemDelete = () =>{
    fireApi
    .callApiWithToken(
      "cart/delete",
      {item_id:item.item_id},
      cookies.get("token"),
      cookies.get("user_id")
    )
    .then((res) => {
      if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
      if(!res.data.status){
        Swal.fire('Error', res.data.message, 'error')
        return;
      }
      const newCartItems = filter(currentCart, cc => cc.item_id !== item.item_id)
      dispatch(allActions.cartActions.cart(newCartItems));
      setConfirmWithCartModal(false)
      return fireApi
        .callApiWithToken("cart/get_total",
          {},
          cookies.get("token"),
          cookies.get("user_id")
        )
        .then((res) => {
          if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
          
          if(!res.data.status){
            dispatch(allActions.cartActions.emptyCart())
            dispatch(allActions.cartActions.calculateCartTotal(0))
            return;
          }
          
          if (res && res.token_refreshed) {
            var expiry = new Date()
            expiry.setDate(expiry.getDate() + 365)
            cookies.set("token", res.token, { path: "/", expires: expiry })
            dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, token: res.token }))
          }

          var { total, cart_count, delievery_fee,delievery_fee_message, discount } = res.data.data;
          dispatch(
            allActions.cartActions.calculateCartTotal({
              sub_total: cart_count,
              delievery_fee: delievery_fee,
              discount: discount,
              cartTotal: total,
              delivery_fee_msg:delievery_fee_message
            })
          );
        });
    });
  }

  const handleClose = () => {
    setConfirmWithCartModal(false)
  }

  const handleAddCart = () => {
    setOpenCartModal(false);

    let paramsData = [];
    paramsArray.forEach((paramItem, index) => {
      paramsData[index] = {
        capacity: paramItem.capacity,
        qty: paramItem.qty,
        arrange: paramItem.arrange,
        item_variation_option_id: paramItem.item_variation_option_id,
        variation_option_id: paramItem.variation_option_id,
      };
    });

    const query = {
      item_data: JSON.stringify(paramsData),
      item_id: item.item_id,
      item_type: item.item_type,
    }
    return fireApi
      .callApiWithToken(
        "cart/add",
        query,
        cookies.get("token"),
        cookies.get("user_id")
      )
      .then((res) => {
        if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
        if(!res.data.status){
          Swal.fire('Error', res.data.message, 'error')
          return;
        }
        dispatch(allActions.cartActions.cart(res.data.data.cart_data));

        let params = {enable_del_method_filter: true}
        if(placeOrderData.offerApplied !== undefined && placeOrderData.offerApplied.offerCode !== ''){
          params['offer_code'] = placeOrderData.offerApplied.offerCode
        }
        if(placeOrderData.delievery_method_id !== undefined ){
          params['delievery_method_id'] = placeOrderData.delievery_method_id
        }
        if(placeOrderData.selectedAddress !== undefined ){
          params['selectedAddress'] = placeOrderData.selectedAddress
        }

        return fireApi
          .callApiWithToken(
            "cart/get_total",
            params,
            currentUser.token || cookies.get("token"),
            currentUser._id || cookies.get("user_id")
          )
          .then((res) => {
            if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
            if(!res.data.status){
              dispatch(allActions.cartActions.emptyCart())
              dispatch(allActions.cartActions.calculateCartTotal(0))
              // Swal.fire('Error', res.data.message, 'error')
              return;
            }
            var { total, cart_count, delievery_fee,delievery_fee_message,discount } = res.data.data;
            dispatch(
              allActions.cartActions.calculateCartTotal({
                sub_total: cart_count,
                delievery_fee: delievery_fee,
                discount: discount,
                cartTotal: total,
                delivery_fee_msg:delievery_fee_message
              })
            );
            dispatch(
              allActions.placeOrderActions.placeOrder({
                ...placeOrderData,
                cartTotal: total,
              })
            );
          });
      });
  };

  useEffect(() => {
    var tmpTotal = 0;
    var tmpRegularTotal = 0;
    var tmpItemTotal = 0;
    data &&
      data.forEach((dataItem) => {
        setHasDiscount(dataItem.discount !== 0)
        tmpTotal = tmpTotal + (dataItem.qty || 0) * (dataItem.price || 0);
        tmpRegularTotal += (dataItem.qty || 0) * (dataItem.regular_price || 0);
        tmpItemTotal = tmpItemTotal + (dataItem.qty || 0);
        setItemTotal(tmpTotal);
        setRegularTotal(tmpRegularTotal)
        setTotalNumOfItems(tmpItemTotal);
      });
  }, [data]);


  return (
    <Row className="cart-order-desc px-0 px-md-3 cart-added-product-area cart-prod-cont">
      <Col lg={12} md={12} sm={12} className="cart-order-detail">
        <div className="container-fluid cart-container">
          <Row>
            <Col xs={3}
              className="cart-prod-image"
              style={{ backgroundImage: `url(${RootThumbImgUrl}${img})` }}
            >
              <span onClick={() => setConfirmWithCartModal(true)} className="cart-close-btn">&times;</span>
            </Col>
            <Col xs={6} className="cart-prod-desc">
              <h5 title={`${name || ""} ${item.sku_type || ''}`}>{name || ""} <span className="sku" title={item.sku_type || ''}>{item.sku_type || ''}</span></h5>

              {!item.is_showcasing ?
                <p className="product-price">
                  <NumberFormat
                    value={itemTotal}
                    displayType={"text"}
                    thousandSeparator={true}
                    prefix={`৳`}
                    decimalScale={2}
                    fixedDecimalScale={true}
                    type="currency"
                    renderText={(value) => value}
                  />
                  {
                hasDiscount && 
                <span className='regular-price'>
                  <NumberFormat
                    value={regularTotal}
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
              </p>
              : <CallForPrice />}
            
              <ul className="purchased-prod-list-in-cart">
                {data &&
                  data.map((dataItem, index) => {
                    return dataItem.qty ? (
                          <li key={`dix_${item.item_id}_${index}`}>
                            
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
            </Col>
            <Col
              xs={3}
              className="cart-order-detail"
            >
              <div className="cart-qty">
                <span className="counter-input">
                  <span
                    onClick={() => setOpenCartModal(true)}
                    className="decrement-button fa"
                  >
                    &#xf068;
                  </span>
                  
                  <input value={totalNumOfItems || 0} readOnly />

                  <span
                    onClick={() => setOpenCartModal(true)}
                    className="decrement-button plus-btn fa"
                  >
                    &#xf067;
                  </span>
                </span>
              </div>
            </Col>
          </Row>
        </div>
      </Col>

      <Modal
        show={openCartModal}
        onHide={hideCartModal}
        backdrop="static"
        keyboard={false}
        centered
      >
        <Modal.Header closeButton></Modal.Header>
        <Modal.Body>
          <CartProdQuantityMgt item={item} setParamsArray={setParamsArray} />
        </Modal.Body>
        <Modal.Footer style={{ justifyContent: "center" }}>
          <Button
            className="guest-modal-footer-button"
            variant="secondary"
            onClick={handleAddCart}
          >
            Confirm
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={confirmWithCartModal} onHide={handleClose} keyboard={false}  centered={true}>
        <Modal.Header closeButton></Modal.Header>
        <Modal.Body className="guest-modal-message">
            Do you want to remove the item from cart?
        </Modal.Body>
        <Modal.Footer
          className="guest-modal-footer alert-modal__footer"
          style={{ justifyContent: "center" }}
        >
          <Button
            className="guest-modal-footer-button mr-2 bg-red"
            variant="secondary"
            onClick={() => handleCartItemDelete()}
          >
            Yes
          </Button>
          <Button
            className="guest-modal-footer-button"
            variant="secondary"
            onClick={() => setConfirmWithCartModal(currConfirmWithCartModal => !currConfirmWithCartModal)}
          >
            No
          </Button>
        </Modal.Footer>
      </Modal>

    </Row>
  );
};

export default CartItem;
