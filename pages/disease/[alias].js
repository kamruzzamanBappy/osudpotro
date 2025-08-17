import dynamic from 'next/dynamic';
import { useEffect, useState } from "react";
import { Col, Container, Row } from "react-bootstrap";
import InfiniteScroll from "react-infinite-scroll-component";
import { useDispatch, useSelector } from "react-redux";
import Swal from 'sweetalert2';
import Cookies from "universal-cookie";
import allActions from '../../actions';
import fireApi from "../../api";
import MetaDecorator from "../../components/MetaDecorator";
import ProductListPlaceHolder from "../../components/ProductsListPlaceholder";
import { RootImgUrl } from "../../constants/const";
import { LayoutProvider } from "../../context/layoutContext";
import { checkResponseAndAuthState, getListProps, parseCookies } from "../../helpers/functions";
const NoDataFound = dynamic(() => import('../../components/NoDataFound'));
const ProductList = dynamic(() => import('../../components/ProductList'));
// const ScrollLoader = dynamic(() => import('../../components/ScrollLoader'));


const cookies = new Cookies();

const fetchdataFromServer = async (apiData,authData,currentUser,dispatch) => {
    const diseaseData = await fireApi.callApiWithToken(
        apiData.name,
        apiData.params,
        authData.token,
        authData._id,
        dispatch
    )
    .then((res) => {
        if(!checkResponseAndAuthState(res,dispatch,currentUser)) {
            setHasMore(false);
            if(!res.data.status){
                return;
            }
            return [];
        };
        return  res.data.data
    });
    return diseaseData;
};

const fetchRelatedMedicinesFromServer = async (currentUser,dispatch,alias,page) => {

    const relatedMedicine = await fireApi
      .callApiWithToken(
        "medicines/get_med_by_dis_alias_w_pag",
        { alias, page, limit: 20 },
        currentUser.token,
        currentUser._id
      )
      .then((res) => {
        if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
        if(!res.data.status){
            Swal.fire('Error', res.data.message, 'error')
            return;
        }
        return res.data.data
      });

    return relatedMedicine;
};

const DiseaseDetails = ({ itemAlias,diseaseData,relatedMedicine,seoObj,router }) => {
    
    const dispatch = useDispatch();
    const currentUser = useSelector((state) => state.login.currentUser)
    const [currentDiseaseDetail, setCurrentDiseaseDetail] = useState(diseaseData || null);
    const [relatedMedicines, setRelatedMedicines] = useState(relatedMedicine || []);
    const [hasMore, setHasMore] = useState(true);
    const [page, setPage] = useState(1);
    const [pageQuery,setPageQuery] = useState("")
    const [alias,setAlias] =  useState(itemAlias || "")
    const [seoData,setSeoData] = useState(seoObj || null)
    const [loading,setLoading] = useState(true)
    const [fetched,setFetched] = useState(false)

    const fetchRelatedMedicines = () => {
        return fireApi
          .callApiWithToken(
            "medicines/get_med_by_dis_alias_w_pag",
            { alias, page: page, limit: 20 },
            cookies.get("token"),
            cookies.get("user_id")
          )
          .then((res) => {
            if(!checkResponseAndAuthState(res,dispatch,currentUser)) {
                setHasMore(false);
                if(loading) setLoading(false)
                if(!res.data.status){
                    Swal.fire('Error', res.data.message, 'error')
                    return;
                }
                return [];
            };
            if(res.data.data.length<10){
                if(loading) setLoading(false)
                setHasMore(false);
            }
            setPage(page + 1);
            let newData = [...relatedMedicines, ...res.data.data];
            setRelatedMedicines(newData);
            
          });
    };

    useEffect(()=>{
        if(router.query.alias !== undefined){
            setPageQuery(router.query.alias)
        }
    },[router])
  
    useEffect(() => {
        if(currentDiseaseDetail === null && pageQuery !== ""){
        setAlias(pageQuery)
        }
    }, [pageQuery,currentDiseaseDetail]);

    useEffect(() => {
        if (alias !== "" && currentUser.userType && currentUser.token && !fetched) {
            const apiData = {name:`otc_disease/get_by_alias`,params:{ alias }}
            const authData = {
                token:cookies.get("token"),
                _id: cookies.get("user_id"),
            }
            setFetched(true)
            const diseasesDetailsData = fetchdataFromServer(apiData,authData,currentUser,dispatch);
            diseasesDetailsData.then((response) => {
                setCurrentDiseaseDetail(response)
                if(relatedMedicines.length < 1){
                    fetchRelatedMedicines()
                }
            })
        }
    }, [alias,currentUser]);


    useEffect(() => {
        if(currentDiseaseDetail !== null ){
            const  {seo_title,seo_description,seo_keywords,dis_image} = currentDiseaseDetail
            setSeoData({
                title: seo_title,
                description: seo_description,
                keywords: seo_keywords,
                og_url:`/disease/${alias}`,
                og_imageUrl:`${RootImgUrl}${dis_image}`
            })
        }
    }, [currentDiseaseDetail])

    return (
    <LayoutProvider layout="Main">
        <div className="product-detail-cont">
            <Container className="disease-inner-page">
                {seoData !==null && <MetaDecorator seo = {seoData} /> }
                {currentDiseaseDetail && currentDiseaseDetail.dis_image && (
                    <Row className="disease-details">
                        <Col lg={4}>
                            <div className="disease-image-cont-compo" style={{backgroundImage:`url(${RootImgUrl}${currentDiseaseDetail.dis_image})`}}>
                                
                            </div>
                        </Col>
                        <Col lg={8} className="disease-name-detail">
                            <h3 className="">{currentDiseaseDetail.dis_name || ""}</h3>
                            <div className="disease-description">
                            <span>
                                <b>{currentDiseaseDetail.dis_desc && "Description:"}</b>
                            </span>
                            
                            {decodeURIComponent(currentDiseaseDetail.dis_desc || "")}
                            
                            </div>
                        </Col>
                    </Row>
                )}

                {relatedMedicines && relatedMedicines.length ? (
                    <Row>
                        <Col>
                            <div className="all-prod-list-cont">
                                <InfiniteScroll
                                    dataLength={relatedMedicines.length}
                                    next={fetchRelatedMedicines}
                                    hasMore={hasMore}
                                    scrollThreshold="0.5"
                                    loader={ <ProductListPlaceHolder length={5} cat_type={relatedMedicines.length > 0 && relatedMedicines[0].item_type !== undefined ? relatedMedicines[0].item_type : 'medicine'}/> }
                                >
                                    {relatedMedicines.map((item) => {
                                        return (
                                            <div className="single-prod-cont product-item" key={item._id}>
                                                <ProductList
                                                    item={{
                                                        item_type_id:item.item_type_id || '',
                                                        cat_name: "otc-medicines",
                                                        cat_type: "prescribed",
                                                        alias: item.alias,
                                                        is_showcasing:item.is_showcasing
                                                    }}
                                                    {...getListProps(item)}
                                                    imageToShow={item.images[0].img}
                                                    manufacturer={item.manufacturers}
                                                    manufacturer_alias={item.manufacturers_alias}
                                                />
                                            </div>
                                        );
                                    })}
                                </InfiniteScroll>
                            </div>
                        </Col>
                    </Row>
                ) : (
                    loading 
                    ? <Row><Col><div className="all-prod-list-cont"><ProductListPlaceHolder length={5} cat_type='medicine' /></div></Col></Row> 
                    : <NoDataFound />
                )}
            </Container>
        </div>
    </LayoutProvider>
    );
};


