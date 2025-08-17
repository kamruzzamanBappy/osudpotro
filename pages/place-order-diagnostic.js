
import dynamic from 'next/dynamic';
import Router, { useRouter } from 'next/router';
import { useEffect, useState } from "react";
import { Button, Col, Container, Modal, Nav, Row } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "universal-cookie";
import allActions from "../actions";
import fireApi from "../api";
import Blink from '../components/Blink';
import MetaDecorator from '../components/MetaDecorator';
import { RootImgUrl } from '../constants/const';
import { LayoutProvider } from "../context/layoutContext";

const AlertModal = dynamic(() => import('../components/modals/AlertModal'));
const cookies = new Cookies();

const PlaceOrderDiagnostic = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.login.currentUser)  
  const placeOrderData = useSelector((state) => state.diagnostic.orderData)

  const [isGuestUser, setIsGuestUser] = useState(false);
  const [activeMethod, setActiveMethod] = useState("cod")
  const [isAccepted,setIsAccepted] =  useState(false)
  const [acceptedErorr,setAcceptedErorr] = useState(false)
  const [alertMessage, setAlertMessage] = useState("");
  const [link, setLink] = useState(null);

  const [showAlertModal, setShowAlertModal] = useState(false)
  const [orerStatusModal, setOrderStatusModal ] = useState(false)
  const [hasCatalogueProduct, setHasCatalogueProduct] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0);
    const user_type_cookie = cookies.get("user_type");
    if (user_type_cookie !== "user") {
      setIsGuestUser(true)
      Router.push({
				pathname: '/login',
				query: { from: Router.router.asPath },
			})
    }
  }, []);
  

  const setPaymentMethod = (method) =>{
    setActiveMethod(method)
  }

  const placeOrderToServer = () => {

    esk('track', 'Conversion');

    if(!isAccepted){
      setAcceptedErorr(true)
      return;
    }else
      setAcceptedErorr(false)


    fireApi
    .callApiWithToken(
      "users/get_tran_id",
      { tran_type: 'order' },
      currentUser.token,
      currentUser._id
    )
    .then((res) => {
      if (!res || !res.data) return;
      if (res && res.token_refreshed) {
        var expiry = new Date()
        expiry.setDate(expiry.getDate() + 365)
        cookies.set("token", res.token, { path: "/", expires: expiry })
        dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, token: res.token }))
      }

      let trxId = res.data.data.tran_id;
      
      let params = {
        ...placeOrderData,
        trx_id:trxId,
        payment_method: activeMethod,
      }
      // moment(placeOrderData.schedule_time).format('YYYY-MM-DD HH:mm:ss')
      let apiName = "diagnostic/booking/book_test";
      
      fireApi
        .callApiWithToken(
          apiName, params,
          currentUser.token,
          currentUser._id 
        )
        .then((res) => {
          if (!res || !res.data) return;
          if (res && res.token_refreshed) {
            var expiry = new Date()
            expiry.setDate(expiry.getDate() + 365)
            cookies.set("token", res.token, { path: "/", expires: expiry })
            dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, token: res.token }))
          }
          if (res.data && activeMethod !== "osud_wallet") {
            if ('status' in res.data && !res.data.status) {
              setShowAlertModal(true);
              setAlertMessage(res.data.message);
              setLink("");
              return;
            }
          }
          if (!res.data.status && activeMethod !== "ssl_commerz") {
            setShowAlertModal(true);
            setAlertMessage(res.data.message);
            if (activeMethod === "osud_wallet") {
              setLink("/osudpotro-reward");
            }
            return;
          }
          cookies.set("tran_id", trxId, {path: "/"})

          if (activeMethod === "ssl_commerz" && res.data.data.gatewayPageUrl) {
            window.location.replace(res.data.data.gatewayPageUrl);
          }else{
            dispatch(allActions.diagnosticActions.emptyCart())
            dispatch(allActions.diagnosticActions.emptyOrderData());
            Router.pushRoute('/payment-success?diagnostic=true')
          }
      })
    })
  }
  

  const seoData = {
    title:`Offer & Discount On Online Medicine Order In Dhaka | osudpotro`,
    description:`Online Medicine Shopping - Buy medicines online with home delivery at great discounts & offers from Bangladesh's top online pharmacy & most trusted medical store, osudpotro. `,
    keywords: `buy medicines in dhaka, Offer On Purchase, Discountsand offers`,
    og_url:`/place-your-cart-order-online-medicine-drug-in-bangladesh`,
    og_imageUrl: ``
  }
  return (
    <>
      { !isGuestUser ?
        <LayoutProvider layout="Main">
          <MetaDecorator seo = {seoData} />
          <div style={{ paddingTop: "50px", paddingBottom: "50px" }}>
            <Container>
              <Row>
                <Col lg={8} md={6} sm={12} className="pl-3">
                  <div className="title-heading checkout-heading">
                    Checkout Payment
                  </div>

                  <div className="payment-method-cont" >
                    <div
                        className={` payment-item ${
                          activeMethod === "cod" ? "activeMethod" : ""
                        }`}
                        onClick={() => setPaymentMethod("cod")}
                      >
                        <span>
                          <img src={`${RootImgUrl}project_assets/pay-icon1.png`} alt="osudpotro Cash on Delivery"/>
                        </span>
                        <span className="px-3">Cash On Delivery</span>
                        <i className="fas fa-angle-right"></i>
                      </div>
                    
                    
                        <div
                          className={` payment-item ssl ${
                            activeMethod === "ssl_commerz" ? "activeMethod" : ""
                          }`}
                          onClick={() => setPaymentMethod("ssl_commerz")}
                        >
                          <span>
                            <img src={`${RootImgUrl}project_assets/ssl-icon.png`} alt="osudpotro SSL Commerze Payment method"/>
                          </span>
                          Pay Online <span className="small">Powered By: SSL Commerz</span>
                          <i className="fa">&#xf105;</i>
                        </div>

                      <div
                        className={` payment-item ${
                          activeMethod === "osud_wallet" ? "activeMethod" : ""
                        }`}
                        onClick={() => setPaymentMethod("osud_wallet")}
                      >
                        <span>
                          <img src={`${RootImgUrl}project_assets/chatNewLogo.png`} alt="osudpotro Reward" />
                        </span>
                        <span className="px-3">osudpotro Reward</span>
                        <i className="fa">&#xf105;</i>
                      </div>
                  </div>

                  <div className="acpt-area mt-3" className={`arrange-for-me-checkmark ${acceptedErorr ? 'checkouterror' : ''}`}>
                    <label className="container checkbox-wrap terms-label checkout-page-terms">
                      <span className="terms-checkbox">
                        <input
                          className="arrange-for-me-box"
                          type="checkbox"
                          value={isAccepted}
                          checked={isAccepted}
                          onChange={(e) => {
                            setIsAccepted(currIsAccepted => !currIsAccepted)
                            setAcceptedErorr(isAccepted)
                          }}
                        />
                        <span className={`arrange-for-me-checkmark ${acceptedErorr ? 'hasError' : ''}`}></span>
                      </span>
                      <span>
                        I have read the website 
                        <Blink to="/terms-and-conditions" as="/terms-and-conditions">
                          terms and conditions
                        </Blink>,
                        <Blink to="/disclaimer" as="/disclaimer">
                          legal disclaimer
                        </Blink>, 
                        <Blink to="/privacy-policy">
                          privacy policy
                        </Blink>, 
                        <Blink to="/refund-and-return-policy" as="/refund-and-return-policy">
                          refund and return policy
                        </Blink>, 
                        and accept all the terms here is in
                        </span>
                    </label>
                  </div>

                </Col>
                <Col lg={4} md={6} sm={12}>
                  <div className="purchase-summary-checkout">
                    <div
                      style={{
                        textAlign: "center",
                        backgroundColor: "transparent",
                        marginTop: "15px",
                        marginBottom: "15px",
                      }}
                    >
                      <p style={{ fontSize: "24px" }}>
                      You can review this order before placing the order
                      </p>
                      <div className="purchase-summary-btn-area">
                        <Nav.Item as="li" >
                            <Blink to="/" ><i className="fa"></i> Buy More</Blink>
                       </Nav.Item>
                       <Nav.Item as="li">
                            <Blink to="/cart-online-medicine-drug-store-bangladesh">
                            <i className="fa">&#xf560;</i> Review Order
                            </Blink>
                       </Nav.Item>
                       <Nav.Item as="li">
                            <Nav.Link onClick={placeOrderToServer}>Place Order</Nav.Link>
                       </Nav.Item>
                    </div>
                     
                    </div>
                  </div>
                </Col>
              </Row>
            </Container>
          </div>

          <AlertModal
            show={showAlertModal}
            message={alertMessage}
            buttonText="OK"
            link={link}
            linkText="Go to your reward"
            handleModalClose={() => setShowAlertModal(false)}
          />

          <Modal
            show={orerStatusModal}
            centered={true}
            keyboard={false}
            onHide={() => {
              setOrderStatusModal(false);
            }}
          >
            <Modal.Body
              style={{ display: "flex", justifyContent: "center", width: 500 }}
            >
              <div
                className="history-det-cont"
                style={{
                  borderTop: "2px solid #b9b9b9",
                  paddingTop: "25px",
                }}
              >
                <div className="checkout-page-title-area">
                  <span className="checkout-title-up">Order</span>
                  <span className="checkout-title-down">Summary</span>
                </div>

              </div>
            </Modal.Body>
            <Modal.Footer style={{ justifyContent: "center" }}>
              <Button
                className="guest-modal-footer-button"
                variant="secondary"
                onClick={() => setOrderStatusModal(false)}
              >
                OK
              </Button>
            </Modal.Footer>
          </Modal>
      </LayoutProvider> : <></>
      }
    </>
  );
};

PlaceOrderDiagnostic.getInitialProps = async ({ store }) => {
  return {  }
};

export default PlaceOrderDiagnostic;
