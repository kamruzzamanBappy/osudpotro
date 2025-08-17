import Router from 'next/router';
import { useEffect, useState } from "react";
import { Col, Container, Row } from "react-bootstrap";
import Cookies from "universal-cookie";
import Blink from "../components/Blink";
import { RootImgUrl } from "../constants/const";
import { LayoutProvider } from "../context/layoutContext";

const cookies = new Cookies();
const WalletRecharged = () => {
  const [isGuestUser, setIsGuestUser] = useState(false);
  let userType = cookies.get("user_type");

  useEffect(() => {
    window.scrollTo(0, 0);
    if (userType !== "user") {
      setIsGuestUser(true)
      Router.push({
				pathname: '/login',
				query: { from: Router.router.asPath },
			})
    }
  }, []);


  return (
    <>
      { !isGuestUser ?
        <LayoutProvider layout="Main">
          <div className="order-notification-area-section">
            <Container className="order-notification-area">
              <Row>
                <Col className="text-center order-notification confirmed">
                  <div className="order-notification-bg" style={{ backgroundImage: `url(${RootImgUrl}project_assets/successBg.png)` }}>

                  </div>
                  <i className="fa">&#xf058;</i>
                  <h2>Reward Recharged</h2>
                  <span>
                    Thanks for using osudpotro. Your request<br />
                              has been successfull.
                          </span>
                  <Blink to="/osudpotro-reward">Go to Reward</Blink>
                </Col>
              </Row>
            </Container>
          </div>
          <div className="footer-gaph">

          </div>
        </LayoutProvider> : <></>
      }
    </>
  );









};

export default WalletRecharged;



