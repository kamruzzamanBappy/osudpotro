import dynamic from 'next/dynamic';
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Swal from 'sweetalert2';
import Cookies from 'universal-cookie';
// import InfiniteScroll from "react-infinite-scroll-component"
import allActions from "../../actions";
import fireApi from "../../api";
import MetaDecorator from '../../components/MetaDecorator';
import { RootImgUrl } from "../../constants/const";
import { LayoutProvider } from "../../context/layoutContext";
import { checkResponseAndAuthState } from '../../helpers/functions';
const Products = dynamic(() => import('../../components/Products'));
const NoDataFound = dynamic(() => import('../../components/NoDataFound'));

const cookies = new Cookies();
const fetchManufactures = async ({currentUser, authData,dispatch,alias }) => {
	return await fireApi.callApiWithToken(
        'item/get_items_by_manufacturer', 
        {alias:alias},
        authData.token,
        authData._id,
        dispatch,
        'get'
    ).then( async (res) => {
        if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
        if(!res.data.status){
            Swal.fire('Error', res.data.message, 'error')
            return;
        }
		return await res.data;
	});
};

const Manufacturer = ({manufacturers,loaded,router}) => {

    const currentUser = useSelector((state) => state.login.currentUser)
    const dispatch = useDispatch()
    const [queryName,setQueryName] = useState(router.query.alias.replace(/-/g,' ') )
    const [manufactureList,setManufactureList] = useState(manufacturers || null)
    const [dataLoaded,setDataLoaded] = useState(loaded)

    useEffect(()=>{
        if(currentUser.userType !== undefined && !manufacturers.length){
            const authData = {
                token: cookies.get("token"),
                _id: cookies.get("user_id"),
            }
            const apiData = {
                currentUser,
                authData,
                dispatch,
                alias:router.query.alias,
            };
            fetchManufactures(apiData).then((res)=>{
                setManufactureList(res.data)
                setDataLoaded(true)
            })
        }
    },[currentUser])

    useEffect(()=>{
        if(!!manufactureList && manufactureList.length){
            setQueryName(manufactureList[0].manufacturer_name)
        }
    },[manufactureList])
       
    const seoData = {
        title: `${queryName} | Online Pharmacy - osudpotro`,
        description: "Online Medicine orders: You can order medicines online with osudpotro and they will be delivered to you within 2-5 hours in Dhaka Cities",
        keywords: "pharmacy, online pharmacy, ordering medicines online",
        og_url: `/manufacturer/${router.query.alias}`,
        og_imageUrl: `${RootImgUrl}carousal/online-pharmacy-dhaka-bangladesh-1617686212391.webp`
    }

    return (
        <>
            <MetaDecorator seo = {seoData} /> 
            <LayoutProvider layout="Main" orderFromPhone="false">
                <div className="container inner-page-structure-area pt-3 pt-md-5">
                    <div className="list-cont manufactures-page">
                        <div className="page-titile">
                            <h3 className="prod-listing-heading mb-2">Manufacturer: <span>{queryName} </span></h3>
                            <div className="prod-list-description"></div>
                        </div>
                        <div className="all-prod-list-cont grid-list">
                            { manufactureList.length === 0 && dataLoaded && <NoDataFound /> }
                            {!!manufactureList && manufactureList.length>0 && <Products data={manufactureList} />}
                        </div>
                    </div>
                </div>
            </LayoutProvider>
        </>
    )
}
    

Manufacturer.getInitialProps = async ({ store,query }) => {
    const { alias } = query
    let currentUser = store.getState().login.currentUser
    
    if (currentUser.userType === undefined) {
        const user = await fireApi
          .callApi("users/guest_login")
          .then(async ({ data }) => {
            store.dispatch(allActions.loginActions.currentUserToStore({ ...data.data, userType: "guest_user" }))
            return data.data;
          })
    
        const { login } = store.getState()
        currentUser = login.currentUser
    
        const authData = {
          token: currentUser.token,
          _id:  currentUser._id || 101,
        }
        const apiData = {
            currentUser,
            authData,
            dispatch: store.dispatch,
            alias,
        };

        let manufactures = await fetchManufactures(apiData)
        if(!manufactures.status){
            res.redirect('//'+req.header('host') +'/not-found')
            return;
        }
        return { manufacturers: manufactures.data, loaded:true }
        
    }

    return { manufacturers:[], loaded:false }
};

export default Manufacturer;

