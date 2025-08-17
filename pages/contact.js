import Image from 'next/image';
import { useEffect } from "react";
import { Col, Container, Row } from "react-bootstrap";
import MetaDecorator from "../components/MetaDecorator";
import { RootImgUrl } from '../constants/const';
import { LayoutProvider } from "../context/layoutContext";
import { imageLoader, shimmer, toBase64 } from "../helpers/utils";

const ContactUs = () => {

  const seoData = {
    title:`Online Doctor Consultancy : Get Online Doctor Consultancy in Bangladesh | osudpotro`,
    description:`osudpotro is a reliable online pharmacy in Dhaka we provides Online doctor consulting service in Dhaka Bangladesh in affordable price`,
    keywords: `Online Doctor Consulting in Bangladesh, Online Doctor, online medicine home delivery, online Pharmacy in Dhaka`,
    og_url:`/contact-us-for-medicine-home-delivery`,
    og_imageUrl: `${RootImgUrl}project_assets/contact_us.png`
  }

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [])

  return (
    <LayoutProvider layout="Main">
      <MetaDecorator seo = {seoData} />
      <Container className="contact-page-area">
        <Row>
          <Col lg={5} md={5} sm={12} className="align-self-center ">
            <Image loader={imageLoader} src={`${RootImgUrl}project_assets/contact_us.png`} 
            placeholder="blur"
            blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(487, 430))}`}
            alt="Contact Doctor" width={487} height={430} lazy="true"/>
          </Col>
          <Col lg={7} md={7} sm={12} className="align-self-center mt-5">
            <div className="seo-onpageContent container" hidden>
                <h1>Contact Us for Medicine Home Delivery</h1>
                <p>osudpotro is a reliable online pharmacy in Dhaka, Bangladesh. Prescription & OTC medicine and healthcare, baby care, 
                  personal product home delivery service in Dhaka City. Call to online Order.</p>
            </div>
            <p className="contact-info">
              Phone Number : <a className="call-btn" href="tel:09610001122">
                 +8809610-00-11-22
              </a>
            </p>
            <p className="contact-info">
              Email : <a className="call-btn" href="mailto:support@osudpotro.com">
                 support@osudpotro.com
              </a>
            </p>
            <div className="app-support">
              <div className="support-box">
                <a className="support-link" href="tel:09610001122">
                  <i className="fa">&#xf879;</i> Call Support
                </a>
              </div>
              <div className="support-box">
                <a className="support-link" target="_blank" href="https://api.whatsapp.com/send?phone=+8801313980033">
                  <i className="fab">&#xf232;</i> Whats App
                </a>
              </div>
              <div className="support-box">
                <a className="support-link" target="_blank" href="https://messenger.com/t/111780440577586/?messaging_source=source%3Apages%3Amessage_shortlink">
                  <i className="fab"></i> Messenger
                </a>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </LayoutProvider>
  )
}

export default ContactUs
