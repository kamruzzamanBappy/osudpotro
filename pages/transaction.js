import moment from "moment";
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Col, Container, Row, Table } from 'react-bootstrap';
import NumberFormat from 'react-number-format';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';
import Cookies from 'universal-cookie';
import allActions from "../actions";
import fireApi from "../api";
import ProfileNav from "../components/ProfileNav";
import { LayoutProvider } from "../context/layoutContext";
import { checkResponseAndAuthState } from "../helpers/functions";
const cookies = new Cookies();

const TransactionHistory = () => {
	const dispatch = useDispatch();
	const currentUser = useSelector((state) => state.login.currentUser);
	const transactionsFromRedux = useSelector((state) => state.transactionsHistory.transactions) || [];
	const userType = cookies.get("user_type");
	const [isGuestUser, setIsGuestUser] = useState(false);
	const [transactionHitory, setTransactionHistory] = useState([...transactionsFromRedux]);
    const router = useRouter();

	useEffect(() => {
		if (userType !== "user") setIsGuestUser(true);
	}, [userType]);

	useEffect(() => {
        if (currentUser.userType) {
            fetchDataFromServer() 
        }
	}, [currentUser])

	const fetchDataFromServer = () => {
		return fireApi
			.callApiWithToken(
				'wallet/get_wallet',
                {},
				cookies.get("token"),
			    cookies.get("user_id")
			)
			.then((res) => {
				if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
                if(!res.data.status){
                    Swal.fire('Error', res.data.message, 'error')
                    return;
                }
				dispatch(allActions.transactionActions.transactionDetail(res.data.data));
				if (res.data.wallet_amount)
					dispatch(
						allActions.loginActions.currentUserToStore({
							...currentUser,
							wallet_amount: res.data.wallet_amount,
							wallet_gift: res.data.wallet_gift,
						})
					);
				setTransactionHistory(res.data.data);
			});
	};

	return (
		<>
            {isGuestUser ? router.push("/login"): (
                <LayoutProvider layout="Main">          
                    <Container className="profile-pages-content-area-container transection-area-container">
                        <Row>
                            <Col lg={3} md={12} className="profile-pages-content-area-item-nav">
                                <ProfileNav />
                            </Col>
                            <Col lg={9} md={12} className="profile-pages-content-area-item-content">
                                <div className="address-list-cont reward-history">
                                <div className="title-heading ml-0">
                                    <span className="title-heading-small-styles">Reward</span>
                                    History
                                </div>
                                <Container className="transcetion-history-area">
                                    <Row className="profile-history-singel-order-area total-balance-area">
                                        <Col lg={6} xs={6} className="history-singel-title-area align-self-center single-transection text-left">
                                            <span className="product-name">Earned Rewards</span>
                                        </Col>
                                        <Col lg={6} xs={6} className="history-singel-pricing-area align-self-center text-right">
                                                <p className="pro-pricing-number wallaet-number-profile">
                                                    <NumberFormat
                                                        value={currentUser.wallet_amount}
                                                        displayType={'text'}
                                                        thousandSeparator={true}
                                                        prefix={``}
                                                        decimalScale={2}
                                                        fixedDecimalScale={true}
                                                        type="currency"
                                                        renderText={(value) => value}
                                                    />
                                                </p>	
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col className='px-0 px-md-3'>
                                            <Table striped bordered hover>
                                                <thead>
                                                    <tr>
                                                        <th>Data</th>
                                                        <th>Trx ID</th>
                                                        <th>Type</th>
                                                        <th>Points</th>
                                                    </tr>
                                                </thead>
                                                <tbody style={{ fontWeight:500 }}>
                                            
                                                    {transactionHitory && transactionHitory.length ? (
                                                        transactionHitory.map((transaction,index) => (
                                                            <tr>
                                                                <td>{moment.unix(transaction.added_on).format("DD/MM/YY")}</td>
                                                                <td>{transaction.trx_id}</td>
                                                                <td style={{ color: `${transaction.payment_status ? '#005E6A' : 'red'}`,textTransform:'capitalize' }}>{transaction.tag}</td>
                                                                <td style={{ color: `${transaction.amount ? '#005E6A' : 'red'}` }}>
                                                                    <NumberFormat
                                                                        value={`${transaction.amount}`}
                                                                        displayType={'text'}
                                                                        thousandSeparator={true}
                                                                        prefix={``}
                                                                        decimalScale={2}
                                                                        fixedDecimalScale={true}
                                                                        type="currency"
                                                                        renderText={(value) => value}
                                                                    />
                                                                </td>
                                                            </tr>
                                                        ))
                                                    ) : <></> }	
                                                    </tbody>
                                                </Table>
                                            </Col>
                                        </Row>
                                    </Container>
                                </div>
                            </Col>
                        </Row>
                    </Container>	
                </LayoutProvider>
            )}	
		 </>
	);
};

export default TransactionHistory;
















                                          