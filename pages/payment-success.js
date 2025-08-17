import { useRouter } from 'next/router';
import { useEffect, useState } from "react";
import { Col, Container, Row } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import Swal from 'sweetalert2';
import Cookies from "universal-cookie";
import allActions from "../actions";
import fireApi from "../api";
import Blink from '../components/Blink';
import { RootImgUrl } from "../constants/const";
import { LayoutProvider } from "../context/layoutContext";
import { checkResponseAndAuthState } from '../helpers/functions';
const cookies = new Cookies();
const cookieExpireTime = new Date(Date.now() - 2592000);

const PaymentSuccess = ({ query }) => {
    const dispatch = useDispatch();
    const placeOrderData = useSelector((state) => state.placeOrder.placeOrderData)
    const currentUser = useSelector((state) => state.login.currentUser)  
    const [isGuestUser, setIsGuestUser] = useState(false);
    let   userType = cookies.get("user_type");
    const router = useRouter();
    const [fetched,setFetched] = useState(false)

    useEffect(() => {
        window.scrollTo(0, 0);
        if (userType !== "user") {
            setIsGuestUser(true)
            router.push("/login", "/login")
        }
        
    }, []);

    const fetchUserDetails = async () => {
		return await fireApi.callApiWithToken(
			'users/get_detail',{},
			cookies.get('token'),
			cookies.get('user_id')
		)
		.then((res) => {
			if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
            if(!res.data.status){
                Swal.fire('Error', res.data.message, 'error')
                return;
            }
			const updateDetails = {...currentUser, wallet_amount: res.data.data.wallet_amount }
			dispatch(allActions.loginActions.currentUserToStore(updateDetails));
		});
	}

    const fetchDataFromServer  = async () => {
        return await fireApi.callApiWithToken(
            "cart/get", {},
            cookies.get('token'),
			cookies.get('user_id'),
        ).then(async (res) => {
            if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
            if(!res.data.status){
                Swal.fire('Error', res.data.message, 'error')
                return;
            }
            dispatch(allActions.cartActions.emptyCart())
            dispatch(allActions.cartActions.calculateCartTotal(0))
            dispatch(allActions.placeOrderActions.emptyOrderData());
            cookies.remove("tran_id", {
                path: "/",
                expires: cookieExpireTime
            });
        })
    }

    useEffect(() => {
        if(currentUser._id === undefined || currentUser._id === 101 ) return;
        if(!fetched){
            if(query?.diagnostic !== 'true'){
                fetchDataFromServer()
            }else{
                dispatch(allActions.diagnosticActions.emptyCart())
                dispatch(allActions.diagnosticActions.emptyOrderData())
            }
            fetchUserDetails()
        }
        setFetched(true)
    }, [currentUser]);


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
                                    <h2>Order Confirmed</h2>
                                    <span>
                                        Thanks for using osudpotro. Your request<br />
                                        has been successfully placed.
                                    </span>
                                    <Blink to={`/track-order?activeTab=${query?.diagnostic !== 'true'? 1 : 2}`} >Track your order</Blink>
                                </Col>
                            </Row>
                        </Container>
                    </div>
                    <div className="footer-gaph"></div>
                </LayoutProvider> : <></>
            }
        </>
    );
};

PaymentSuccess.getInitialProps = async ({ store, query, req, res }) => {
    return { query }
};

export default PaymentSuccess;



