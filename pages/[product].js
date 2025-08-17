import { find, findIndex, map, pick } from 'lodash';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Col, Container, Row } from 'react-bootstrap';
import Swiper from 'react-id-swiper';
import NumberFormat from 'react-number-format';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';
import Cookies from 'universal-cookie';
import allActions from '../actions';
import fireApi from '../api';
import Blink from '../components/Blink';
import MetaDecorator from '../components/MetaDecorator';
import ProductPlaceholder from '../components/ProductPlaceholder';
import SignInModal from '../components/SignInModal';
import When from '../components/When';
import ReactImageZoom from '../components/react-image-zoom';
import { RootImgUrl } from '../constants/const';
import { LayoutProvider } from '../context/layoutContext';
import { checkResponseAndAuthState, getBaseUrl, parseCookies } from '../helpers/functions';
import NotFound from './not-found';

const CallForPrice = dynamic(() => import('../components/CallForPrice'));
const AlterBrands = dynamic(() => import('../components/AlterBrands'));
const Variation = dynamic(() => import('../components/Variation'));
const ProductDisclaimer = dynamic(() => import('../components/ProductDisclaimer'));
const ToastAlert = dynamic(() => import('../components/ToastAlert'));
const cookies = new Cookies();
const product_cookie_info = cookies.get('required_prescription_id');

const fetchdataFromServer = async (apiData, authData, dispatch) => {
	if (!apiData.name) return;
	const productData = await fireApi
		.callApiWithToken(
			apiData.name,
			apiData.params,
			authData.token,
			authData._id,
			dispatch,
			'get'
		)
		.then((res) => {
			if (!res || !res.data) return;

			return res.data;
		});

	return await productData;
};