DiseaseDetails.getInitialProps = async ( {store, query, req} ) => {
    const { alias } = query
    let hostUrl = ""
    if (typeof window !== 'undefined') {
        hostUrl = window.location.origin;
    }else{
        hostUrl = req.protocol + "://" + req.headers.host + req.originalUrl
    }

    const authData = {
        token: cookies.get("token"),
        _id: cookies.get("user_id"),
    }

    if(!!req){
        const cookieItems = parseCookies(req)
        if(!!cookieItems.token){
          authData.token = cookieItems.token
          if(cookieItems.user_type === 'guest_user'){
            authData._id = 101
          }else{
            authData._id = cookieItems.user_id
          }
        }
    }

    if(authData.token === undefined){
        const user = await fireApi
        .callApi("users/guest_login")
        .then( async ({ data }) => {
          store.dispatch(allActions.loginActions.currentUserToStore({...data.data,userType:"guest_user"}))
          return data.data;
        })
        authData.token = currentUser.token
        authData._id = 101
    }

    let currentUser =  store.getState().login.currentUser
    const apiData = {name:"otc_disease/get_by_alias",params:{ alias }}

    const diseaseData = await fetchdataFromServer(apiData,authData,currentUser,store.dispatch)
    const errorStatus = !!diseaseData && diseaseData.status ? false : true
    
    if(!diseaseData || errorStatus){
        return { errorStatus, itemAlias:"",diseaseData:null,relatedMedicine:[],seoObj:null }
    }else{
        const  {seo_title,seo_description,seo_keywords,dis_image} = diseaseData

        const relatedMedicine = await fetchRelatedMedicinesFromServer(currentUser,store.dispatch,alias,1)
        let ogUrl = `/disease/${alias}`

        if(!ogUrl.indexOf(hostUrl) === -1 ){
            ogUrl = `${hostUrl}/disease/${alias}`
        }

        const seoObj = {
            title: seo_title,
            description: seo_description,
            keywords: seo_keywords,
            og_url: ogUrl,
            og_imageUrl: `${RootImgUrl}${dis_image}`
        }

        return {itemAlias:alias,diseaseData,relatedMedicine,seoObj }
    }
    
};

export default DiseaseDetails;
