import { useEffect, useState } from 'react';
import InfiniteScroll from "react-infinite-scroll-component";
import { useDispatch, useSelector } from 'react-redux';
import Cookies from "universal-cookie";
import allActions from '../../../actions';
import fireApi from '../../../api';
import DiagnosticCatItem from '../../../components/DiagnosticCatItem';
import MetaDecorator from '../../../components/MetaDecorator';
import ProductListPlaceHolder from "../../../components/ProductsListPlaceholder";
// import CategoryItemWrapper from '../../../components/styles/CategoryItemWrapper';
import { RootImgUrl } from "../../../constants/const";
import { LayoutProvider } from "../../../context/layoutContext";
import { checkResponseAndAuthState, parseCookies } from '../../../helpers/functions';

const cookies = new Cookies();
const isItMobile = agent => agent.indexOf('Mobile') !== -1

const fetchCategories = async (store,req = null) => {
    let token = cookies.get("token")
    let id = cookies.get("user_id")
    if(!!req){
        const cookieItems = parseCookies(req)
        token = cookieItems.token
        if(cookieItems.user_type === 'guest_user') id = 101
    }
    if(token === undefined){
        const user = await fireApi
        .callApi("users/guest_login")
        .then( async ({ data }) => {
          store.dispatch(allActions.loginActions.currentUserToStore({...data.data,userType:"guest_user"}))
          return data.data;
        })
        const { login } = store.getState()
        token = login.currentUser.token
        id = 101
    }
	return  await fireApi.callApiWithToken('diagnostic/cat/get_all', {}, token , id, null,'get').then( async (res) => {
		if (!res || !res.data) return [];
		return res.data.data;
	});
};

const DiagnosticCategories = ({categories, isMobile}) => {
    const dispatch = useDispatch()
    const [page, setPage] = useState(2)
    const [hasMore, setHasMore] = useState(true)
    const [catItems, setCatItems] = useState([])
    const [placeHolderLength,setPlaceHolderLength] =  useState(12)
    const currentUser = useSelector((state) => state.login.currentUser)
    let scrollAmount = isMobile ? 0.55 : 0.75
    
    const seoData = {
        title: "Online Pharmacy | Buy Medicine Online In Bangladeshs | osudpotro",
        description: "Online Medicine orders: You can order medicines online with osudpotro and they will be delivered to you within 2-5 hours in Dhaka Cities",
        keywords: "pharmacy, online pharmacy, ordering medicines online",
        og_url: "/",
        og_imageUrl: `${RootImgUrl}carousal/online-pharmacy-dhaka-bangladesh-1617686212391.webp`
    }

    useEffect(() =>{
        setCatItems(categories)
    },[categories])

    const fetchCategoryItems = async () => {
        let token = cookies.get("token")
        let id = cookies.get("user_id")
        await fireApi.callApiWithToken('diagnostic/cat/get_all', {page,limit:placeHolderLength}, token , id, null,'get').then( (res) => {
            if(!checkResponseAndAuthState(res,dispatch,currentUser)) {
                setHasMore(false);
                return [];
            }
            
            if(res.data.data.length<10){
                setHasMore(false);
            }
            setPage(page + 1);
            setCatItems([...catItems,...res.data.data])
        });
    };

    return (
        <>
            <MetaDecorator seo = {seoData} /> 
            <LayoutProvider layout="Main" orderFromPhone="false">
                <div className="container inner-page-structure-area category-page pt-3 pt-md-5">
                    <div className="list-cont">
                        <div className="page-titile">
                            <h3 className="prod-listing-heading mb-2">Categories</h3>
                            <div className="prod-list-description"></div>
                        </div>
                        <InfiniteScroll
                            dataLength={catItems.length}
                            next={fetchCategoryItems}
                            hasMore={hasMore}
                            className="row"
                            scrollThreshold={scrollAmount}
                            loader={    
                                page <= 2 ? <></>
                                            : <ProductListPlaceHolder length={placeHolderLength} cat_type="diagnostic" wrapperClass='col col-md-2 col-sm-3 col-3'/>
                            }
                        >
                            {!!catItems && catItems.map( category => {
                                return <DiagnosticCatItem key={category.diagnostic_category_id} category={category}/>
                            })}
                        </InfiniteScroll>
                    </div>
                </div>
            </LayoutProvider>
        </>
    )
}
    

DiagnosticCategories.getInitialProps = async ({ store, req }) => {
      const categoryData = await fetchCategories(store,req)
      let isMobile = null;
      
      if (typeof window !== 'undefined') {
        isMobile = window.matchMedia("(any-pointer:coarse)").matches
      }else{
        isMobile = isItMobile(req.headers['user-agent'])
      }

      return { categories: categoryData, isMobile  }
};

export default DiagnosticCategories;