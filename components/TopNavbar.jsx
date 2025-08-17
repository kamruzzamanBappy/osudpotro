/* eslint-disable prettier/prettier */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable no-return-await */
/* eslint-disable prefer-destructuring */
/* eslint-disable no-param-reassign */
/* eslint-disable no-underscore-dangle */
/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable array-callback-return */
/* eslint-disable react/self-closing-comp */
/* eslint-disable no-shadow */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable no-undef */
/* eslint-disable camelcase */
/* eslint-disable react/no-array-index-key */
/* eslint-disable arrow-body-style */
import { DownOutlined, RightCircleOutlined } from '@ant-design/icons';
import { Divider } from '@material-ui/core';
import { Image, Menu } from 'antd';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Col, Container, Form, Nav, Navbar, Row } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import styled, { css } from 'styled-components';
import Cookies from 'universal-cookie';
import fireApi from '../api';
import { CATEGORY_URLS, RootImgUrl } from '../constants/const';
import { emptyLogState } from '../helpers/functions';
import Blink from './Blink';

const Search = dynamic(() => import('./Search'));

const cookies = new Cookies();

const newItems = [...CATEGORY_URLS].map((item) => {
	if (item?.children?.length > 0) {
		return {
			key: item.path,
			icon: (
				<div className="mr-2">
					<Image width={16} height={16} src={item.icon} alt="menu-image" />
				</div>
			),
			children: [...item.children].map((child) => {
				return {
					key: child.path,

					label: <div className="ml-3">{child.name}</div>,
				};
			}),
			label: item.name,
		};
	}
	// return {
	// 	key: item.path,
	// 	icon: (
	// 		<div className="mr-2">
	// 			<Image width={16} height={16} src={item.icon} alt="menu-image" />
	// 		</div>
	// 	),

	// 	label: item.name,
	// };
});