const ProductDetails = (props) => {
	const { productData, seoObj, loading } = props;
	const dispatch = useDispatch();
	const currentUser = useSelector((state) => state.login.currentUser);
	const currentCart = useSelector((state) => state.cart);
	const cartTotal = useSelector((state) => state.cart.cartTotal);
	const swipperParams = { slidesPerView: 3, spaceBetween: 10, pagination: false };

	const [alias, setAlias] = useState(props.alias || '');
	const [showSignInModal, setShowSignInModal] = useState(false);
	const [prescriptionRequired, setPrescriptionRequired] = useState(false);
	const [isWarningShowed, setIsWarningShowed] = useState(false);
	const [pageQuery, setPageQuery] = useState('');
	const [imageField, setImageField] = useState();
	const [productDetail, setProductDetail] = useState(productData || null);
	const [inventory, setInventory] = useState([]);
	const [cartInventory, setCartInventory] = useState([]);
	const [activeIndex, setActiveIndex] = useState(0);
	const [clickedOn, setClickedOn] = useState('p');
	const [productDiscount, setProductDiscount] = useState(0);
	const [seoData, setSeoData] = useState(seoObj || null);
	const [altBrands, setAltBrands] = useState(productData?.alternative_items || []);
	const [relatedItems, setRelatedItems] = useState(productData?.related_items || []);
	const [showRelatedItems, setShowRelatedItems] = useState(false);
	const [activeTab, setActiveTab] = useState(1);
	const [buttonLoading, setButtonLoading] = useState(false);
	const [moreText, setMoreText] = useState(false);
	const [isLoggedIn, setLoggedIn] = useState(false);
	const [itemData, setItemData] = useState([]);
	const [cartButtonActive, setCartButtonActive] = useState(false);
	const [showAlert, setShowAlert] = useState(false);
	const [alertMessage, setAlertMessage] = useState('Prescription is required for this medicine');
	const [addedToCart, setAddedToCart] = useState(false);
	const mounted = useRef(true);
	const [isLoading, setLoading] = useState(true);

	const router = useRouter();

	if (props.errorStatus) {
		return <NotFound />;
	}

	useEffect(() => {
		window.scrollTo(0, 0);
		if (productData) {
			setInventory(productData.inventory);
			setProductDiscount(productData.discount);
			setShowRelatedItems(
				(!!productData.alternative_items && productData.alternative_items.length > 0) ||
					(!!productData.related_items && productData.related_items.length > 0) ||
					(!!productData.related_products && productData.related_products.length > 0)
			);

			setItemData(
				map(productData.inventory, (item) => {
					const { capacity, item_variation_option_id, qty, variation_option_id } = item;
					return { capacity, item_variation_option_id, qty, variation_option_id };
				})
			);
		}
		if (props.loading) {
			setLoading(false);
		}
	}, [productData, props.loading]);

	useEffect(() => {
		setLoggedIn(currentUser && currentUser._id !== 101);
	}, [currentUser]);

	useEffect(() => {
		if (currentUser._id !== undefined && product_cookie_info && productDetail !== null) {
			setIsWarningShowed(
				product_cookie_info.user_id === currentUser._id &&
					product_cookie_info.id === productDetail._id
			);
		}
	}, [currentUser, productDetail]);

	useEffect(() => {
		if (currentCart && currentCart.cartData && !!productDetail) {
			const cartInv = find(currentCart.cartData, (cd) => cd.item_id == productDetail._id);
			if (cartInv) setCartInventory(cartInv.item_data);
		}
	}, [currentCart, productDetail]);

	useEffect(() => {
		if (props.router.query.product !== undefined) {
			setPageQuery(props.router.query.product);
		}
	}, [props]);

	useEffect(() => {
		if (pageQuery !== '') {
			setAlias(pageQuery);

			if (!props.loading) setLoading(true);
		}
	}, [pageQuery, props.loading]);

	useEffect(() => {
		if (pageQuery !== '' && currentUser?._id !== 101) {
			const itemTobeCart = cookies.get('itemTobeCart');
			if (itemTobeCart) {
				const { productDetail, itemData } = itemTobeCart;
				addToCart(productDetail, itemData);
				cookies.remove('itemTobeCart', { path: '/' });
			}
		}
	}, [pageQuery, currentUser, addToCart]);

	useEffect(() => {
		if (currentUser.token === undefined || alias === '') return;
		const apiData = { name: `item/get_by_alias`, params: { alias } };
		const authData = {
			token: cookies.get('token'),
			_id: cookies.get('user_id'),
		};

		const productDetailsData = fetchdataFromServer(apiData, authData, dispatch);
		productDetailsData.then((response) => {
			setAddedToCart(false);

			const {
				discount,
				alternative_items,
				related_items,
				related_products,
				is_prescription_required,
			} = response.data;
			setProductDetail(response.data);
			setInventory(response.data.inventory);
			setItemData(
				map(response.data.inventory, (item) => {
					const { capacity, item_variation_option_id, qty, variation_option_id } = item;
					return { capacity, item_variation_option_id, qty, variation_option_id };
				})
			);
			if (find(response.data.inventory, (item) => item.qty > 0) !== undefined) {
				setAddedToCart(true);
			}
			setProductDiscount(discount);
			setAltBrands(alternative_items || []);
			setRelatedItems(related_items || []);
			setShowRelatedItems(
				(!!alternative_items && alternative_items.length > 0) ||
					(!!related_items && related_items.length > 0) ||
					(!!related_products && related_products.length > 0)
			);
			setPrescriptionRequired(is_prescription_required === 1);
			setLoading(false);
		});
	}, [alias, currentUser, dispatch]);

	useEffect(() => {
		if (productDetail !== null) {
			let hostUrl = '';
			if (typeof window !== undefined) {
				hostUrl = window.location.origin;
			}
			setSeoData({
				title:
					productDetail.seo_title || productDetail.item_name || productDetail.item_name,
				description: productDetail.seo_description || productDetail.seo_title || '',
				keywords: productDetail.seo_keywords,
				og_url: `${hostUrl}/${alias}`,
				og_imageUrl: `${RootImgUrl}${productDetail.images[0].img}`,
			});
		}
		if (productDetail !== null && productDetail.images && productDetail.images.length) {
			setImageField(productDetail.images[0].img);
		}
	}, [alias, productDetail]);

	useEffect(() => {
		if (itemData.length > 0) {
			const isActive = find(itemData, (item) => item.qty > 0);
			setCartButtonActive(!!isActive);
		}
	}, [itemData]);

	const getCartDataFromServer = async () =>
		await fireApi
			.callApiWithToken(
				'cart/get',
				{},
				cookies.get('token'),
				cookies.get('user_id'),
				dispatch
			)
			.then(async (res) => {
				if (!checkResponseAndAuthState(res, dispatch)) return;
				if (!res.data.status) {
					Swal.fire('Error', res.data.message, 'error');
					return;
				}
				await dispatch(allActions.cartActions.cart(res.data.data));
			});

	const loadImageToMainCont = (img) => setImageField(img);

	const getProductDescription = (detail) => {
		if (detail.item_desc) return detail.item_desc;
	};

	const addToCart = useCallback((productDetail, itemData) => {
		if (productDetail.is_prescription_required) {
			const currDate = new Date();
			currDate.setDate(currDate.getDate() + 1);
			const prescriptionsId = cookies.get('prescriptionIds');
			let alertArr = prescriptionsId || [];

			if (alertArr.indexOf(productDetail._id) === -1) {
				alertArr = [...alertArr, productDetail._id];
				cookies.set('prescriptionIds', alertArr, { path: '/', expires: currDate });
				setAlertMessage('Prescription is required for this medicine');
				setShowAlert(true);
			}
		}

		return fireApi
			.callApiWithToken(
				'cart/add',
				{
					item_data: JSON.stringify(itemData),
					item_id: productDetail._id,
					item_type: productDetail.item_type,
				},
				cookies.get('token'),
				cookies.get('user_id'),
				dispatch
			)
			.then((res) => {
				const tempArray = [...inventory];
				if (!res.data.status) {
					tempArray[activeIndex] = {
						...inventory[activeIndex],
						qty: 0,
						qty_in_pcs: 0,
					};
					setInventory(tempArray);
					setButtonLoading(false);
					Swal.fire('Error', res.data.message, 'error');
				} else if (res.data && res.data.data) {
					const { total, cart_count, delievery_fee, delievery_fee_message, discount } =
						res.data.data;
					const newCartTotal = {
						sub_total: cart_count,
						delievery_fee,
						discount,
						cartTotal: total,
						delivery_fee_msg: delievery_fee_message,
					};
					dispatch(allActions.cartActions.calculateCartTotal(newCartTotal));
					const newInventory = map(tempArray, (item, index) => ({
						...item,
						qty: itemData[index].qty,
					}));
					setInventory(newInventory);
					setButtonLoading(false);
					setAddedToCart(true);
					getCartDataFromServer();
				}
			});
	});

	const handleAddToCart = () => {
		if (!currentUser || currentUser._id === 101) {
			setShowSignInModal(true);
			return;
		}
		if (!productDetail.is_available) {
			setAlertMessage(`This ${productDetail.item_type} is not available right now.`);
			setShowAlert(true);
			return;
		}
		setButtonLoading(true);
		addToCart(productDetail, itemData);
	};

	const handleVariationData = (data) => {
		const foundIndex = findIndex(
			itemData,
			(item) => item.item_variation_option_id === data.item_variation_option_id
		);
		if (foundIndex !== -1) {
			const tempArray = [...itemData];
			if (inventory[foundIndex].qty !== 0) {
				if (inventory[foundIndex].qty !== data.qty) {
					setAddedToCart(false);
				} else {
					setAddedToCart(true);
				}
			} else if (data.qty !== 0) {
				setAddedToCart(false);
			} else if (inventory[foundIndex].qty !== data.qty) {
				setAddedToCart(false);
			}
			tempArray[foundIndex] = { ...itemData[foundIndex], qty: data.qty };
			setItemData(tempArray);
		} else {
			setItemData([...itemData, data]);
		}
	};

	return (
		<LayoutProvider layout="Main" dynamicUrl="/:product">
			<When condition={!!seoData}>
				<MetaDecorator seo={seoData} />
			</When>
			<div className="product-detail-cont">
				<Container className="product-details-inner-page">
					{isLoading && <ProductPlaceholder />}

					{!isLoading && (
						<>
							{!productDetail.is_available && (
								<p className="not-available top-alert d-block d-sm-none">
									{' '}
									This {productDetail.item_type} is not available right now.
								</p>
							)}
							<Row>
								<Col>
									<ul className="detail-tabs d-flex d-sm-none">
										<li
											className={activeTab === 1 ? 'active' : ''}
											onClick={() => setActiveTab(1)}
										>
											Overview
										</li>
										<li
											className={activeTab === 2 ? 'active' : ''}
											onClick={() => setActiveTab(2)}
										>
											Details
										</li>
									</ul>
								</Col>
							</Row>
							<When condition={activeTab === 1}>
								<>
									<Row>
										<Col lg={4} className="product-image-details-inner-page">
											<div className="product-image-cont-compo">
												<When
													condition={
														productDiscount > 0 &&
														!productDetail.is_showcasing
													}
												>
													<div className="discount-percent">
														{String(productDiscount).substr(0, 4)}%
													</div>
												</When>
												<When condition={imageField}>
													<ReactImageZoom
														{...{
															width: 400,
															zoomWidth: 800,
															alt:
																(productDetail &&
																	`${productDetail.item_name} ${productDetail.sku_type}`) ||
																'',
															img: `${RootImgUrl}${imageField}`,
															zoomPosition: 'original',
															scale: 1,
														}}
													/>
												</When>
											</div>
											<div className="notice-card1">
												<p>
													<Image
														src={`${RootImgUrl}assets/maps.webp`}
														alt="bdmnaps"
														className=""
														width={15}
														height={15}
														lazy="true"
													/>{' '}
													Delivery service is available all over
													<strong> Bangladesh.</strong>
												</p>
												<p>
													<Image
														src={`${RootImgUrl}assets/phones.webp`}
														alt="bdmnaps"
														className=""
														width={15}
														height={15}
														lazy="true"
													/>{' '}
													For <strong>urgent delivery</strong> service,
													Please contact us.
												</p>
											</div>
											<div className="image-swipper-cont">
												<Swiper {...swipperParams}>
													{!!productDetail &&
														productDetail.images &&
														productDetail.images.map(
															(singleImg, imgIndex) => (
																<div
																	key={imgIndex}
																	className="image-swipper"
																	onClick={() =>
																		loadImageToMainCont(
																			singleImg.img
																		)
																	}
																>
																	<img
																		src={`${RootImgUrl}${singleImg.img}`}
																	/>
																</div>
															)
														)}
													)}
												</Swiper>
											</div>
										</Col>

										{!!productDetail && (
											<Col
												lg={8}
												className="product-info-cont-compo product-details-details-inner-page"
											>
												<Row>
													<Col lg={9}>
														<h1 className="product-info-heading-compo">
															{productDetail.item_name || ''}
															<span
																className="sku"
																title={productDetail.sku_type || ''}
															>
																{productDetail.sku_type || ''}
															</span>
														</h1>
														<When
															condition={
																!!productDetail.generic_name &&
																productDetail.generic_name.length >
																	0 &&
																productDetail.item_type_id !== 2
															}
														>
															<div className="generes-wrap">
																<p className="generes ml-0">
																	<strong>Generics:</strong>
																	<Blink
																		to={`/generics/${productDetail.generic_alias}`}
																	>
																		{productDetail.generic_name.map(
																			(gener, index) => (
																				<span key={index}>
																					{gener}
																				</span>
																			)
																		)}
																	</Blink>
																</p>
															</div>
														</When>
														<p className="menufacturer">
															<Blink
																to={`/manufacturer/${productDetail.manufacturers_alias}`}
															>
																{productDetail.manufacturers}{' '}
															</Blink>
														</p>
														{!productDetail.is_showcasing ? (
															<label className="product-price-info product-price ">
																{inventory &&
																	inventory[activeIndex] && (
																		<>
																			<span className="price-label">
																				Best Price*{' '}
																			</span>
																			<label className="price">
																				<NumberFormat
																					value={
																						inventory[
																							activeIndex
																						].price
																					}
																					displayType="text"
																					thousandSeparator
																					prefix="৳"
																					decimalScale={2}
																					fixedDecimalScale
																					type="currency"
																					renderText={(
																						value
																					) => value}
																				/>
																			</label>

																			{productDetail.discount >
																				0 && (
																				<span className="regular-price">
																					<NumberFormat
																						value={
																							inventory[
																								activeIndex
																							]
																								.regular_price
																						}
																						displayType="text"
																						thousandSeparator
																						prefix="৳"
																						decimalScale={
																							2
																						}
																						fixedDecimalScale
																						type="currency"
																						renderText={(
																							value
																						) => value}
																					/>
																				</span>
																			)}
																		</>
																	)}
															</label>
														) : (
															<></>
														)}
														{productDetail.is_showcasing ? (
															<CallForPrice />
														) : (
															<></>
														)}
														{!productDetail.is_available && (
															<p className="not-available d-sm-flex d-none">
																{' '}
																This {productDetail.item_type} is
																not available right now.
															</p>
														)}
													</Col>
													<Col lg={3} className="position-static">
														{!!productDetail.item_desc_pdf &&
															productDetail.item_desc_pdf.length >
																0 &&
															productDetail.item_desc_pdf[0].pdf !==
																'' && (
																<a
																	href={`${RootImgUrl}${productDetail.item_desc_pdf[0].pdf}`}
																	className="details-link ml-auto"
																	target="_blank"
																	rel="noreferrer"
																>
																	Leaflet{' '}
																	<i className="fa ml-2">
																		&#xf1c1;
																	</i>
																</a>
															)}

														{!!productDetail.comes_under &&
															productDetail.comes_under ===
																'prescribed' && (
																<label
																	className={`prescription-tag ml-0 ml-md-auto mr-auto mr-md-0 ${
																		productDetail.is_showcasing
																			? 'cfp'
																			: ''
																	}`}
																>
																	Prescription Required{' '}
																	<i className="fa ml-2">
																		&#xf572;
																	</i>
																</label>
															)}

														{/* {productDetail.is_available ?       
                          
                            productDetail.available_stock_qty_in_pc  > 0 ?
                            <label className={`avail ml-0 ml-md-auto mr-auto mr-md-0 `} >
                            Available 
                            </label> :  <label className={`avail ml-0 ml-md-auto mr-auto mr-md-0 green`} >
                            Arrangeable 
                            </label>
                           : <></>
                          } */}
													</Col>
												</Row>
												<div style={{ marginTop: '30px' }}>
													{!!inventory &&
														map(inventory, (item, index) => (
															<Variation
																key={item.item_variation_option_id}
																product={productDetail}
																inventory={inventory}
																item={item}
																idx={index}
																activeIdx={activeIndex}
																setActiveIdx={setActiveIndex}
																handleVariationData={
																	handleVariationData
																}
															/>
														))}
													<Row className="mt-3">
														<Col xs={12} md={8}>
															<div className="prod-control-buttons d-flex justify-content-between">
																<button
																	className="btn buy-more-button ml-3 mr-2"
																	disabled={!cartButtonActive}
																	onClick={() => router.push('/')}
																>
																	<i className="fa"></i> Buy More
																</button>

																<button
																	disabled={
																		buttonLoading ||
																		!cartButtonActive ||
																		addedToCart
																	}
																	className={`btn btn-secondary details-checkout-btn ml-2 ${
																		buttonLoading
																			? 'btn--loading'
																			: ''
																	}`}
																	onClick={() =>
																		handleAddToCart(
																			productDetail
																		)
																	}
																>
																	{addedToCart ? (
																		<>
																			<i className="fa">
																				&#xf00c;
																			</i>{' '}
																			Added To Cart
																		</>
																	) : (
																		<>
																			<i className="fa">
																				&#xf07a;
																			</i>{' '}
																			Add To Cart
																		</>
																	)}
																</button>
															</div>
														</Col>
														<Col xs={12} md={4} />
														<When
															condition={
																!!cartTotal.cartTotal &&
																cartTotal.cartTotal !== 0 &&
																currentCart?.cartData.length !== 0
															}
														>
															<Col xs={{ span: 12, offset: 2 }}>
																<Blink
																	to="/cart-online-medicine-drug-store-bangladesh"
																	className="go-to-cart"
																>
																	<button className="btn btn-theme-blue cart-btn">
																		Go To Cart
																		<span>
																			<NumberFormat
																				value={
																					cartTotal.cartTotal
																				}
																				displayType="text"
																				thousandSeparator
																				prefix="৳"
																				decimalScale={2}
																				fixedDecimalScale
																				type="currency"
																				renderText={(
																					value
																				) => value}
																			/>
																		</span>
																	</button>
																</Blink>
															</Col>
														</When>
													</Row>
												</div>
											</Col>
										)}
									</Row>
									{!!productDetail && productDetail.item_desc !== '' ? (
										<Row className="d-none d-sm-block">
											<Col lg={12}>
												<div className="product-description">
													<div
														className={`description-text `}
														dangerouslySetInnerHTML={{
															__html: decodeURIComponent(
																getProductDescription(productDetail)
															),
														}}
													/>
												</div>
											</Col>
										</Row>
									) : (
										<></>
									)}
									<Row>
										<Col xs={12}>
											{!!productDetail &&
												!!altBrands &&
												relatedItems.length <= 0 &&
												altBrands.length > 0 && (
													<AlterBrands
														title={productDetail.item_name}
														alters={altBrands}
														isRelated={
															productDetail.item_type === 'medicine'
														}
														showTitle={showRelatedItems}
													/>
												)}
											{!!productDetail &&
												!!relatedItems &&
												altBrands.length <= 0 &&
												relatedItems.length > 0 && (
													<AlterBrands
														title={productDetail.item_name}
														alters={relatedItems}
														isRelated
														showTitle={showRelatedItems}
													/>
												)}
										</Col>
									</Row>
								</>
							</When>

							{activeTab === 2 &&
								!!productDetail &&
								productDetail.prod_desc !== 'null' &&
								productDetail.description !== 'null' && (
									<Row>
										<Col lg={12}>
											<div className="product-description mt-2">
												<div
													className="description-text"
													dangerouslySetInnerHTML={{
														__html: `<div>${decodeURIComponent(
															getProductDescription(productDetail)
														)}</div>`,
													}}
												/>
											</div>
										</Col>
									</Row>
								)}
						</>
					)}
				</Container>
			</div>

			<SignInModal
				show={showSignInModal}
				setHandleClose={setShowSignInModal}
				cartData={{
					productDetail: pick(productDetail, [
						'is_prescription_required',
						'_id',
						'item_type',
					]),
					itemData,
				}}
			/>
			<ToastAlert message={alertMessage} showAlert={showAlert} setShowAlert={setShowAlert} />
			<ProductDisclaimer />
		</LayoutProvider>
	);
};

