import Image from "next/image";
import { useState } from "react";
import { Col, ListGroup, Row } from "react-bootstrap";
import fireApi from "../api";
import AppleImg from "../assets/images/apple.webp";
// import OrderImg from "../assets/images/footer-phone.webp";
import GoogleImg from "../assets/images/google.webp";
import { assetRootUrl, countryCode } from "../constants/const";
import { imageLoader, shimmer, toBase64 } from "../helpers/utils";
import Blink from "./Blink";
import styled from "styled-components";
// import {recaptchaSiteKey } from '../config'

// const CountryLabel = styled.label`
//   /* margin-top: -50px; */

// `

const WebDevice576 = styled.div`
  @media only screen and (max-width: 576px) {
    display: none;
    margin-top: 20px;
  }
`;
const MobDevice = styled.div`
  @media only screen and (min-width: 575px) {
    display: none;
  }
`;
const OrderFooter = styled.div`
  width: 229px;
  @media only screen and (min-width: 576px) and (max-width: 820px) {
    width: 148px;
  }
  @media only screen and (min-width: 300px) and (max-width: 575px) {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
  }
`;
const InputField = styled.div`
  display: flex;
  align-items: center;
`;
const PhoneImg = styled.img`
  @media only screen and (min-width: 576px) and (max-width: 820px) {
    width: 500px !important;
    height: 300px !important;
  }
  @media only screen and (min-width: 300px) and (max-width: 575px) {
    width: 182px !important;
    height: 332px !important;
  }
`;
const Button = styled.div`
  width: 229px;
  display: flex;
  justify-content: flex-end;
  margin-top: 14px;
  @media only screen and (min-width: 576px) and (max-width: 820px) {
    width: 180px;
    margin-top: 6px;
  }
  @media only screen and (min-width: 576px) and (max-width: 766px) {
    width: 273px;
    margin: 5px auto 0px auto;
    /* margin-top: 6px; */
  }
`;
const AppImg = styled.img`
  margin-top: 15px;
  @media only screen and (min-width: 576px) and (max-width: 820px) {
    width: 100px !important;
    margin-top: 5px;
  }
  @media only screen and (min-width: 300px) and (max-width: 575px) {
    width: 140px !important;
  }
`;
const StoreImg = styled.img`
  margin-top: 15px;
  @media only screen and (min-width: 576px) and (max-width: 820px) {
    width: 100px !important;
    margin-top: 5px;
  }
  @media only screen and (min-width: 300px) and (max-width: 575px) {
    width: 140px !important;
    margin-top: 1px;
  }
`;