const rootSubmenuKeys = [];
[...CATEGORY_URLS].forEach((item) => rootSubmenuKeys.push(item.path));
const TopNavbar = ({ dynamic_url, mblMenuState }) => {
	const dispatch = useDispatch();
	const currentUser = useSelector((state) => state.login.currentUser);
	const [, setGreetText] = useState('Login/');
	const [accountUrl, setAccountUrl] = useState('/login');

	const userType = cookies.get('user_type');

	const [userDetails, setUserDetails] = useState(null);
	const [, setUserText] = useState('Register');
	const [activeItem, setActiveItem] = useState(null);

	const router = useRouter();
	const [activeIndex, setActiveIndex] = useState(null);
	const { leftSideMenu, mblBackDrop, setLeftSideMenu, setMblBackDrop } = mblMenuState;

	const getGuestUser = async () => {
		return await fireApi.callApi('users/guest_login').then(async ({ data }) => {
			const token = data.data.token;
			data.data.userType = 'guest_user';
			const expiry = new Date();
			expiry.setDate(expiry.getDate() + 365);
			cookies.set('token', token, { path: '/', expires: expiry });
			cookies.set('user_id', data.data._id, { path: '/', expires: expiry });
			cookies.set('user_type', 'guest_user', { path: '/', expires: expiry });
			dispatch(allActions?.loginActions?.currentUserToStore(data.data));
			return token;
		});
	};

	const handleLogout = async (isReload = true) => {
		await emptyLogState(dispatch);
		await getGuestUser();
		if (isReload) window.location.reload();
	};

	useEffect(() => {
		if (currentUser.userType === 'user') {
			const userImage = currentUser?.image?.length > 0 ? currentUser.image : null;
			setUserDetails({ ...currentUser, image: userImage });
		}
	}, [currentUser]);

	useEffect(() => {
		if (userDetails?._id && userDetails?._id !== 101) {
			if (userType === 'user') {
				const userName = userDetails.name?.length > 0 ? userDetails.name : 'User';
				setGreetText('Hello,');
				setAccountUrl('/profile');
				setUserText(userName);
			}
		}
	}, [userDetails, userType]);

	useEffect(() => {
		setTimeout(() => {
			setMblBackDrop(leftSideMenu);
		}, 200);
	}, [leftSideMenu, setMblBackDrop]);

	const handleSideMenuClick = (item) => {
		setLeftSideMenu((leftSideMenu) => !leftSideMenu);
		router.push(`/${item.path}`);
	};
	const handleMouseHover = (index) => {
		setActiveItem(index);
	};

	const getNavItem = (type) => {
		return CATEGORY_URLS.map((navItem, index) => {
			if (type === 'mobile') {
				return (
					<Nav.Item as="li" key={`s-${index}`} className="mb-2">
						<SideMenuItem
							onClick={(e) => {
								e.stopPropagation();
								console.log(navItem);
								if (!navItem?.children) {
									handleSideMenuClick(navItem);
								} else if (activeIndex === index) {
									setActiveIndex(null);
								} else {
									setActiveIndex(index);
								}
							}}
						>
							<div className="d-flex justify-content-start align-items-center ">
								<div
									style={{
										fontSize: '13px',
										zIndex: 99,
										marginRight: '10px',
										position: 'relative',
									}}
									className="mr-4"
								>
									<Image width={16} height={16} src={navItem.icon} alt="menu-image" />
								</div>
								<div
									className=" d-flex align-items-center justify-content-between w-100 py-1"
									style={{ fontSize: '13px' }}
								>
									<span>{navItem.name.split('_').join(' ')}</span>
									{navItem.children?.length > 0 && (
										<span>
											<RightCircleOutlined
												className={activeIndex === index ? 'rotate' : ''}
												style={{ fontSize: '16px' }}
											/>
										</span>
									)}
								</div>
							</div>
							{navItem.children?.length > 0 && (
								<div
									className={`side-menu ${
										activeIndex === index ? 'menu-item-active' : 'menu-item-de-active'
									} `}
								>
									{navItem.children.map((item, index) => (
										<div
											onClick={(e) => {
												e.stopPropagation();
												router.push(`/${item.path}`);
											}}
											style={{
												fontSize: '12px',
												margin: '0px 0px 14px 0px',
												borderRadius: '2px',
												// border: "1px solid",
											}}
											key={index}
										>
											{item.name}
										</div>
									))}
								</div>
							)}
						</SideMenuItem>
					</Nav.Item>
				);
			}
			if (type === 'web') {
				const dynamicUrl = `/${navItem.path}`;
				return (
					<Nav.Item
						as="li"
						key={`nav_${index}`}
						style={{
							position: 'relative',
							display: 'flex',
							justifyContent: 'center',
							alignItems: 'center',
						}}
						className="mr-4"
						onMouseEnter={() => handleMouseHover(index)}
						onMouseLeave={() => setActiveItem(null)}
					>
						{navItem?.children?.length > 0 ? (
							<div
								style={{
									fontWeight: 500,
								}}
							>
								{navItem.name}
								{navItem?.children?.length > 0 && (
									<>
										<span className="ml-2 ">
											<DownOutlined />
										</span>
										<DropdownItemsWrapper active={index === activeItem}>
											{navItem.children.map((item, idx) => (
												<Link href={`/${item.path}`} key={idx}>
													{item.name}
												</Link>
											))}
										</DropdownItemsWrapper>
									</>
								)}
							</div>
						) : (
							<>
								<Blink to={dynamicUrl} as={`/${navItem.path}`}>
									<span
										style={{
											fontWeight: 600,
										}}
									>
										{navItem.name}
									</span>
								</Blink>
							</>
						)}
					</Nav.Item>
				);
			}
		});
	};

	const [openKeys, setOpenKeys] = useState([]);
	const onOpenChange = (keys) => {
		const latestOpenKey = keys.find((key) => openKeys.indexOf(key) === -1);
		if (latestOpenKey && rootSubmenuKeys.indexOf(latestOpenKey) === -1) {
			setOpenKeys(keys);
		} else {
			setOpenKeys(latestOpenKey ? [latestOpenKey] : []);
		}
	};

	return (
		<>
			<div className="nav-menu-header-cont-higher-width">
				<Container>
					<Row>
						<Col className="px-0">
							<Navbar>
								<Nav
									className="m-auto main-menu-area navbar-nav d-flex justify-content-between"
									as="ul"
								>
									<Nav.Item as="li" className="home-static-menu mr-4" key="home-11">
										<Blink to="/">
											<span
												style={{
													fontWeight: 600,
												}}
											>
												Home
											</span>
										</Blink>
									</Nav.Item>
									{getNavItem('web')}
									<li className="more-menu-btn">
										{/* <span className="nav-txt">
                      More{" "}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        width="18"
                        height="18"
                      >
                        <path d="M11.9997 13.1714L16.9495 8.22168L18.3637 9.63589L11.9997 15.9999L5.63574 9.63589L7.04996 8.22168L11.9997 13.1714Z"></path>
                      </svg>
                    </span> */}

										{/* <ul className="home-dropdown-menu">{getNavItem(8, 12)}</ul> */}
									</li>
								</Nav>
							</Navbar>
						</Col>
					</Row>
				</Container>
			</div>
			<div className="nav-menu-header-cont-smaller-width">
				<Form inline className="top-schBar" onSubmit={(e) => e.preventDefault()}>
					<Search />
				</Form>
			</div>
			<div
				className={`mobile-menu-wrap ${mblBackDrop ? 'active' : ''}`}
				onClick={() => {
					setLeftSideMenu((leftSideMenu) => !leftSideMenu);
				}}
			>
				<ul
					style={{
						marginTop: '0',
						paddingTop: '0',
						overflowY: 'auto',
					}}
					className={`mbl-Menu ${leftSideMenu ? 'active' : ''}`}
				>
					<li
						style={{
							backgroundColor: '#005D6C',
							padding: '2.5rem',
							color: '#ffffff',
							display: 'flex',
							justifyContent: 'space-between',
							alignItems: 'center',
							marginBottom: '20px',
						}}
					>
						{currentUser._id === 101 || !currentUser?._id ? (
							<>
								<div className="d-flex flex-column align-items-end">
									<div> Login/</div>
									<div>
										<h2>Register</h2>
									</div>
								</div>

								<LoginIconWrapper>
									<i className="fa login-icon"></i>
								</LoginIconWrapper>
							</>
						) : (
							<div className=" w-100 text-center d-flex justify-content-center align-items-center">
								{/* <span>{greetText}</span> */}
								{/* <p className="user-name" title={userText}>
                    {currentUser && currentUser._id === 101
                      ? "Register"
                      : userText}
                  </p> */}
								<Blink to={accountUrl}>
									<div className="text-center d-flex justify-content-center align-items-center flex-column">
										<LoginIconWrapper image={currentUser?.image?.length > 0}>
											{currentUser?.image ? (
												<>
													<Image
														className=" login-icon"
														style={{
															width: '100%',
															height: '100%',
														}}
														src={RootImgUrl + currentUser.image}
														alt="dp"
													/>
												</>
											) : (
												<i className="fa login-icon"></i>
											)}
										</LoginIconWrapper>
										{userDetails?.contact_number && (
											<span className="mt-2 phn-no-navbar">{userDetails?.contact_number}</span>
										)}
									</div>
								</Blink>
								{/* {userDetails !== null &&
                  userDetails.image !== "" &&
                  userDetails.image !== undefined &&
                  userDetails.image !== null && (
                    <div
                      className=""
                      style={{
                        backgroundImage: `url(${RootImgUrl}${userDetails.image})`,
                      }}
                    />
                  )} */}
							</div>
						)}
					</li>
					{/* {getNavItem('mobile')} */}
					<li
						onClick={(e) => {
							e.stopPropagation();
						}}
					>
						<Menu
							mode="inline"
							openKeys={openKeys}
							onOpenChange={onOpenChange}
							// style={{
							// 	width: 256,
							// }}

							// expandIcon={<RightCircleOutlined />}
							onClick={(e) => {
								console.log(e.key);
								setLeftSideMenu(false);
								router.push(`/${e.key}`);
							}}
							items={newItems}
						/>
					</li>
					<div className="px-5 my-3">
						<Divider />
					</div>
					<li style={{ fontSize: '13px', marginLeft: '30px' }} className=" d-flex justify-content-start my-4">
						<div className="pr-4">
							<Image src="/assets/navImages/doctor.png" width={16} height={16} />
						</div>
						<Blink to={`/contact-us-for-medicine-home-delivery`}>
								<div>Online Doctor's</div>
						</Blink>
						
					</li>
					<li style={{ fontSize: '13px', marginLeft: '30px' }} className=" d-flex justify-content-start my-4">
						<div className="pr-4">
							<Image src="/assets/navImages/User.png" width={16} height={16} />
						</div>
						<Blink to={accountUrl}>
								<div>My Account</div>
						</Blink>
						
					</li>
					<li style={{ fontSize: '13px', marginLeft: '30px' }} className=" d-flex justify-content-start my-4">
					<div className="pr-3">
							<div
								style={{
									fontSize: '13px',
									zIndex: 99,
									marginRight: '10px',
									position: 'relative',
								}}
								// className="pr-4  "
							>
								<Image width={16} height={16} src="/assets/navImages/order.png" alt="menu-image" />
							</div>
						</div>
						<Blink to="/track-order">
                      		<i className="mat-icon truck-icon"></i>
							<span className="label">
								Track Order
							</span>
                    	</Blink>
						
					</li>
					<li style={{ fontSize: '13px', marginLeft: '30px' }} className=" d-flex justify-content-start my-4">
						<div className="pr-3">
							<div
								style={{
									fontSize: '13px',
									zIndex: 99,
									marginRight: '10px',
									position: 'relative',
								}}
								// className="pr-4  "
							>
								<Image width={16} height={16} src="/assets/navImages/order.png" alt="menu-image" />
							</div>
						</div>
						<div><Blink to="/order-history">Previous Orders</Blink></div>
					</li>
					<li style={{ fontSize: '13px', marginLeft: '30px' }} className=" d-flex justify-content-start my-4">
						<div className="pr-3">
							<div
								style={{
									fontSize: '13px',
									zIndex: 99,
									marginRight: '10px',
									position: 'relative',
								}}
								// className="pr-4  "
							>
								<Image width={16} height={16} src="/assets/navImages/rew.png" alt="menu-image" />
							</div>
						</div>
						<div><Blink to="/osudpotro-reward">Rewards</Blink></div>
					</li>
					<div className="px-5 my-3">
						<Divider />
					</div>
					{currentUser?.sql_user_id && (
						<li
							onClick={handleLogout}
							style={{ fontSize: '13px', marginLeft: '30px' }}
							className=" d-flex justify-content-start my-4"
						>
							<div className="pr-3">
								<div
									style={{
										fontSize: '13px',
										zIndex: 99,
										marginRight: '10px',
										position: 'relative',
									}}
									// className="pr-4  "
								>
									<Image width={16} height={16} src="/assets/navImages/logout.png" alt="menu-image" />
								</div>
							</div>
							<div>
								<a className="nav-link" onClick={() => handleLogout()}>
									Log Out
								</a>
								
							</div>
						</li>
					)}
					<div className="px-5 my-3">
						<Divider />
					</div>
				</ul>
			</div>
		</>
	);
};

