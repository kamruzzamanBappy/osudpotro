import dynamic from 'next/dynamic';
import Router from 'next/router';
import { useEffect, useState } from 'react';
import { Col, Container, Row } from 'react-bootstrap';
import { useDispatch, useSelector } from "react-redux";
import Cookies from 'universal-cookie';
import MetaDecorator from '../components/MetaDecorator';
import { defaultSEOImage } from "../constants/const";
import { LayoutProvider } from "../context/layoutContext";
import { emptyLogState } from '../helpers/functions';
const ProfileNav = dynamic(() => import('../components/ProfileNav'));
const OrderDeliveryAddressList = dynamic(() => import('../components/OrderDelivery'));
const cookies = new Cookies()

const OrderDelivery = () => {
  const dispatch = useDispatch()
  const [isGuestUser, setIsGuestUser] = useState(false)
  const [addAddress, setAddAddress] = useState(false);
  const currentUser = useSelector((state) => state.login.currentUser)
  const [edit,setEdit] = useState("")
  const seoData = {
      title:"Online Pharmacy | Buy Medicine Online In Bangladeshs | osudpotro",
      description:"Online Medicine orders: You can order medicines online with osudpotro and they will be delivered to you within 2-5 hours in Dhaka Cities",
      keywords:"pharmacy, online pharmacy, ordering medicines online",
      og_url:"/",
      og_imageUrl: defaultSEOImage
    }
  const handleAddAddress = () =>{
    setAddAddress(true) 
    setEdit("")
  }

  useEffect(() => {
		window.scrollTo(0, 0)
    const user_type_cookie = cookies.get("user_type");
    if (user_type_cookie !== "user") {
      emptyLogState(dispatch)
      setIsGuestUser(true)
      Router.push({
				pathname: '/login',
				query: { from: Router.router.asPath },
			})
    }
  }, [currentUser])

	return (
        <>
        { !isGuestUser ?
            <LayoutProvider layout="Main">
                <MetaDecorator seo = {seoData} /> 
                <Container className="profile-pages-content-area-container">
                    <Row>
                        <Col lg={3} md={12} className="profile-pages-content-area-item-nav">
                            <ProfileNav />
                        </Col>
                        <Col lg={9} md={12} className="profile-pages-content-area-item-content">
                            <div className="address-list-cont">
                              <Row>
                                <Col sm={6}>
                                  <div className="title-heading ml-0">
                                      <span className="title-heading-small-styles">Delivery</span>
                                      Addresses
                                  </div>
                                </Col>
                                <Col sm={6} className="add-address-action">
                                  <button
                                    className="add-address-button float-right"
                                    onClick={handleAddAddress}
                                  >
                                    Add Address
                                  </button>
                                </Col>
                              </Row>
                              
                              <OrderDeliveryAddressList 
                              addAddress={addAddress}
                              setAddAddress={setAddAddress}
                              edit={edit}
                              setEdit={setEdit}
                              key="OrderDeliveryAddressList" />
                            </div>
                        </Col>
                    </Row>
                </Container>
            </LayoutProvider>
            : <></>
          }
        </>
  )
}

export default OrderDelivery;
