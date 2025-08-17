import cacheData from 'memory-cache';
import fireApi from '../api';
import { cacheApiTimeout } from '../config';


const fetchHomeData = async ({ homeActions }) => {
	const HomeDataWeb = cacheData.get('HomeDataWeb');
	if(HomeDataWeb){
		// await dispatch(homeActions.setHomeData(HomeDataWeb));
		// console.log(JSON.stringify(HomeDataWeb)+"ggggggggggggggggggggggggggggg")
		return HomeDataWeb
	}else{
		return await fireApi.callGetApi('home/home_data_web', {}).then( async (res) => {
			if (!res || !res.data) return
			const homeData = res.data.data
			// await dispatch(homeActions.setHomeData(homeData))
			cacheData.put('HomeDataWeb', homeData, cacheApiTimeout )
			// console.log(JSON.stringify(homeData)+"ffffffffffffffffffffffffff")
			return homeData
		});
	}
};


const setHomeData = async ({ data,homeActions,dispatch }) => {
	const HomeDataWeb = cacheData.get('HomeDataWeb');
	if(HomeDataWeb){
		await dispatch(homeActions.setHomeData(HomeDataWeb));
		return HomeDataWeb
	}else{
		await dispatch(homeActions.setHomeData(data))
		cacheData.put('HomeDataWeb', data, cacheApiTimeout )
		return await data
	}
};

const fetchHomeString = async ({ homeActions }) => {
	const MessageData = cacheData.get('MessageData');
	if(MessageData){
		return MessageData
	}else{
		return await fireApi.callGetApi('home/get_message_by_lang', { params:{key_type:'home_data',language:'en'} }).then( async (res) => {
			if (!res || !res.data) return
			const messageData = res.data.data
			cacheData.put('MessageData', messageData, cacheApiTimeout )
			return messageData
		});
	}
};

const fetchSliderImages = async ({ homeActions,type = 1 }) => {
	const SliderData = cacheData.get('SliderData')
	const params = {slider_type:type}
	if(SliderData && type === 1){
		return SliderData
	}else{
		return await fireApi.callPostApi('home/get_slider_list', params).then( async (res) => {
			if (!res || !res.data) return
			cacheData.put('SliderData', res.data.data, cacheApiTimeout )
			return res.data.data.filter( slider => slider.slider_type === type)
		});
	}
};


const fetchAllMedicineFromServer = async ({ homeActions,dispatch }) => {
	const FeaturedItems = cacheData.get('FeaturedItems');
	if(FeaturedItems){
		await dispatch(homeActions.setHomeMobileBottomSliders(FeaturedItems));
		return FeaturedItems
	}else{
		return await fireApi.callGetApi('home/get_featured_items', {}).then( async (res) => {
			if (!res || !res.data) return
			const featuredItems = res.data.data
			await dispatch(homeActions.setHomeMobileBottomSliders(featuredItems))
			cacheData.put('FeaturedItems', featuredItems, cacheApiTimeout )
			return await featuredItems
		});
	}
};


const storeRefreshToken = async ({ res, dispatch, allActions, cookies }) => {
  var expiry = new Date();
  expiry.setDate(expiry.getDate() + 365);
  const newToken = res.token
  await cookies.set('token', newToken, {path: '/',expires: expiry});
  await dispatch(allActions.loginActions.currentUserToStore({token: newToken}));
};

export default {
	fetchHomeData,
	setHomeData,
	fetchHomeString,
	fetchSliderImages,
	fetchAllMedicineFromServer,
	storeRefreshToken,
};