ProductDetails.getInitialProps = async ({ store, query, req, res }) => {
	const hostUrl = getBaseUrl(req);
	const { product } = query;

	const { currentUser } = store.getState().login;
	const apiData = { name: `item/get_by_alias`, params: { alias: product } };

	const authData = {
		token: cookies.get('token'),
		_id: cookies.get('user_id'),
	};
	if (req) {
		const cookieItems = parseCookies(req);
		if (cookieItems.token) {
			authData.token = cookieItems.token;
			if (cookieItems.user_type === 'guest_user') {
				authData._id = 101;
			} else {
				authData._id = cookieItems.user_id;
			}
		}
	}
	if (authData.token === undefined) {
		const user = await fireApi.callApi('users/guest_login').then(async ({ data }) => {
			store.dispatch(
				allActions.loginActions.currentUserToStore({ ...data.data, userType: 'guest_user' })
			);
			return data.data;
		});
		const { login } = store.getState();
		authData.token = login.currentUser.token;
		authData._id = 101;
	}
	let productData = await fetchdataFromServer(apiData, authData, store.dispatch);
	const errorStatus = !(!!productData && productData.status);

	if (!productData || errorStatus) {
		return { errorStatus, alias: '', productData: null, seoObj: null };
	}
	productData = productData.data;
	let ogUrl = `/${product}`;
	if (!ogUrl.indexOf(hostUrl) === -1) {
		ogUrl = `${hostUrl}/${product}/`;
	}
	const seoObj = {
		title: productData.seo_title || productData.item_name || productData.item_name,
		description: productData.seo_description || productData.seo_title || '',
		keywords: productData.seo_keywords,
		og_url: ogUrl,
		og_imageUrl: `${RootImgUrl}${productData.images[0].img}`,
	};
	return { errorStatus, alias: product, productData, seoObj, loading: true };

	return { errorStatus: false, alias: '', productData: null, seoObj: null, loading: false };
};

export default ProductDetails;
