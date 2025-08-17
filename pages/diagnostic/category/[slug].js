import dynamic from 'next/dynamic';
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "universal-cookie";
import allActions from '../../../actions';
import fireApi from "../../../api";
import DiagnosticTestItem from '../../../components/DiagnosticTestItem';
import MetaDecorator from '../../../components/MetaDecorator';
import NoDataFound from '../../../components/NoDataFound';
import { LayoutProvider } from "../../../context/layoutContext";
import { checkResponseAndAuthState, parseCookies } from '../../../helpers/functions';
const ProductList = dynamic(() => import('../../../components/ProductList'));
const LabModal = dynamic(() => import('../../../components/modals/LabModal'));
const isItMobile = agent => agent.indexOf('Mobile') !== -1
const cookies = new Cookies();


const fetchItemDataFromServer = async (currentUser,apiName,authData,dispatch,alias) => {
  const items = await fireApi
    .callApiWithToken(
      apiName,
      { page: 0, limit: 20, alias: alias},
      authData.token,
      authData._id,
      dispatch,
      'get'
    )
    .then((res) => {
      if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
      return res.data.data
    })

    return items
};

const CategoryPage = ({diagnostics, seoObj, router, isMobile }) => {
  const dispatch = useDispatch();
  const [slug, setSlug] = useState("");
  const [tests, setTests] = useState([])
  const [item,setItem] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const cartItems = useSelector(state => state.diagnostic.cart)
  
  let seoData = null
  let scrollAmount = isMobile ? 0.55 : 0.63

  if(seoObj !== null && seoObj !== undefined){
    seoData = {
      title: seoObj.title,
      description: seoObj.description,
      keywords: seoObj.keywords,
      og_url: seoObj.url,
      og_imageUrl: seoObj.image
    }
  }

  useEffect(() => {
    setTests(diagnostics.diagnostic_item_list)
  }, [diagnostics]);
  
  return (
    <>
      {seoData !== null && <MetaDecorator seo={seoData} /> }
      <LayoutProvider layout="Main" orderFromPhone="true">
        <div className="container inner-page-structure-area pt-3 pt-md-5 mb-5">
          <div className="list-cont">
            <div className="page-titile">
              {router && <h3 className='prod-listing-heading mb-2'>{ router.query?.slug.replace(/-/g, ' ') }</h3>}
            </div>
            <div className="all-prod-list-cont row">
              {!tests || tests.length === 0 && <NoDataFound />}
              {!!tests && tests.map( test => {
                  const addedTocart = !!cartItems.find( item => item.diagnostic_item_id === test.diagnostic_item_id)
                  return <DiagnosticTestItem test={test} key={test.diagnostic_item_id} setShowModal={setShowModal} setItem={setItem} addedTocart={addedTocart}/>
              })}
            </div>
          </div>
        </div>
        <LabModal showModal={showModal} setShowModal={setShowModal} testItem={item}/>
      </LayoutProvider>
    </>
  );
};

CategoryPage.getInitialProps = async ({ store, query, req, res }) => {
  
  let hostUrl = ""
  if (typeof window !== 'undefined') {
    hostUrl = window.location.origin;
  }else{
    hostUrl = req.protocol + "://" + req.headers.host + req.originalUrl
  }
  let currentUser =  store.getState().login.currentUser
  

  let isMobile = null;
  if (typeof window !== 'undefined') {
    isMobile = window.matchMedia("(any-pointer:coarse)").matches
  }else{
    isMobile = isItMobile(req.headers['user-agent'])
  }

  let alias = query.slug;
  const authData = {
    token: cookies.get("token"),
    _id: cookies.get("user_id"),
  }
  if(!!req){
    const cookieItems = parseCookies(req)
    if(!!cookieItems.token){
      authData.token = cookieItems.token
      if(cookieItems.user_type === 'guest_user') authData._id = 101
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
  let diagnostics = await fetchItemDataFromServer(currentUser,'diagnostic/cat/get_by_alias', authData, store.dispatch,alias)

  return { diagnostics, seoObj: null, isMobile }
};

export default CategoryPage;
