import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';
import Cookies from 'universal-cookie';
import allActions from '../../actions';
import fireApi from '../../api';
import MetaDecorator from '../../components/MetaDecorator';
import ProductListPlaceHolder from '../../components/ProductsListPlaceholder';
import { getUrlObjectByPath } from '../../constants/const';
import { LayoutProvider } from '../../context/layoutContext';
import { checkResponseAndAuthState, getListProps } from '../../helpers/functions';
const NoDataFound = dynamic(() => import('../../components/NoDataFound'));
const ProductList = dynamic(() => import('../../components/ProductList'));

const isItMobile = (agent) => agent.indexOf('Mobile') !== -1;

const cookies = new Cookies();
const apiNameList = {
	'otc-medicines': 'otc_disease/get_all_w_pag',
	'prescription-medicines': 'medicines/get_all_w_pag',
	item: 'item/get_items_by_cat_alias',
	products: 'products/get_cat_prod_w_pag',
	"online-doctor's": 'doctors/get_all_docs',
};
const searchTypeList = {
	otc_disease: 'disease',
	'prescription-medicines': 'pres_medicine',
	products: 'product',
	"online-doctor's": null,
};

const fetchItemDataFromServer = async (currentUser, dispatch, apiName, alias, itemType = null) => {
	const postType = apiName === apiNameList['item'] ? 'get' : 'post';
	const params = { page: 0, limit: 20, cat_alias: alias };
	if (!!itemType) {
		params.item_type_id = 2;
	}
	const items = await fireApi
		.callApiWithToken(apiName, params, currentUser.token, currentUser._id, dispatch, postType)
		.then((res) => {
			if (!checkResponseAndAuthState(res, dispatch, currentUser)) return;
			if (!res.data.status) {
				return [];
			}
			return res.data.data;
		});

	return items;
};

const CategoryPage = (props) => {
	const { category, category_id = '', catItems, cat_alias, seoObj, router, isMobile, loaded } = props;
	// console.log("category", category, catItems)
	const dispatch = useDispatch();
	const currentUser = useSelector((state) => state.login.currentUser);
	const [items, setItems] = useState([]);
	const [dataLoaded, setDataLoaded] = useState(loaded);
	const [apiName, setAPIName] = useState('');
	const [searchType, setSearchType] = useState('');
	const [numberOfTimesDataFetched, setNumberOfTimesDataFetched] = useState(1);
	const [hasMore, setHasMore] = useState(true);
	const [slug, setSlug] = useState('');
	const [placeHolderLength, setPlaceHolderLength] = useState(20);

	let seoData = null;
	let scrollAmount = isMobile ? 0.55 : 0.63;

	if (seoObj !== null && seoObj !== undefined) {
		seoData = {
			title: seoObj.title,
			description: seoObj.description,
			keywords: seoObj.keywords,
			og_url: seoObj.url,
			og_imageUrl: seoObj.image,
		};
	}

	const fetchdataFromServer = () => {
		let parameters = { page: numberOfTimesDataFetched, limit: 20, cat_alias };
		if (router.query.slug == 'buy-healthcare-product-online-in-dhaka') {
			parameters.item_type_id = 2;
		}
		setDataLoaded(false);
		const postType = apiName === apiNameList['item'] ? 'get' : 'post';
		return fireApi
			.callApiWithToken(apiName, parameters, cookies.get('token'), cookies.get('user_id'), apiNameList, postType)
			.then((res) => {
				if (res.no_token) return;

				if (!res || !res.data.status) {
					if (res.data.limit_exceeded) {
						Swal.fire('Warning', res.data.message, 'warning');
					}
					setHasMore(false);
					setDataLoaded(true);
					return;
				}

				if (res && res.token_refreshed) {
					var expiry = new Date();
					expiry.setDate(expiry.getDate() + 365);
					cookies.set('token', res.token, {
						path: '/',
						expires: expiry,
					});

					dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, token: res.token }));
				}
				setPlaceHolderLength(res.data.data.length);
				let productsfetched = [...items, ...res.data.data];
				setItems(productsfetched);
				if (res.data.data.length < 10) {
					setHasMore(false);
				}
				setNumberOfTimesDataFetched(numberOfTimesDataFetched + 1);
				setDataLoaded(true);
				return;
			})
			.catch((e) => {
				console.log(e);
			});
	};

	useEffect(() => {
		window.scrollTo(0, 0);
		if (!!catItems && catItems.length > 0) {
			setItems(catItems);
		}
	}, []);

	useEffect(() => {
		setSlug(router.query.slug);
		if (!catItems && slug !== router.query.slug) {
			setItems([]);
			setHasMore(true);
			let pageCount = 0;
			if (!!catItems) {
				pageCount = 1;
			}

			setNumberOfTimesDataFetched(pageCount);
		}
	}, [props]);

	useEffect(() => {
		if (cat_alias !== '' && category_id !== '') {
			setAPIName(apiNameList['item']);
			setSearchType(searchTypeList['products']);
		}
		if (cat_alias !== '' && category_id === '') {
			const propName = cat_alias;
			setAPIName(apiNameList[propName]);
			setSearchType(searchTypeList[cat_alias]);
		}
	}, [cat_alias, category_id]);

	useEffect(() => {
		if (slug !== '' && apiName !== '' && currentUser.token !== undefined && catItems === undefined) {
			fetchdataFromServer();
		}
	}, [slug, apiName, currentUser]);

	useEffect(() => {
		if (!!catItems) {
			setItems(catItems);
			if (catItems.length < 10) {
				setHasMore(false);
			}
		}
	}, []);
	return (
		<>
			{seoData !== null && <MetaDecorator seo={seoData} />}
			<LayoutProvider layout="Main" orderFromPhone="true">
				<div className="container inner-page-structure-area pt-3 pt-md-5">
					<div className="list-cont">
						<div className="page-titile">
							<h3 className="prod-listing-heading mb-2">{category.replace('-', ' ')}</h3>
							<div className="prod-list-description"></div>
						</div>
						<div className="all-prod-list-cont">
							{items.length === 0 && !dataLoaded && (
								<div className="infinite-scroll-component__outerdiv">
									<div className="infinite-scroll-component ">
										<ProductListPlaceHolder
											length={placeHolderLength}
											cat_type={
												items.length > 0 && items[0].item_type !== undefined
													? items[0].item_type
													: 'medicine'
											}
										/>
									</div>
								</div>
							)}
							{items.length === 0 && dataLoaded && <NoDataFound />}
							{items.length > 0 && (
								<InfiniteScroll
									dataLength={items.length}
									next={fetchdataFromServer}
									hasMore={hasMore}
									scrollThreshold={scrollAmount}
									loader={
										<ProductListPlaceHolder
											length={placeHolderLength}
											cat_type={
												items.length > 0 && items[0].item_type !== undefined
													? items[0].item_type
													: 'medicine'
											}
										/>
									}
								>
									{items.map((item) => {
										return (
											<div className="single-prod-cont product-item" key={item._id}>
												<ProductList
													item={{
														item_type_id: item.item_type_id || '',
														cat_type: item.item_type,
														alias: item.alias,
														is_showcasing: item.is_showcasing,
														sku_type: item.sku_type || '',
													}}
													{...getListProps(item)}
													imageToShow={item.dis_image || item.images[0].img}
													manufacturer={item.manufacturers}
													manufacturer_alias={item.manufacturers_alias}
													diseasItem={
														item.item_type === 'disease' ||
														item.item_type === 'category_list'
													}
												/>
											</div>
										);
									})}
								</InfiniteScroll>
							)}
						</div>
					</div>
				</div>
			</LayoutProvider>
		</>
	);
};

