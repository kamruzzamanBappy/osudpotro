import { useEffect } from "react";
import { Col, Container, Row } from "react-bootstrap";
import Blink from "../components/Blink";
import FooterContent from "../components/FooterContent";
import MetaDecorator from "../components/MetaDecorator";
import { LayoutProvider } from "../context/layoutContext";
const About = () => {
  
  const seoData = {
    title:`About osudpotro | osudpotro`,
    description:`osudpotro provides the best pharmacy solution online. We are focused on getting you the healthcare support &amp; help you need so that you can enjoy your best health. Find your required medications at osudpotro.`,
    keywords: `About osudpotro, Best selling Medicines, Best selling Products, Online Pharmacy, Delivery Services, On Call Doctor, e-Diagnosis, Quality Service`,
    og_url:`/about-us`,
  }

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <LayoutProvider layout="Main">
      <MetaDecorator seo = {seoData} />
      <Container className="footer-related-page-area" style={{paddingBottom:15}}>
        <Row>
          <Col>
            <h1 className="page-title">About osudpotro</h1>
            <h3 className="page-subtitles-bold">
              Welcome to <Blink to="/" style={{textTransform:'lowercase',color:'#212529'}}>osudpotro.com</Blink>
            </h3>

            <p>
            osudpotro provides the best pharmacy solution online. We are focused on getting you the healthcare support &amp; help you need so that you can enjoy your best health. Find your required medications at osudpotro.
            </p>
          </Col>
        </Row>
      </Container>
      <FooterContent page={true}/>
    </LayoutProvider>
  );
};

export default About;
