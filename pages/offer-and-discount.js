import Router from 'next/router';
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Swal from 'sweetalert2';
import Cookies from "universal-cookie";
import allActions from "../actions";
import fireApi from "../api";
import OffersList from "../components/OffersList";
import { LayoutProvider } from "../context/layoutContext";
import { checkResponseAndAuthState, emptyLogState } from '../helpers/functions';
const cookies = new Cookies();

const OfferAndDiscount = () => {
  const currentUser = useSelector((state) => state.login.currentUser);
  const currentOffersFromRedux =
    useSelector((state) => state.offers.offersData) || [];

  const [isGuestUser, setIsGuestUser] = useState(false);
  const [offersDetail, setOffersDetail] = useState([...currentOffersFromRedux]);
  const userType = cookies.get("user_type");

  useEffect(() => {
    if (userType !== "user") {
        emptyLogState(dispatch)
        setIsGuestUser(true)
        Router.push({
          pathname: '/login',
          query: { from: Router.router.asPath },
        })
    }
  }, [userType]);

  useEffect(() => {
    fetchdataFromServer();
  }, []);

  useEffect(() => {
    currentOffersFromRedux.length>0 && setOffersDetail(currentOffersFromRedux);
  }, [currentOffersFromRedux]);


  const fetchdataFromServer = () => {
    return fireApi
      .callApiWithToken(
        "offers/get_available",
        {},
        cookies.get("token"),
        cookies.get("user_id")
      )
      .then((res) => {
        if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
        if(!res.data.status){
          Swal.fire('Error', res.data.message, 'error')
          return;
        }
        dispatch(allActions.offersActions.offers(res.data.data));
      });
  };

  return (
    <>
      { !isGuestUser ?
           <LayoutProvider layout="Main">
              <OffersList offerList={offersDetail} />
           </LayoutProvider>: <></>
          }
    </>
  );

};

export default OfferAndDiscount;
