import cacheData from 'memory-cache';
import fireApi from '../api';
import { cacheApiTimeout } from '../config';


const fetchHomeData = async ({ diagnosticActions, dispatch }) => {
	const DiagnosticData = cacheData.get('DiagnosticData');
	if(DiagnosticData){
		await dispatch(diagnosticActions.setHomeData(DiagnosticData))
	}else{
		return await fireApi.callGetApi('diagnostic/home/home_data', {}).then( async (res) => {
			if (!res || !res.data) return
			const homeData = res.data.data
			await dispatch(diagnosticActions.setHomeData(homeData))
			cacheData.put('DiagnosticData', homeData, cacheApiTimeout )
		});
	}
};

const fetchTestItems = async ({ diagnosticActions }) => {
	try{
		const response =  await fireApi.callGetApi('diagnostic/item/get_all', {})
		if (!response || !response.data) return
		return response.data.data
	}catch( error ) {
		console.log({error})
	}
};

const fetchSliderImages = async ({ diagnosticActions, dispatch }) => {
	const SliderData = cacheData.get('SliderData')
	if(SliderData){
		await dispatch(diagnosticActions.setHomeSliders(SliderData)) 
		return SliderData
	}else{
		return await fireApi.callPostApi('home/get_slider_list', {}).then( async (res) => {
			if (!res || !res.data) return
			await dispatch(diagnosticActions.setHomeSliders(res.data.data))
			cacheData.put('SliderData', res.data.data, cacheApiTimeout )
			return res.data.data
		});
	}
};

const getDiagnosticCart = ({ diagnosticActions, dispatch, cookies })  => {
	const cartUpdatedCookie = parseInt(cookies.get('diagnosticCartUpdatedAt'))
	const expiry = new Date();
	expiry.setDate(expiry.getDate() + 365)
	fireApi.callApiWithToken(
		"diagnostic/booking/get_cart",
		{},
		cookies.get('token'),
		cookies.get('user_id'),
		null,
		'get'
	).then(res => {
		if(!res || res.data || !res.data.data) return;

		if(!cartUpdatedCookie || res.data.data.updated_at > cartUpdatedCookie ){
			dispatch(diagnosticActions.setCart(res.data.data.booked_items))
			cookies.set("diagnosticCartUpdatedAt", res.data.data.updated_at, { path: "/", expires: expiry })
		}
		
	}).catch( err => {
		console.log({err})
	})
}

// const storeRefreshToken = async ({ res, dispatch, allActions, cookies }) => {
//   var after7Days = new Date();
//   after7Days.setDate(after7Days.getDate() + 7);
//   const newToken = res.token
//   await cookies.set('token', newToken, {path: '/',expires: after7Days});
//   await dispatch(allActions.loginActions.currentUserToStore({token: newToken}));
// };

export default {
	fetchHomeData,
	fetchTestItems,
	fetchSliderImages,
	getDiagnosticCart
	// storeRefreshToken,
};
