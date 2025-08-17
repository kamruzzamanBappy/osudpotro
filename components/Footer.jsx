import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Col, ListGroup, Row } from "react-bootstrap";
import { Link } from "react-scroll";
import styled from "styled-components";
import { assetRootUrl } from "../constants/const";
import { imageLoader, shimmer, toBase64 } from "../helpers/utils";
import Blink from "./Blink";
const StickyChat = dynamic(() => import("./StickyChat"));
const newDate = new Date();

const logoStyle = {
  padding: "0px",
};
const footerGroup = {
  display: "block",
};
const underline = {
  width: "30%",
  height: "1px",
  backgroundColor: "white",
  margin: "auto",
};

const contact = {
  fontWeight: "900",
  fontSize: "15px",
};

const Store = styled.div`
  display: flex;
  @media (max-width: 990px) {
    /* display: flex; */
    justify-content: center;
  }
`;

const Footer = ({ backToTopVisible }) => {
  const [showArrowTop, setShowArrowTop] = useState(false);
  const [scrollPosition, setPosition] = useState(0);

  useEffect(() => {
    function updatePosition() {
      setPosition(window.pageYOffset);
    }
    window.addEventListener("scroll", updatePosition);
    updatePosition();
    return () => window.removeEventListener("scroll", updatePosition);
  }, []);

  useEffect(() => {
    if (scrollPosition > 300 && !showArrowTop) setShowArrowTop(true);
    if (scrollPosition < 200 && showArrowTop) setShowArrowTop(false);
  }, [scrollPosition]);

  const arrowUpIcon = (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512">
      <path d="M48.048 304h73.798v128c0 26.51 21.49 48 48 48h108.308c26.51 0 48-21.49 48-48V304h73.789c42.638 0 64.151-51.731 33.941-81.941l-175.943-176c-18.745-18.745-49.137-18.746-67.882 0l-175.952 176C-16.042 252.208 5.325 304 48.048 304zM224 80l176 176H278.154v176H169.846V256H48L224 80z" />
    </svg>
  );
  return (
    <>
      <div className={`move-top-top ${showArrowTop ? "show" : ""}`}>
        <Link to="__next" spy={true} smooth={true}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512">
            <path
              fill="#227579"
              fillOpacity="1"
              d="M272 480h-96c-13.3 0-24-10.7-24-24V256H48.2c-21.4 0-32.1-25.8-17-41L207 39c9.4-9.4 24.6-9.4 34 0l175.8 176c15.1 15.1 4.4 41-17 41H296v200c0 13.3-10.7 24-24 24z"
            />
          </svg>
        </Link>
      </div>

      <footer id="footer" className="">
        {/* <Image 
                    src="/assets/images/green-bg.webp"
                    alt="osudpotro footer wave background image"
                    layout="fill"
                    objectFit="cover"
                    objectPosition="center"
                    className="footer-bg bg-images"
                /> */}
        <div className="footer-content">
          <div className="container">
            <Row>
              {/* <Col md={12}>
                <Row>
                  <Col md={4}></Col>
                  <Col md={8}>

</Col>
                </Row>
              </Col> */}
              <Col lg={4} md={12} className="about-osudpotro">
                <Blink style={logoStyle} to="/" className="footer-logo">
                  <Image
                    loader={imageLoader}
                    src={"https://cdn.osudpotro.com/icons/LogoWhite.webp"}
                    alt="osudpotro"
                    className="align-top"
                    width={200}
                    height={50}
                    lazy="true"
                  />
                </Blink>
                <div className="my-3">
                  <p style={contact}>09610-001122</p>
                  <p style={contact}>support@osudpotro.com</p>
                </div>
                <Store>
                  <div>
                    <Image
                      loader={imageLoader}
                      src={
                        "https://cdn.osudpotro.com/assets/google-play-store.png"
                      }
                      alt="osudpotro"
                      className="align-top"
                      width={110}
                      height={35}
                      lazy="true"
                    />
                  </div>
                  <div style={{ marginLeft: "15px" }}>
                    <Image
                      loader={imageLoader}
                      src={"https://cdn.osudpotro.com/assets/app-store.png"}
                      alt="osudpotro"
                      className="align-top"
                      width={110}
                      height={35}
                      lazy="true"
                    />
                  </div>
                </Store>
                <div className="social-media-links my-3">
                  <a
                    target="_blank"
                    href="https://facebook.com/osudpotro/"
                    rel="noreferrer"
                  >
                    <i className="fab">&#xf39e;</i>
                  </a>

                  <a
                    target="_blank"
                    href="https://instagram.com/osudpotrobd/"
                    rel="noreferrer"
                  >
                    <i className="fab">&#xf16d;</i>
                  </a>

                  <a
                    target="_blank"
                    href="https://youtube.com/channel/UCUtwG4DKSJpZYr1ytoibc7g/?guided_help_flow=5&disable_polymer=true"
                    rel="noreferrer"
                  >
                    <i className="fab">&#xf167;</i>
                  </a>

                  <a
                    target="_blank"
                    href="https://linkedin.com/company/67491136"
                    rel="noreferrer"
                  >
                    <i className="fab">&#xf08c;</i>
                  </a>
                </div>
                {/* <span className="title">About osudpotro</span> */}
                {/* <p className="footer-seo">
                  osudpotro provides the best pharmacy solution online. We are
                  focused on getting you the healthcare support & help you need
                  so that you can enjoy your best health. Find your required
                  medications at osudpotro.
                </p> */}
                {/* <p>Trade Licence : 183863</p>
                <br />
                <span className="title"> Address </span>
                <p>
                  House No : 87/89, Level- 02, Road# 04, Block- B, Niketon,
                  Gulshan-1, Dhaka-1212.
                </p> */}
              </Col>
              <Col
                lg={8}
                md={12}
                sm={12}
                className="d-flex flex-row footer-links"
              >
                <div className="footer-links-column">
                  <ListGroup style={footerGroup} as="ul">
                    <ListGroup.Item as="li">
                      <Blink to="/about-us">About Us</Blink>
                    </ListGroup.Item>
                    <ListGroup.Item as="li">
                      <Blink
                        to="/terms-and-conditions"
                        as="/terms-and-conditions"
                      >
                        Terms and Conditions
                      </Blink>
                    </ListGroup.Item>
                    <ListGroup.Item as="li">
                      <Blink
                        to="/refund-and-return-policy"
                        as="/refund-and-return-policy"
                      >
                        Refund and Return Policy
                      </Blink>
                    </ListGroup.Item>
                    <ListGroup.Item as="li">
                      <Blink to="/privacy-policy" as="/privacy-policy">
                        Privacy Policy
                      </Blink>
                    </ListGroup.Item>
                    <ListGroup.Item as="li">
                      <Blink to="/disclaimer" as="/disclaimer">
                        Disclaimer
                      </Blink>
                    </ListGroup.Item>

                   
                    {/* <ListGroup.Item as="li">
                      <Blink to="/faq">FAQ</Blink>
                    </ListGroup.Item> */}
                  </ListGroup>
                </div>
                <div className="footer-links-column">
                  <ListGroup style={footerGroup} as="ul">
                    <ListGroup.Item as="li">
                      <Blink to="/blog/medicine-online">
                      Buy Medicines Online 
                      </Blink>
                    </ListGroup.Item>
                    <ListGroup.Item as="li">
                      <Blink to="/blog/top-10-pharmaceutical-companies-in-bangladesh">
                      Top 10 Pharmaceutical
                      </Blink>
                    </ListGroup.Item>
                    <ListGroup.Item as="li">
                      <Blink to="/contact-us-for-medicine-home-delivery">
                        Contact us
                      </Blink>
                    </ListGroup.Item>
                    <ListGroup.Item as="li">
                      <Blink to="/blog">Blogs</Blink>
                    </ListGroup.Item>
                    {/* <ListGroup.Item as="li">
                      <Blink to="/category/buy-mens-healthcare-products-online-pharmacy-in-dhaka">
                        Buy Now pay later
                      </Blink>
                    </ListGroup.Item> */}
                    <ListGroup.Item as="li">
                      <Blink to="/faq">FAQ</Blink>
                    </ListGroup.Item>
                    {/* <ListGroup.Item as="li">
                      <Blink to="/category/buy-womens-healthcare-products-online-pharmacy-in-dhaka">
                        Women's Products
                      </Blink>
                    </ListGroup.Item>
                    <ListGroup.Item as="li">
                      <Blink to="/category">Shop by Category</Blink>
                    </ListGroup.Item> */}
                  </ListGroup>
                </div>
                <div className="footer-links-column">
                  <ListGroup style={footerGroup} as="ul">
                    <ListGroup.Item as="li">
                        <span>Online Drug License: DC-22813</span>
                    </ListGroup.Item>
                    <ListGroup.Item as="li">
                    <span>DBID License: 384191730</span>
                    </ListGroup.Item>
                    <ListGroup.Item as="li">
                    <span>Trade License:  TRAD/DNCC/048628/2022</span>
                    </ListGroup.Item>
                    <ListGroup.Item as="li">
                    <span>Model Pharmacy License: DC-21000</span>
                    </ListGroup.Item>

                    <ListGroup.Item as="li">
                      <Image
                        src={`https://cdn.osudpotro.com/assets/model-pharmacy.png`}
                        alt="model"
                        width={149}
                        height={30}
                      />
                    </ListGroup.Item>
                  </ListGroup>
                </div>
              </Col>

              <Col
                lg={12}
                md={12}
                sm={12}
                className="sslcommerz-banner text-center"
              >
                <picture className="">
                  <source
                    media="(max-width: 767.98px)"
                    srcSet={`${assetRootUrl}sslCommerz-images-mobile.png`}
                  />
                  <Image
                    loader={imageLoader}
                    src={`${assetRootUrl}sslCommerz-images.png`}
                    placeholder="blur"
                    blurDataURL={`data:image/svg+xml;base64,${toBase64(
                      shimmer(770, 90)
                    )}`}
                    alt="ssl commerze"
                    width={400}
                    height={50}
                    lazy="true"
                  />
                  <div style={underline}></div>
                  <Col>
                    <span className="copy-text">
                      Copyright &copy; {newDate.getFullYear()}{" "}
                      <Blink to="/"> osudpotro. </Blink> All rights reserved.
                    </span>
                  </Col>
                </picture>
              </Col>
            </Row>

            {/* <Row className="copy-right-area">
              
            </Row> */}
          </div>
        </div>
      </footer>

      <StickyChat />
    </>
  );
};

export default Footer;