const OrderFromPhone = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const onPhoneNumberChange = (e) => {
    e.persist();
    setPhoneNumber(e.target.value);
  };
  const onSubmitPhone = (e) => {
    e.preventDefault();
    const fullMobileNumber = `${countryCode}-${phoneNumber}`;
    if (phoneNumber.length === 11) {
      fireApi
        .callApi("users/send_app_link", { mobile: fullMobileNumber })
        .then(async ({ data }) => {
          await setSuccessMessage(data.message);
          await setErrorMessage("");
        })
        .catch(async ({ response }) => {
          await setErrorMessage(response.message);
          await setSuccessMessage("");
        });
    } else {
      setSuccessMessage("");
      setErrorMessage("Phone number is incorrect");
    }
  };
  const handleKeypress = (e) => {
    if (e.key === "Enter" && phoneNumber.length === 11) onSubmitPhone();
  };

  return (
    <div className="mt-5">
      <div className="container category-section border-bottom-0">
        <WebDevice576 className="mt-4">
          <Row className="align-items-center">
            <Col
              sm={5}
              md={4}
              className="d-flex justify-content-center align-items-center"
            >
              <PhoneImg
                loader={imageLoader}
                className="img-fluid footer-img"
                src="https://cdn.osudpotro.com/assets/mobile-app.webp"
                alt="Order Medicines From  Your Phone"
              />
            </Col>
            <Col sm={7} md={8}>
              <div className="order-msg">
                <span>
                  {" "}
                  Order Medicines From <br /> Your Phone{" "}
                </span>
                <p>
                  Enter your mobile number to receive the app <br /> download
                  link
                </p>
              </div>
              <OrderFooter>
                <div className="order-footer-form pt-3 pb-3 ml-5 ml-md-0  mr-5 ">
                  <InputField>
                    <div>
                      <label htmlFor="medicine-link">{countryCode}</label>
                    </div>
                    <input
                      maxLength="11"
                      type="text"
                      id="medicine-link"
                      autoComplete="off"
                      value={phoneNumber}
                      name="phone_number"
                      onChange={(e) => onPhoneNumberChange(e)}
                      onKeyPress={(e) => handleKeypress(e)}
                    />
                  </InputField>
                  <Button>
                    <button
                      className="btn-secondary g-recaptcha"
                      id="send-btn"
                      data-action="submit"
                      onClick={(e) => onSubmitPhone(e)}
                    >
                      Send
                    </button>
                  </Button>
                  {successMessage !== "" ? (
                    <p className="resp-mess success">{successMessage}</p>
                  ) : (
                    ""
                  )}
                  {errorMessage !== "" ? (
                    <p className="resp-mess failed">{errorMessage}</p>
                  ) : (
                    ""
                  )}
                </div>
              </OrderFooter>
              <div className="going-for-app-store">
                <ListGroup horizontal as="ul">
                  <ListGroup.Item as="li">
                    <Blink to="/ios" target="_blank">
                      <AppImg
                        src={
                          "https://cdn.osudpotro.com/assets/android-app.webp"
                        }
                        alt=""
                      />
                      {/* <Image
                      loader={imageLoader}
                      src={"https://cdn.osudpotro.com/assets/android-app.webp"}
                      alt="Apple Icon"
                      className="footer-app-icon"
                      width={160}
                      height={50}
                      lazy="true"
                    /> */}
                    </Blink>
                  </ListGroup.Item>
                  <ListGroup.Item as="li">
                    <Blink to="/android" target="_blank" className="pl-0">
                      <StoreImg
                        src={"https://cdn.osudpotro.com/assets/ios-app.webp"}
                        alt=""
                      />
                      {/* <Image
                      loader={imageLoader}
                      src={"https://cdn.osudpotro.com/assets/ios-app.webp"}
                      alt="Google Icon"
                      className="footer-app-icon"
                      width={160}
                      height={50}
                      lazy="true"
                    /> */}
                    </Blink>
                  </ListGroup.Item>
                </ListGroup>
              </div>
            </Col>
          </Row>
        </WebDevice576>
        <MobDevice>
          <Row className="align-items-center">
            <Col
              xs={6}
              className="d-flex justify-content-center align-items-center"
            >
              <PhoneImg
                loader={imageLoader}
                className=""
                src={"https://cdn.osudpotro.com/assets/mobile-app.webp"}
                alt="Order Medicines From  Your Phone"
              />
            </Col>
            <Col xs={6}>
              <div className="going-for-app-store">
                <ListGroup>
                  <ListGroup.Item>
                    <Blink style={{ padding: "0px" }} to="/ios" target="_blank">
                      <AppImg
                        src={
                          "https://cdn.osudpotro.com/assets/android-app.webp"
                        }
                        alt=""
                      />
                    </Blink>
                  </ListGroup.Item>
                  <ListGroup.Item as="li">
                    <Blink
                      style={{ padding: "0px" }}
                      to="/android"
                      target="_blank"
                      className="pl-0"
                    >
                      <StoreImg
                        src={"https://cdn.osudpotro.com/assets/ios-app.webp"}
                        alt=""
                      />
                    </Blink>
                  </ListGroup.Item>
                </ListGroup>
              </div>
              <div className="order-msg">
                <span>
                  {" "}
                  Order Medicines From <br /> Your Phone{" "}
                </span>
              </div>
            </Col>
          </Row>
          <div>
            <div className="order-msg">
              <p>
                Enter your mobile number to receive the app <br /> download link
              </p>
            </div>
            <OrderFooter>
              <div className="order-footer-form pt-3 pb-3 ml-5 ml-md-0  mr-5 ">
                <InputField>
                  <div>
                    <label htmlFor="medicine-link">{countryCode}</label>
                  </div>
                  <input
                    maxLength="11"
                    type="text"
                    id="medicine-link"
                    autoComplete="off"
                    value={phoneNumber}
                    name="phone_number"
                    onChange={(e) => onPhoneNumberChange(e)}
                    onKeyPress={(e) => handleKeypress(e)}
                  />
                </InputField>
                <Button>
                  <button
                    className="btn-secondary g-recaptcha"
                    id="send-btn"
                    data-action="submit"
                    onClick={(e) => onSubmitPhone(e)}
                  >
                    Send
                  </button>
                </Button>
                {successMessage !== "" ? (
                  <p className="resp-mess success">{successMessage}</p>
                ) : (
                  ""
                )}
                {errorMessage !== "" ? (
                  <p className="resp-mess failed">{errorMessage}</p>
                ) : (
                  ""
                )}
              </div>
            </OrderFooter>
          </div>
        </MobDevice>
      </div>
    </div>
  );
};

export default OrderFromPhone;