CategoryPage.getInitialProps = async (props) => {
	const { store, router, query, req, res, asPath } = props;
	console.log("Sd",query);
	let hostUrl = '';
	if (typeof window !== 'undefined') {
		hostUrl = window.location.origin;
	} else {
		hostUrl = req.protocol + '://' + req.headers.host + req.originalUrl;
	}
	let currentUser = store.getState().login.currentUser;
	let queryData = null;
	if (query?.cat_id !== undefined) {
		const catName = query.slug.replace('-', ' ');
		queryData = {
			name: catName,
			alias: query.slug,
			path: asPath,
			id: query.cat_id,
			seo: {
				title: `${catName} : Buy ${catName} Products Online in Bangladesh | osudpotro`,
				description: `${catName} online in dhaka at the best price. Osudpotro, the standalone ecommerce website for generic medicines.`,
				keywords: `${catName}`,
				image: '',
				url: asPath,
			},
		};
	} else {
		queryData = await getUrlObjectByPath(`category/${query.slug}`);
	}

	let isMobile = null;
	if (typeof window !== 'undefined') {
		isMobile = window.matchMedia('(any-pointer:coarse)').matches;
	} else {
		isMobile = isItMobile(req.headers['user-agent']);
	}

	if (!!queryData) {
		const { name, id, alias, seo } = queryData;

		if (seo.url.indexOf(hostUrl) === -1) {
			seo.url = `${hostUrl}${seo.url}`;
		}
		let catAlias = '';
		if (alias !== '' && id !== '') {
			console.log("alias",alias);
			catAlias = 'item';
		}
		if (alias !== '' && id === '') {
			catAlias = alias;
		}
		if (currentUser.userType === undefined) {
			const user = await fireApi.callApi('users/guest_login').then(async ({ data }) => {
				store.dispatch(allActions.loginActions.currentUserToStore({ ...data.data, userType: 'guest_user' }));
				return data.data;
			});
			const { login } = store.getState();
			currentUser = login.currentUser;
			let itemType = null;
			if (query.slug == 'buy-healthcare-product-online-in-dhaka') {
				itemType = 2;
			}

			const catItems = await fetchItemDataFromServer(
				currentUser,
				store.dispatch,
				apiNameList[catAlias],
				alias,
				itemType,
			);

			return { category: name, category_id: id, catItems, cat_alias: alias, seoObj: seo, loaded: true };
		}
		return { category: name, category_id: id, cat_alias: alias, seoObj: seo, isMobile, loaded: false };
	} else {
		res.redirect('//' + req.header('host') + '/not-found'); //${hostUrl}/not-found
		return;
	}
};

export default CategoryPage;