export default TopNavbar;

const SideMenuItem = styled.div`
	padding: 3px 16px;
	.side-menu {
		padding-left: 34px;
	}
	.rotate {
		transition: 0.3s;
		transform: rotate(90deg);
	}

	.menu-item-active {
		transition: 0.3s;
		height: auto;
		padding: 4px 8px;
		padding-left: 34px;
		margin-top: 8px;
	}
	.menu-item-de-active {
		transition: 0.3s;
		height: 0;
		overflow: hidden;
		z-index: -1;
	}

	/* border: 1px solid red !important; */
`;
const LoginIconWrapper = styled.div`
	border: 1px solid #ffffff;
	padding: 0.825rem;
	${(props) =>
		props.image &&
		css`
			padding: 0 !important;
		`}
	border-radius: 50%;
	max-width: 50px;
	max-height: 50px;
	display: flex;
	justify-content: center;
	align-items: center;
	overflow: hidden;
`;

const DropdownItemsWrapper = styled.div`
	position: absolute;
	min-width: 175px;
	top: 100%;
	height: auto;
	padding: 0.625rem;
	border: 1px solid #00000043;
	transition: 0.2s;
	display: ${(props) => (props.active ? 'flex' : 'none')};
	flex-direction: column;
	justify-content: flex-start;
	align-items: flex-start;
	background-color: #ffffff;
	z-index: 99;

	a {
		display: inline-block !important;
	}
`;
