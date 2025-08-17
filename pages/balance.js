import Router from 'next/router';
import { useEffect, useState } from 'react';
import { Button, Col, Container, Modal, Row } from 'react-bootstrap';
import NumberFormat from 'react-number-format';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';
import Cookies from 'universal-cookie';
import allActions from '../actions';
import fireApi from '../api';
import pocketTotal from '../assets/images/pocket-total.png';
import Blink from '../components/Blink';
import ProfileNav from '../components/ProfileNav';
import { LayoutProvider } from "../context/layoutContext";
import { checkResponseAndAuthState } from '../helpers/functions';

const cookies = new Cookies();

const Balance = () => {
	const dispatch = useDispatch();
	const currentUser = useSelector((state) => state.login.currentUser);
	const [isGuestUser, setIsGuestUser] = useState(false);
	const userType = cookies.get("user_type");
	const [show, setShow] = useState(false);
	const [amount,setAmount] = useState(0);
	

	useEffect(() => {
		window.scrollTo(0, 0)

		if (currentUser.userType) {
			if (currentUser.userType !== "user") {
				setIsGuestUser(true)
				Router.push({
					pathname: '/login',
					query: { from: Router.router.asPath },
				})
			}
		}
	}, [currentUser])
	
	const fetchDataFromServer = () => {
		return fireApi.callApiWithToken(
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
	};
	
	const makePayment = async () => {
		const timestamp = new Date().getTime();
		const params = {
			amount: parseFloat(amount).toFixed(2),
			trx_id: "OPWA" + timestamp,
			payment_status:'true',
		};
		return await fireApi.callApiWithToken(
			"wallet/add_money_web",
			params,
			cookies.get("token"),
			cookies.get("user_id")
		).then((res) => {
			if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
			if(!res.data.status){
                Swal.fire('Error', res.data.message, 'error')
                return;
            }
			window.location.replace(res.data.gatewayPageUrl)
		});
	};

	return (
		<>
		  { !isGuestUser ?
		  <>
			<LayoutProvider layout="Main">
				<Container className="profile-pages-content-area-container profile-wallet-content-container">
					<Row>
						<Col lg={3} md={12} className="profile-pages-content-area-item-nav">
							<ProfileNav />
						</Col>
						<Col lg={9} md={12} className="profile-pages-content-area-item-content">
							<div className="address-list-cont">
							<div className="title-heading">
								<span className="title-heading-small-styles">osudpotro</span>
								Reward
							</div>
							<Container className="wallet-area">
								<Row className="profile-history-singel-order-area total-balance-area pb-0">
									<Col xl={2} lg={2} md={2} sm={12} xs={12} className="history-singel-medical-img-area balance-area-styles align-self-center">
										<img src={pocketTotal} alt="Pocket Total"/>
									</Col>
									<Col xl={6} lg={6} md={6} sm={12} xs={12} className="history-singel-title-area align-self-center">
										<span className="product-name">Total Balance</span>
									</Col>
									<Col xl={4} lg={4} md={4} sm={12} xs={12} className="history-singel-pricing-area align-self-center">
										<p className="pro-pricing-number wallaet-number-profile">
											<NumberFormat
												value={currentUser.wallet_amount}
												displayType={'text'}
												thousandSeparator={true}
												prefix={`৳`}
												decimalScale={2}
												fixedDecimalScale={true}
												type="currency"
												renderText={(value) => value}
											/>
										</p>
									</Col>
								</Row>

								<hr/>
																	
								<Row className="profile-history-singel-order-area total-balance-area pt-0">
									<Col xl={2} lg={2} md={2} sm={12} xs={12} className="history-singel-medical-img-area balance-area-styles align-self-center">
										<img src={pocketTotal} alt="Total Balance"/>
									</Col>
									<Col xl={6} lg={6} md={6} sm={12} xs={12} className="history-singel-title-area align-self-center">
										<span className="product-name">Reward bonus</span>
										<p>You can spend this bonus after purchasing 1000 BDT</p>
									</Col>
									<Col xl={4} lg={4} md={4} sm={12} xs={12} className="history-singel-pricing-area align-self-center">
										<p className="pro-pricing-number wallaet-number-profile">
											<NumberFormat
												value={currentUser.wallet_gift}
												displayType={'text'}
												thousandSeparator={true}
												prefix={`৳`}
												decimalScale={2}
												fixedDecimalScale={true}
												type="currency"
												renderText={(value) => value}
											/>
										</p>
									</Col>
								</Row>


								<Row className="wallet-btn-action">
									<Col lg={12} sm={12}>
									<button className="add-address-button" onClick={() => setShow(true)}>
										Add Money
									</button>
									<button className="add-address-button">
									<Blink to="/transaction">View History</Blink>
									</button>
									</Col>
								</Row>
								<Row>
									<Col lg={12} sm={12} className="ousud-potro-details">
										<h2>What is osudpotro Cash?</h2>
										<p>osudpotro Reward is a digital point that you can use for your transaction at osudpotro. You can add credit to your reward &amp; spend buying medicine only from osudpotro. Whenever you will receive cashback from osudpotro that will automatically be added to your reward.</p>
									</Col>
								</Row>
							</Container>
						</div>
					</Col>
					</Row>
				</Container>
					
				<Modal show={show} keyboard={true} onHide={() => setShow(false)}  size="xs" centered className="wallet-modal">
					<Modal.Header closeButton>
						<Modal.Title>Add Reward Point</Modal.Title>
					</Modal.Header>
					<Modal.Body className="addmoneyModalBody">
						<input
							type="number"
							name="name"
							value={amount}
							className="addmoneyinput"
							placeholder="Enter Ammount"
							onChange={(e) => setAmount(e.target.value)}
						/>
					</Modal.Body>
					<Modal.Footer>
						<Button
							onClick={makePayment}
							className="add-address-modal-footer-button"
							variant="secondary"
						>
								Add Reward
						</Button>
					</Modal.Footer>
				</Modal>
			</LayoutProvider></> : <></>
		}
		</>
	);
};

export default Balance;
