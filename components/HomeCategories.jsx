/* eslint-disable prettier/prettier */
/* eslint-disable no-else-return */
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { Col, Container, Row } from 'react-bootstrap';
import Swiper from 'react-id-swiper';
import InfiniteScroll from 'react-infinite-scroll-component';
import SwiperCore, { A11y, Autoplay, Navigation, Scrollbar } from 'swiper';
import { getListProps } from '../helpers/functions';
import Blink from './Blink';

SwiperCore.use([Navigation, Scrollbar, A11y]);
SwiperCore.use([Autoplay]);

const dataLimit = 4;
const ProductListComponent = dynamic(() => import('./ProductList'));
const ShowMoreComponent = dynamic(() => import('./ShowMorePanel'));
const HomeCategoryList = dynamic(() => import('./HomeCategoryList'));
const UploadPrescription = dynamic(() => import('./UploadPrescription'));
let numOfProductsToShow = 9;

const productsSwiperParams = {
	slidesPerView: 3,
	spaceBetween: 5,
	noSwiping: true,
	rebuildOnUpdate: true,
	runCallbacksOnInit: true,
	slideToClickedSlide: true,
	shouldSwiperUpdate: true,
	activeSlideKey: 0,
	loop: false,
	autoplay: false,
	observer: true,
	lazy: {
		loadPrevNext: true,
	},
	onInit: (swiper) => {
		this.swiper = swiper;
	},
	on: {
		init: (swiper) => {},
	},
	breakpoints: {
		992: {
			slidesPerView: 5,
			spaceBetween: 20,
		},
		768: {
			slidesPerView: 3,
			spaceBetween: 20,
		},
	},

	navigation: {
		nextEl: '.swiper-button-next',
		prevEl: '.swiper-button-prev',
	},
};

const CategoryDataItems = ({ catItem, isSlider = true }) => {
	const categorySlider = catItem.category_data.map((item, index) => {
		const catAlias = catItem.cat_alias.toLowerCase().replace('_', '-');
		const price = !!item.inventory && !!item.inventory[0] && item.inventory[0].price;
		const catType = catItem.cat_type === 'disease_list' ? 'disease' : 'item';
		return (
			<div key={`pl_${index}`} className="home-single-prod-cont product-item">
				{/* <h1>Product List Component</h1> */}
				<ProductListComponent
					item={{
						item_type_id: item.item_type_id || '',
						cat_name: catAlias,
						cat_type: catItem.cat_type === 'disease_list' ? 'disease' : 'item',
						cat_id: catItem.cat_id,
						alias: item.alias,
						is_showcasing: item.is_showcasing,
						sku_type: item.sku_type || '',
					}}
					imageToShow={item.images || item.dis_image}
					price={price}
					diseasItem={catItem.cat_type === 'disease_list'}
					{...getListProps(item)}
				/>
			</div>
		);
	});

	return isSlider ? (
		<Swiper {...{ ...productsSwiperParams }} containerClass="home-product-list-cont home-cat-slider">
			{categorySlider}
		</Swiper>
	) : (
		categorySlider
	);
};

const renderHomeData = (categories, isMobile) =>
	categories.map((category, index) => {
		if (category.cat_type === 'category_list') {
			return <HomeCategoryList Category={category} />;
		} else if (category.cat_type === 'banner') {
			return (
				<UploadPrescription
					isMobile={isMobile}
					data={{
						img: category.image,
						text: category.cat_desc,
						title: category.cat_name,
						btnText: 'View Orders',
						parmalink: '/order-history',
					}}
				/>
			);
		} else {
			// const urlObj = getCatUrlData(category.cat_alias.split("_").join("-"))
			const isSlider = category.cat_behaviour !== 'list';
			let toUrl = `/category/${category.path}?cat_id=${category._id}`
				if(category.cat_alias === 'prescription-medicines' || category.cat_alias === 'otc-medicines'){
					toUrl = `/${category.path}`
				} 
			return (
				<Container className="home">
					{category.category_data.length > 0 && (
						<Row
							key={category.cat_id}
							className={`d-flex category-section ${index === 0 ? 'pt-0' : ''} ${
								index === 2 ? 'border-bottom-0' : ''
							}`}
						>
							<Col md={12} className="see-all-container">
								<p className="category-title">{category.cat_name}</p>
								<Blink to={toUrl} className="view-all d-inline-flex d-md-none">
									View All
								</Blink>
							</Col>
							<Col
								md={12}
								className={`product-${isSlider ? 'slider' : 'list'}`}
								data-section={category.cat_alias.toLowerCase()}
							>
								<CategoryDataItems catItem={category} isSlider={isSlider} />
							</Col>
							<Col md={12} className="category-details">
								<ShowMoreComponent item={category} indx={index} />
							</Col>
						</Row>
					)}
				</Container>
			);
		}
	});

const HomeCategories = ({ preData, data, isMobile }) => {
	const [windowWidth, setWindowWidth] = useState(0);
	const [homeData, setHomeData] = useState([]);
	const [page, setPage] = useState(1);
	const [hasMore, setHasMore] = useState(true);
	const scrollAmount = isMobile ? 0.3 : 0.6;

	const getPaginatedData = () => {
		const startIndex = page * dataLimit - dataLimit;
		const endIndex = startIndex + dataLimit;
		setPage((currPage) => currPage + 1);
		return data.length > 0 ? data.slice(startIndex, endIndex) : [];
	};

	const loadMoreData = () => {
		const newData = getPaginatedData();
		setHomeData([...homeData, ...newData]);

		if (newData.length < dataLimit) {
			setHasMore(false);
		}
	};

	useEffect(() => {
		setWindowWidth(window.innerWidth);
		if (data.length > 0) {
			setHomeData(getPaginatedData());
		}
	}, []);

	useEffect(() => {
		var lister = null;
		if (windowWidth) {
			const handleResize = () => {
				if (window.innerWidth > 767 && window.innerWidth < 991) {
					numOfProductsToShow = 3;
					setWindowWidth(window.innerWidth);
				} else {
					numOfProductsToShow = 4;
					setWindowWidth(window.innerWidth);
				}
			};
			lister = window.addEventListener('resize', handleResize);
		}
		return () => {
			window.removeEventListener('scroll', lister);
		};
	}, [windowWidth]);

	return (
		<>
			{renderHomeData(preData, isMobile)}
			<InfiniteScroll
				dataLength={homeData.length}
				next={loadMoreData}
				hasMore={hasMore}
				scrollThreshold={scrollAmount}
				loader={<h4 style={{ display: 'flex', justifyContent: 'center' }}> Loading...</h4>}
			>
				{renderHomeData(homeData, isMobile)}
			</InfiniteScroll>
		</>
	);
};

export default HomeCategories;
