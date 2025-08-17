import { useRouter } from 'next/router';
import { useEffect, useState } from "react";
import { Col, Container, Row } from "react-bootstrap";
import Cookies from "universal-cookie";
import Blink from '../components/Blink';
import { RootImgUrl } from "../constants/const";
import { LayoutProvider } from "../context/layoutContext";

const cookies = new Cookies();

const PaymentCancel = () => {
    const [isGuestUser, setIsGuestUser] = useState(false);
    let userType = cookies.get("user_type");
    const router = useRouter();


    useEffect(() => {
        window.scrollTo(0, 0);
        if (userType !== "user") {
            setIsGuestUser(true)
            router.push("/login", "/login")
        }
    }, []);

    return (
        <>
            { !isGuestUser ?
                <LayoutProvider layout="Main">
                    <div className="order-notification-area-section">
                        <Container className="order-notification-area">
                            <Row>
                                <Col className="text-center order-notification not-confirmed">
                                    <div className="order-notification-bg" style={{ backgroundImage: `url(${RootImgUrl}project_assets/errorBg.png)` }}>

                                    </div>
                                        <i className="fa">&#xf05e;</i>
                                    <h2>Payment Canceled</h2>
                                    <span>
                                        Thanks for using osudpotro. unfortunately <br />
                                    Your request has been Canceled
                                </span>
                                    <Blink to="/track-order" >Profile</Blink>
                                </Col>
                            </Row>
                        </Container>
                    </div>
                    <div className="footer-gaph"> </div>
                </LayoutProvider> : <></>
            }
        </>
    );
};


export default PaymentCancel;