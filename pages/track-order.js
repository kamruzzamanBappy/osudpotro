import Router from 'next/router';
import { useEffect, useState } from 'react';
import { Col, Container, Row } from "react-bootstrap";
import InfiniteScroll from "react-infinite-scroll-component";
import { useDispatch, useSelector } from "react-redux";
import styled from 'styled-components';
import Swal from 'sweetalert2';
import Cookies from 'universal-cookie';
import allActions from '../actions';
import fireApi from "../api";
import ProfileNav from "../components/ProfileNav";
import TrackOderItem from "../components/TrackItem";
import When from '../components/When';
import { LayoutProvider } from "../context/layoutContext";
import { checkResponseAndAuthState, emptyLogState } from '../helpers/functions';
const cookies = new Cookies()

const PageHeading  = styled.div`
  display:flex;
  justify-content:space-between;
  @media(max-width:576px){
    flex-direction: column;
  }
  .detail-tabs {
    height: 45px;
    width: 200px;
    display:flex;
    padding: 0;
    list-style: none;
    -webkit-justify-content: space-around;
    justify-content: space-around;
    background: #ffffff;
    color: #000;
    font-weight: 600;
    -webkit-box-shadow: 0 2px 5px 0 #ddd;
    box-shadow: 0 2px 5px 0 #ddd;
    @media(max-width:576px){
      margin: 20px -15px 15px;
      width: calc(100% + 30px) !important;
    }
    li{
      padding: 15px 10px;
      border-bottom: 3px solid #ffffff;
      cursor:pointer;
      &.active{
        border-color: #48afa5;
      }
    }
  }
`

const TrackOrder = ({query}) => {
  const dispatch = useDispatch()
  const currentUser = useSelector((state) => state.login.currentUser)
  const [isGuestUser, setIsGuestUser] = useState(false)
  const [trackOrderList, setTrackOrderList] = useState([])
  const [labItems, setLabItems] = useState([])
  const [numberOfTimesDataFetched, setNumberOfTimesDataFetched] = useState(0);
  const [fetchCount, setFetchCount] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [hasMoreDiagnostic, setHasMoreDiagnostic] = useState(true);
  const [activeTab, setActiveTab] = useState(1)
  
  useEffect(() => {
		window.scrollTo(0, 0)
    const isCustomerOrder = JSON.parse(localStorage.getItem('customerOrder'))
    const user_type_cookie = cookies.get("user_type");
    if (user_type_cookie !== "user") {
      emptyLogState(dispatch)
      setIsGuestUser(true)
      Router.push({
				pathname: '/login',
				query: { from: Router.router.asPath },
			})
    }
  },[])

  useEffect(() => {
    if(currentUser?.userType==="user") {
      if(query?.activeTab !== '2'){
        fetchDataFromServer()
      }else{
        setActiveTab(2)
        fetchLabDataFromServer()
      }
    }
  }, [currentUser])


  const fetchDataFromServer = () => {
    return fireApi
      .callApiWithToken(
        "order/active_orders",
        { page: numberOfTimesDataFetched, limit: 10 },
        cookies.get("token"),
			  cookies.get("user_id")
      )
      .then((res) => {
        if(!checkResponseAndAuthState(res,dispatch,currentUser)) {
          setHasMore(false)
          if(!res.data.status){
            Swal.fire('Error', res.data.message, 'error')
            return;
          }
          return
        }
        
        let apiResponse = res.data.data
        if(apiResponse.length<9){
          setHasMore(false);
        }
        const productsfetched = [...trackOrderList, ...apiResponse];
        setTrackOrderList(productsfetched)
        setNumberOfTimesDataFetched(numberOfTimesDataFetched + 1);
      })
  }

  const fetchLabDataFromServer = () => {
    return fireApi
      .callApiWithToken(
        "diagnostic/booking/active_bookings",
        { page: fetchCount, limit: 10 },
        currentUser.token,
        currentUser._id,
        dispatch,
        'get'
      )
      .then((res) => {
        if (!res || !res.data ) return;
        if(!res.data.status){
          setHasMoreDiagnostic(false);
          return;
        }
        if (res && res.token_refreshed) {
          var expiry = new Date()
          expiry.setDate(expiry.getDate() + 365)
          cookies.set("token", res.token, { path: "/", expires: expiry })
          dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, token: res.token }))
        }
        let apiResponse = res.data.data
        if(apiResponse.length<9){
          setHasMoreDiagnostic(false);
        }
        const items = [...labItems, ...apiResponse];
        setLabItems(items)
        setFetchCount(fetchCount + 1);
      })
  }

  const handleTabClick = (type) =>{
    if(type === 1 && !trackOrderList.length ){
      fetchDataFromServer()
    }
    if(type === 2 && !labItems.length ){
      fetchLabDataFromServer()
    }
    setActiveTab(type)
  }

  return (
      <>
        { !isGuestUser ?
          <LayoutProvider layout="Main">
            <Container className="profile-pages-content-area-container">
              <Row>
                <Col
                  lg={3}
                  md={12}
                  className="profile-pages-content-area-item-nav"
                >
                  <ProfileNav />
                </Col>
                <Col
                  lg={9}
                  md={12}
                  className="profile-pages-content-area-item-content"
                >

                    <PageHeading>
                      <div className="title-heading">
                        <span className="title-heading-small-styles">Track</span>
                        Order
                      </div>
                      
                      <ul className="detail-tabs d-none">
                        <li className={activeTab === 1 ? 'active':''} onClick={() => handleTabClick(1)} >Orders</li>
                        <li className={activeTab === 2 ? 'active':''} onClick={() => handleTabClick(2)}>Lab Test</li>
                      </ul>
                    </PageHeading>
                    
                    <When condition={activeTab === 1}>
                      <InfiniteScroll
                        dataLength={trackOrderList.length}
                        next={fetchDataFromServer}
                        hasMore={hasMore}
                        scrollThreshold={0.8}
                        loader={
                          <h4 style={{ display: "flex", justifyContent: "center" }}>
                            Loading...
                          </h4>
                        }
                      >
                        <div className="item-list">
                          {trackOrderList.map((item) => (
                            <TrackOderItem item={item} key={item._id} />
                          ))}
                        </div>
                      </InfiniteScroll>
                    </When>

                    <When condition={activeTab === 2}>
                      <InfiniteScroll
                        dataLength={labItems.length}
                        next={fetchLabDataFromServer}
                        hasMore={hasMoreDiagnostic}
                        scrollThreshold={0.8}
                        loader={
                          <h4 style={{ display: "flex", justifyContent: "center" }}>
                            Loading...
                          </h4>
                        }
                      >
                        <div className="item-list">
                          {labItems.map((item) => (
                            <TrackOderItem item={item} key={item._id} diagnostic={true}/>
                          ))}
                        </div>
                      </InfiniteScroll>
                    </When>

                  </Col>
                </Row>
              </Container>
            </LayoutProvider> : <></>
            }
      </>
  )
}
TrackOrder.getInitialProps = async ({ store, query, req, res }) => {
  return { query }
};

export default TrackOrder
// 0 -> Pending, 1 -> Accepted, 2 -> Packaging, 3 -> Dispatched, 4 -> On the Way, 5 -> Arrived,
// 6 -> Delivered, 7 -> Cancelled, 8 -> Unknown State;
