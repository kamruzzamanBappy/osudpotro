import Router from 'next/router';
import { useEffect, useState } from 'react';
import { Button, Col, Container, Modal, Row } from 'react-bootstrap';
import NumberFormat from 'react-number-format';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';
import Cookies from 'universal-cookie';
import allActions from "../actions";
import fireApi from "../api";
import Blink from "../components/Blink";
import ProfileNav from "../components/ProfileNav";
import { RootImgUrl } from '../constants/const';
import { LayoutProvider } from "../context/layoutContext";
import { checkResponseAndAuthState, emptyLogState, parseCookies } from '../helpers/functions';
const cookies = new Cookies();


const fetchDataFromServer = (dispatch,currentUser,authData) => {
	return fireApi.callApiWithToken(
		'users/get_detail',
		{},
		authData.token,
		authData._id,
	)
	.then((res) => {
		
		if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
		const updateDetails = { ...currentUser, wallet_amount: res.data.data.wallet_amount,wallet_gift: res.data.data.wallet_gift }
		dispatch(allActions.loginActions.currentUserToStore(updateDetails))
	})
}

const Balance = () => {
	const dispatch = useDispatch();
	const currentUser = useSelector((state) => state.login.currentUser);
	const [isGuestUser, setIsGuestUser] = useState(false);
	const [show, setShow] = useState(false)
	const [amount, setAmount] = useState(0)
	const [walletError,setWalletError] = useState("")



	useEffect(() => {
		window.scrollTo(0, 0)
		const user_type_cookie = cookies.get("user_type");
		if (user_type_cookie !== "user") {
			emptyLogState(dispatch)
			setIsGuestUser(true)
			Router.push({
				pathname: '/login',
				query: { from: Router.router.asPath },
			})
		}
	}, [])

	const fetchDataFromServer = () => {
		return fireApi.callApiWithToken(
			'users/get_detail',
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
			const updateDetails = { ...currentUser, wallet_amount: res.data.data.wallet_amount,wallet_gift: res.data.data.wallet_gift }
			dispatch(allActions.loginActions.currentUserToStore(updateDetails))
		})
	}

	const makePayment = async () => {
		await fireApi
		.callApiWithToken(
			"users/get_tran_id",
			{ tran_type: 'wallet' },
			cookies.get("token"),
			cookies.get("user_id")
		)
		.then((res) => {
			if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
			if(!res.data.status){
                Swal.fire('Error', res.data.message, 'error')
                return;
            }
			let trxId = res.data.data.tran_id;

			const params = {
				amount: parseFloat(amount).toFixed(2),
				trx_id: trxId,
				payment_status: 'true'
			};

			fireApi.callApiWithToken(
				"wallet/add_money_web",
				params,
				cookies.get("token"),
				cookies.get("user_id")
			).then((res) => {
				if(!checkResponseAndAuthState(res,dispatch,currentUser)) {
					setWalletError(res.data.message) 
					if(!res.data.status){
						Swal.fire('Error', res.data.message, 'error')
						return;
					}
					return;
				};
				window.location.replace(res.data.data.gatewayPageUrl)
			})
		})
	}

	return (
		<>
			{ !isGuestUser ?
				<LayoutProvider layout="Main">
					<Container className="profile-pages-content-area-container profile-wallet-content-container">
						<Row>
							<Col lg={3} md={12} className="profile-pages-content-area-item-nav">
								<ProfileNav />
							</Col>
							<Col lg={9} md={12} className="profile-pages-content-area-item-content">
								<div className="address-list-cont">
									<div className="title-heading">
										<span className="title-heading-small-styles"></span>Rewards
								</div>
									<Container className="wallet-area">
										<Row className="profile-history-singel-order-area total-balance-area pb-0">
											<Col xl={2} lg={2} md={2} sm={12} xs={12} className="history-singel-medical-img-area balance-area-styles align-self-center">
												<img src={`${RootImgUrl}project_assets/pocket-total.png`}/>
											</Col>
											<Col xl={6} lg={6} md={6} sm={8} xs={8} className="history-singel-title-area align-self-center">
												<span className="product-name">Earned Rewards</span>
											</Col>
											<Col xl={4} lg={4} md={4} sm={4} xs={4} className="history-singel-pricing-area align-self-center">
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

										<hr />

										<Row className="profile-history-singel-order-area total-balance-area pt-0">
											<Col xl={2} lg={2} md={2} sm={12} xs={12} className="history-singel-medical-img-area balance-area-styles align-self-center">
												<img src={`${RootImgUrl}project_assets/pocket-total.png`} />
											</Col>
											<Col xl={6} lg={6} md={6} sm={8} xs={8} className="history-singel-title-area align-self-center">
												<span className="product-name">Bonus Rewards</span>
												<p>You can spend this bonus after purchasing 1000 BDT</p>
											</Col>
											<Col xl={4} lg={4} md={4} sm={4} xs={4} className="history-singel-pricing-area align-self-center">
												<p className="pro-pricing-number wallaet-number-profile">
													<NumberFormat
														value={currentUser.wallet_gift}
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


										<Row className="wallet-btn-action">
											<Col lg={12} sm={12}>
												<button className="add-address-button d-none" onClick={() => setShow(true)}>
													Add Reward
												</button>
												<Blink to="/transaction" className="add-address-button" style={{width:210}}>View History</Blink>
												<p className="warning-txt"> *** যেকোনো উৎস থেকে ক্রেডিট করা রিওয়ার্ডস পয়েন্ট শুধুমাত্র ওষুধ এবং অন্যান্য পণ্য কেনার জন্য ব্যবহার করতে পারবেন।</p>
											</Col>
										</Row>
										<Row>
											<Col lg={12} sm={12} className="ousud-potro-details">
												<h2>What is osudpotro Rewards?</h2>
												<p>These are digital points that you can use for your transaction at osudpotro. You will be given ৳50 as Bonus Rewards when you register with us for the first time . Whenever you will receive cashback from osudpotro that will automatically be added to your reward balance.</p>
											</Col>
										</Row>
									</Container>
								</div>
							</Col>
						</Row>
					</Container>

					<Modal show={show} keyboard={true} onHide={() => setShow(false)} size="xs" centered className="wallet-modal">
						<Modal.Header closeButton>
							<Modal.Title>Add Reward Points</Modal.Title>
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
							{walletError !== "" && <p className="text-danger mt-2">{walletError}</p> }
						</Modal.Body>
						<Modal.Footer>
							<Button
								onClick={makePayment}
								className="add-address-modal-footer-button"
								variant="secondary"
							>
								Add Reward
							</Button>
							<p className="reward-txt en">N.B: After Credited the Rewards Point from any sources, you can use this balance ONLY for purchasing the medicines and other products.</p>
							<p className="reward-txt bn">বিঃদ্রঃ যেকোনো উৎস থেকে ক্রেডিট করা রিওয়ার্ডস পয়েন্ট শুধুমাত্র ওষুধ এবং অন্যান্য পণ্য কেনার জন্য ব্যবহার করতে পারবেন।</p>
						</Modal.Footer>
					</Modal>
				</LayoutProvider>
				: <></>
			}
		</>
	);
};

Balance.getInitialProps = async ({ req, store }) => {

	const {login} = store.getState()
	const currentUser = login.currentUser
	const dispatch = store.dispatch

	const authData = {
		token: cookies.get("token"),
		_id: cookies.get("user_id"),
	}
	if(!!req){
		const cookieItems = parseCookies(req)
		if(!!cookieItems.token){
		  authData.token = cookieItems.token
		  if(cookieItems.user_type === 'guest_user'){
			authData._id = 101
		  }else{
			authData._id = cookieItems.user_id
		  }
		}
	}
	if(authData.token === undefined){
		const user = await fireApi
		.callApi("users/guest_login")
		.then( async ({ data }) => {
		store.dispatch(allActions.loginActions.currentUserToStore({...data.data,userType:"guest_user"}))
		return data.data;
		})
		const { login } = store.getState()
		authData.token = login.currentUser.token
		authData._id = 101
	}

	
	fetchDataFromServer(dispatch,currentUser,authData)
	return {}
};

export default Balance;
