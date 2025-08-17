// import { getAuth, OAuthProvider, signInWithPopup } from "firebase/auth";
import moment from 'moment';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useEffect, useState } from "react";
import FacebookLogin from 'react-facebook-login/dist/facebook-login-render-props';
//import { GoogleLogin } from 'react-google-login';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import OtpInput from "react-otp-input";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "universal-cookie";
import Blink from '../components/Blink';
import MetaDecorator from "../components/MetaDecorator";
import When from "../components/When";
import { faceBookAppId, googleClientId } from '../config';
// import { firebaseApp } from '../config';
import { assetRootUrl, countryCode } from "../constants/const";
import { LayoutProvider } from "../context/layoutContext";
import { imageLoader } from "../helpers/utils";
import handleLoginLogics from "../logicals/handleLogin";
import { Router } from '../routes';

const cookies = new Cookies();
let intervalId;

const Login = () => {
  const dispatch = useDispatch();
  const router = useRouter()
  const [isPhoneNumberWrong, setPhoneNumberWrong] = useState(false);
  const [isGuestUser, setIsGuestUser] = useState(true);
  const [errorResponse, setErrorResponse] = useState(false);
  const [isOtpMatched, setIsOtpMatched] = useState(true);
  const [otpSendResponse, setOtpSendResponse] = useState("");
  const [fullMobileNumber, setFullMobileNumber] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const currentUser = useSelector((state) => state.login.currentUser)

  const [login, setLogin] = useState(false)
  const [buttonLoading,setButtonLoading] = useState(false)
  const [timer,setTimer] = useState(false)

  const routeRedirect = () => {
    if (router.query && router.query.from) {
      Router.pushRoute(router.query.from)
    }else{
      Router.pushRoute('/')
    }
  }

  
  
  const facebookResponse = async (response) => {
    const {accessToken} = response
    if(accessToken){
      let isSuccess = await handleLoginLogics.handleSocialLogin({access_token:accessToken,dispatch,socialType:'facebook'})
      if (isSuccess && isSuccess.loginSuccess) {
        routeRedirect()
      }
      return
    }
  }

  // const login2 = useGoogleLogin({
  //   onSuccess: tokenResponse => console.log(tokenResponse),
  // });

  const googleResponse = async (response) => {
    console.log(response)
    const {credential} = response
    if(credential){
      console.log(credential)
      let isSuccess = await handleLoginLogics.handleSocialLogin({access_token:credential,dispatch,socialType:'google'})
      if (isSuccess && isSuccess.loginSuccess) {
        routeRedirect()
      }
      return
    }
  };

  const seoData = {
    title:`osudpotro Sign In | osudpotro`,
    description:`osudpotro is Bangladesh's most trusted online medical, Create account to purchase medicine online, and get 50 bdt bonus instantly.`,
    keywords: `Sign in, Login, My Account, OTP, create account`,
    og_url:`/login`,
  }

  const startCountDown = () =>{
    clearInterval(intervalId);
    const duration = moment.duration(120, 's');
    intervalId = setInterval(() => {
      duration.subtract(1, "s");
      const inMilliseconds = duration.asMilliseconds();
      setTimer(moment.utc(inMilliseconds).format("mm:ss"))

      if (inMilliseconds !== 0) return;

      clearInterval(intervalId);
      setTimer(false)
    }, 1000);
  }

  const onPhoneNumberChange = (e) => {
    e.persist();
    setPhoneNumber(e.target.value);
  };
  const handleKeypress = (e) => {
    if (e.key === "Enter" && phoneNumber.length === 11) sendOtp();
  };


  const [otp, setOTP] = useState("");
  const handleOTP = async (otpValue) => {
    setOTP(otpValue);

    if (otpValue.length == 5) {
      let isSuccess = await handleLoginLogics.handleLoginOTP({
        fullMobileNumber,
        otpValue,
        dispatch,
        setPhoneNumberWrong,
        setOTP,
        setIsOtpMatched,
      });

      if (isSuccess && isSuccess.loginSuccess) {
        var expiry = new Date()
        expiry.setDate(expiry.getDate() + 365)
        cookies.set("loggedNumber", phoneNumber, { path: "/", expires: expiry })
        routeRedirect()
      }
      return
    }
  };

  const sendOtp = async () => {
    if(timer) return
    setOTP("")
    setIsOtpMatched(true)
    startCountDown()
    await handleLoginLogics.handleSendOTP({
      phoneNumber,
      setPhoneNumberWrong,
      setFullMobileNumber,
      setPhoneNumber,
      setOtpSendResponse,
      setErrorResponse,
      setButtonLoading,
    })
    return;
  }

  useEffect(() => {
		window.scrollTo(0, 0);
    const loggedNumber = cookies.get("loggedNumber")
    if(loggedNumber && loggedNumber !== ''){
      setPhoneNumber(loggedNumber)
    }
  }, []);

  useEffect(() => {
    const user_type_cookie = cookies.get("user_type");
    if(!!user_type_cookie && user_type_cookie === "user" && 
    !!currentUser && currentUser.userType === "user") {
      setIsGuestUser(false)
      routeRedirect()
    }
  }, [currentUser])


  return (
    <>
      <MetaDecorator seo = {seoData} />
      { isGuestUser ?
        <LayoutProvider layout="Login">
          <div className="login-page-container">
            <div className="login-page-company-logo">
              <Blink  to="/" as="/" style={{ textAlign: "center" }}>
                <Image loader={imageLoader} src={`${assetRootUrl}logo.png`} alt="osudpotro Login" width={240} height={128} lazy="true"/>
              </Blink>
            </div>
            <div className="login-page-user-form">
              <div className="user-form-content">

                <div className="login-header">
                  <Blink  to="/"  className="mobile-logo d-block d-md-none" >
                      <Image loader={imageLoader} src={`${assetRootUrl}logo.png`} alt="osudpotro Login" width={170} height={91} lazy="true"/>
                  </Blink>
                  <div className="seo-onpageContent container" hidden>
                    <h1>osudpotro Login</h1>
                    <p> osudpotro is Bangladesh's most trusted online medical, Create account to purchase 
                      medicine online, and get 50 bdt bonus instantly.</p>
                  </div>
                  <h5 className="login-signup-heading">Sign Up or Login with Mobile Number</h5>
                  <div className="phone-number-input">
                    <input
                      className="fix-country-code"
                      type="text"
                      name="country_code"
                      value={countryCode}
                      width="20%"
                      readOnly={true}
                    />
                    <input
                      className="input-mobile-number"
                      maxLength="11"
                      type="text"
                      value={phoneNumber}
                      name="phone_number"
                      onChange={(e) => onPhoneNumberChange(e)}
                      onKeyPress={(e) => handleKeypress(e)}
                    />
                    
                  </div>

                  <When condition={isPhoneNumberWrong}>
                  <p style={{ color: "red" }}>Please Enter a valid phone number</p>
                  </When>

                  <button className={`send-otp-button ${buttonLoading ? 'btn--loading' : ''}`} disabled={buttonLoading || timer}
                  onClick={sendOtp}><span className="button__text" >Send OTP</span></button>

                  <When condition={!!otpSendResponse}>
                    <p className={`otpSentMsg ${errorResponse ? 'error':''}`}>{ otpSendResponse }</p>
                  </When>

                  <div className="otp-input mb-3">
                    <OtpInput
                      className="abc"
                      value={otp}
                      onChange={handleOTP}
                      numInputs={5}
                      separator={<span className="otp-bars-seperator"></span>}
                      inputStyle={{
                        border: "none",
                        width: "70%",
                        borderBottom: "1px solid grey",
                        margin: "5px",
                      }}
                      isInputNum={true}
                    />
                  </div>

                  <When condition={!isOtpMatched}>
                    <p className="invalidOtpMsg">Please Enter a valid OTP</p>
                  </When>
                  
                  {timer && 
                    <div className="resend-otp-link timer-wrap mt-0">
                      <span style={{ color: "#8b8b8b" }}>Resend OTP in </span> 
                      {timer}
                    </div>
                  }
                  
                  {!!otpSendResponse && !timer &&
                    <div className='resend-otp-link'>
                      <span style={{ color: "#8b8b8b" }}>Didn't receive the OTP? </span>
                      <button className="link-space border-0" onClick={sendOtp}>
                        Resend
                      </button>
                    </div>
                  }
                </div>

                <div className="login-footer">
                  <div className="social-wrapper d-flex flex-column">
                    <p className="footer-label position-relative">Or continue with</p>
                    <div className="btn-wrapper d-flex flex-row flex-md-column justify-content-center social-div">
                      <When condition={!login}>
                        <FacebookLogin
                          appId={faceBookAppId}
                          autoLoad={false}
                          fields="name,email,picture"
                          scope="public_profile"
                          callback={facebookResponse}
                          disableMobileRedirect
                          isMobile={false}
                          render={renderProps => (
                            <button className="btn btn-primary social-login-btn facebook-btn mb-3 d-none" onClick={renderProps.onClick}>
                              <img src={`${assetRootUrl}facebook-logo.svg`} width="20" height="20" alt="Facebook Login"/>
                                Login with Facebook
                            </button>
                          )}
                          icon="fa-facebook" />
                      {/* <GoogleOAuthProvider clientId={googleClientId}>
                          <button className="btn btn-primary social-login-btn google-btn mb-3" onClick={ useGoogleLogin}>
                              <img src={`${assetRootUrl}google-social-logo.svg`} width="18" height="18" alt="Google Login" />
                              Login with Google
                            </button>
                            </GoogleOAuthProvider> */}

                        <GoogleOAuthProvider clientId={googleClientId}>
                          <GoogleLogin
                            buttonText="Login With Google"
                            render={renderProps => (
                              <button className="btn btn-primary social-login-btn google-btn mb-3" onClick={renderProps.onClick} disabled={renderProps.disabled}>
                                <img src={`${assetRootUrl}google-social-logo.svg`} width="18" height="18" alt="Google Login" />
                                Login with Google
                              </button>
                            )}
                            onSuccess={googleResponse}
                            onFailure={googleResponse}
                          />
                        </GoogleOAuthProvider>
                      

                        {/* <button className="btn btn-primary apple-btn social-login-btn mb-3" onClick={handleAppleLogin}>
                          <img src="assets/images/apple-logo.svg" width="25" height="25" alt="apple Login" />
                          Login with Apple
                        </button> */}
                      </When>
                    </div>
                  </div>
                  <div className="terms-condition">
                    <p>Fastest Medicine Delivery Nationwide</p>
                  </div>
                </div>
              </div>
              
            </div>
          </div>
        </LayoutProvider> : <></>
      }
    </>
  );
};

export default Login;
