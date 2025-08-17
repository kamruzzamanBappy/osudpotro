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
const cookies = new Cookies();

const Products = dynamic(() => import('../../components/Products'));

const fetchGenerics = async ({currentUser, authData,dispatch,alias }) => {
	return await fireApi.callApiWithToken(
        'item/get_items_by_generic', 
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

const Generics = ({generics,router}) => {
    const currentUser = useSelector((state) => state.login.currentUser)
    const dispatch = useDispatch()
    const [queryName,setQueryName] = useState(router.query.alias.replace(/-/g,' ') )
    const [genericList,setGenericList] = useState(generics || null)
    
    useEffect(()=>{
        if(currentUser.userType !== undefined && !generics.length){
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
            fetchGenerics(apiData).then((res)=>{
                setGenericList(res.data)
            })
        }
    },[currentUser])

    useEffect(()=>{
        if(!!genericList && genericList.length){
            setQueryName(genericList[0].generic_or_category_name)
        }
    },[genericList])

    const seoData = {
        title: `Generics: ${queryName} | Online Pharmacy - osudpotro`,
        description: "Online Medicine orders: You can order medicines online with osudpotro and they will be delivered to you within 2-5 hours in Dhaka Cities",
        keywords: `${queryName}, pharmacy, online pharmacy, ordering medicines online`,
        og_url: `/generics/${router.query.alias}`,
        og_imageUrl: `${RootImgUrl}carousal/online-pharmacy-dhaka-bangladesh-1617686212391.webp`
    }

    return (
        <>
            <MetaDecorator seo = {seoData} /> 
            <LayoutProvider layout="Main" orderFromPhone="false">
                <div className="container inner-page-structure-area pt-3 pt-md-5">
                    <div className="list-cont generics-page">
                        <div className="page-titile">
                            <h3 className="prod-listing-heading mb-2">Generics: {queryName} </h3>
                            <div className="prod-list-description"></div>
                        </div>
                        <div className="all-prod-list-cont grid-list">
                            {!!genericList && genericList.length>0 && <Products data={genericList}/>}
                        </div>
                    </div>
                </div>
            </LayoutProvider>
        </>
    )
}
    

Generics.getInitialProps = async ({ store,query }) => {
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
          _id: currentUser._id || 101,
        }
        const apiData = {
            currentUser,
            authData,
            dispatch: store.dispatch,
            alias,
        };

        let genericData = await fetchGenerics(apiData)
        if(!genericData.status){
            res.redirect('//'+req.header('host') +'/not-found')
            return;
        }
        return { generics:genericData.data }
    }

    return { generics:[] }
};

export default Generics;

