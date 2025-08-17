import { map, omit } from 'lodash';
import Swal from 'sweetalert2';
import Cookies from 'universal-cookie';
import allActions from '../actions';
import fireApi from "../api";
import { countryCode } from "../constants/const";
import { checkResponseAndAuthState } from '../helpers/functions';
const cookies = new Cookies();

const handleSocialLogin = async ({access_token,dispatch,socialType,uid=''}) => {

  var expiry = new Date();
  expiry.setDate(expiry.getDate() + 365);

  let apiName = "users/social_login_facebook";
  //if(socialType === 'google') apiName = "users/social_login_google";
  if(socialType === 'google') apiName = "users/social_login_google_identity";
  if(socialType === 'apple') apiName = "users/apple_login_android";
  const parameters = { 
    access_token,
    deviceToken: "web",
    language: "en",
    os: "web",
  };
  if(socialType === 'apple' && uid !== ''){
    parameters.uid = uid
  }


  return await fireApi.callApi(apiName, parameters).then(async (res) => {
    if (!res || !res.data || res.data.status === false) return;

    const userToken = res.data.data.token

    cookies.set("user_type", "user", { path: "/", expires: expiry });
    cookies.set("token", userToken, { path: "/", expires: expiry});

    const apiName = "users/get_detail";
    
    return await fireApi
    .callApiWithToken(apiName, {}, userToken)
    .then(async (userDetails) => {
      if(!checkResponseAndAuthState(userDetails,dispatch)) return;
      if (
        userDetails.data &&
        userDetails.data.data &&
        userDetails.data.data._id
      ) {
        const currentUser = userDetails.data.data
        const userID = currentUser._id
        cookies.set("user_id", userID, {
          path: "/",
          expires: expiry,
        });

        const addressBook = await fireApi.callApiWithToken(
          "address/get_all",{},
          userToken,
          userID
        )
        .then((res) => {
          if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
          if(!res.data.status){
            Swal.fire('Error', res.data.message, 'error')
            return;
          }
          return res.data.data;
        });

        const diagnosticAddress = await fireApi.callApiWithToken(
          "address/get_all",{is_diagnostic:1},
          userToken,
          userDetails.data.data._id
        )
        .then((res) => {
          if (!res || !res.data || !res.data.status) return [];
          return res.data.data;
        });
        await dispatch(allActions.diagnosticActions.setPatientAddresses(diagnosticAddress))

        await dispatch(allActions.loginActions.currentUserToStore({...userDetails.data.data,userType:"user",token:userToken,addressBook}));
        await fireApi.callApiWithToken(
              "cart/get", {},
              userToken,
              userID,
                ).then(async (res) => {
                  if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
                  if(!res.data.status){
                    Swal.fire('Error', res.data.message, 'error')
                    return;
                  }
                  const cartData = map(res.data.data, item => omit(item, ['item_desc']))
                await dispatch(allActions.cartActions.cart(cartData))
            })
            return;
          }
    })
    .then( loginSuccess => {
      return { loginSuccess: true };
    });
  });
}

const handleLoginOTP = async ({
  fullMobileNumber,
  otpValue,
  dispatch,
  setPhoneNumberWrong,
  setOTP,
  setIsOtpMatched,
}) => {
  var expiry = new Date();
  expiry.setDate(expiry.getDate() + 365);

  if (!fullMobileNumber || fullMobileNumber.length !== 15) {
    setPhoneNumberWrong(true);
    setOTP("");
    return;
  }

  const apiName = "users/match_otp";
  const parameters = { mobile: fullMobileNumber, otp: otpValue };

  return await fireApi.callApi(apiName, parameters).then(async (res) => {
    if (!res || !res.data || res.data.status === false) {
      setIsOtpMatched(false);
      cookies.set("user_type", "guest_user", { path: "/", expires: expiry });
      return;
    } else {
      setIsOtpMatched(true);
      if (res.data.data && !res.data.data._id) {
        const userToken = res.data.data.token
        cookies.set("user_type", "user", { path: "/", expires: expiry });
        cookies.set("token", userToken, { path: "/", expires: expiry});

        const apiName = "users/get_detail";
        return await fireApi
          .callApiWithToken(apiName, {}, userToken)
          .then(async (userDetails) => {
            if (
              userDetails.data &&
              userDetails.data.data &&
              userDetails.data.data._id
            ) {
              const currentUser = userDetails.data.data
              const userID = currentUser._id
              cookies.set("user_id", userID, {
                path: "/",
                expires: expiry,
              });

              const addressBook = await fireApi.callApiWithToken(
                "address/get_all",{},
                userToken,
                userID
              )
              .then((res) => {
                if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
                if(!res.data.status){
                  Swal.fire('Error', res.data.message, 'error')
                  return;
                }
                return res.data.data;
              });
              
              const diagnosticAddress = await fireApi.callApiWithToken(
                "address/get_all",{is_diagnostic:1},
                userToken,
                userDetails.data.data._id
              )
              .then((res) => {
                if (!res || !res.data || !res.data.status) return [];
                return res.data.data;
              });
              await dispatch(allActions.diagnosticActions.setPatientAddresses(diagnosticAddress))
              
              await dispatch(allActions.loginActions.currentUserToStore({...userDetails.data.data,userType:"user",token:userToken,addressBook}));
              await fireApi.callApiWithToken(
                    "cart/get", {},
                    userToken,
                    userID,
                  ).then(async (res) => {
                    if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
                    if(!res.data.status){
                      Swal.fire('Error', res.data.message, 'error')
                      return;
                    }
                    const cartData = map(res.data.data, item => omit(item, ['item_desc']))
                    await dispatch(allActions.cartActions.cart(cartData))
              })
              return;
            }
          })
          .then( loginSuccess => {
            return { loginSuccess: true };
          });
      }
     
    }
  });
}

const handleSendOTP = ({
  phoneNumber,
  setPhoneNumberWrong,
  setFullMobileNumber,
  setPhoneNumber,
  setOtpSendResponse,
  setErrorResponse,
  setButtonLoading
}) => {
  const first2Digits = phoneNumber.slice(0, 2);
  if (first2Digits !== "01" || phoneNumber.length !== 11) {
    setPhoneNumberWrong(true);
  } else {
    setPhoneNumberWrong(false);
    const fullNumberBecomes = `${countryCode}-${phoneNumber}`;
    setFullMobileNumber(fullNumberBecomes);
    const apiName = "users/send_otp";
    const parameters = {
      mobile: fullNumberBecomes,
      deviceToken: "web",
      language: "en",
      os: "web",
      
    };
    setButtonLoading(true)
    return fireApi.callApi(apiName, parameters).then((res) => {
      if (res || res.data || res.data.status) {
        setErrorResponse(!res.data.status)
        setOtpSendResponse(res.data.message)
        setButtonLoading(false)
      }
      return;
    });
  }
}




export default {
  handleLoginOTP,
  handleSendOTP,
  handleSocialLogin
};
