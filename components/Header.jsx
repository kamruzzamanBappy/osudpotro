import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Button, Container, Form, Nav, Navbar } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "universal-cookie";
import allActions from "../actions";
import fireApi from "../api";
import { RootImgUrl } from "../constants/const";
import { LayoutConsumer } from "../context/layoutContext";
import { imageLoader } from "../helpers/utils";
import Blink from "./Blink";
const Search = dynamic(() => import("./Search"));
const Profile = dynamic(() => import("./NavProfile"));
const Cart = dynamic(() => import("./NavCart"));
const TopNavbar = dynamic(() => import("./TopNavbar"));
const CongratulationModal = dynamic(() =>
  import("./modals/CongratulationModal")
);
const ProfileCompleteModal = dynamic(() =>
  import("./modals/ProfileCompleteModal")
);

const cookies = new Cookies();

const Header = ({ isDetailPage = false, searchType = "", prdId, disId }) => {
  const dispatch = useDispatch();
  var expiry = new Date();
  expiry.setDate(expiry.getDate() + 365);
  const [showCongratulationModal, setShowCongratulationModal] = useState(false);
  const currentUser = useSelector((state) => state.login.currentUser);
  const [leftSideMenu, setLeftSideMenu] = useState(false);
  const [mblBackDrop, setMblBackDrop] = useState(false);
  const [showCompletionModal, setShowCompletionModal] = useState(false);

  const fetchUserDetailFromServer = (apiname, parameter = {}) => {
    return fireApi
      .callApiWithToken(
        apiname,
        parameter,
        currentUser.token,
        currentUser._id,
        dispatch
      )
      .then((res) => {
        if (!res || !res.data || !res.data.status) return;

        dispatch(
          allActions.loginActions.currentUserToStore({
            ...currentUser,
            show_bonus: 0,
          })
        );

        if (res && res.token_refreshed) {
          let expiry = new Date();
          expiry.setDate(expiry.getDate() + 365);
          cookies.set("token", res.token, { path: "/", expires: expiry });
          dispatch(
            allActions.loginActions.currentUserToStore({
              ...currentUser,
              token: res.token,
            })
          );
        }
        let apiResponse = res.data.data;
        if (apiResponse) {
          if (apiResponse.show_bonus) {
            setShowCongratulationModal(true);
          }
          dispatch(
            allActions.loginActions.currentUserToStore({
              ...currentUser,
              ...apiResponse,
            })
          );
        }
      });
  };

  const hideCongratulationModal = () => {
    setShowCongratulationModal(false);
    fetchUserDetailFromServer("users/change_show_bonus");
  };

  useEffect(() => {
    const user_type_cookie = cookies.get("user_type");
    const userToken = cookies.get("token");
    if (!user_type_cookie && user_type_cookie !== "user") {
      dispatch(allActions.loginActions.loginAsGuest());
    }
  }, []);

  useEffect(() => {
    if (currentUser && currentUser.show_bonus) {
      setShowCongratulationModal(true);
    }
  }, [currentUser]);

  useEffect(() => {
    if (
      currentUser._id !== undefined &&
      currentUser._id !== 101 &&
      currentUser.profile_completion !== 100
    ) {
      if (!showCongratulationModal) {
        if (
          !cookies.get("profileCompletionShowed") ||
          cookies.get("profileCompletionShowed") != 1
        ) {
          let expiry = new Date();
          expiry.setDate(expiry.getDate() + 1);
          setTimeout(function () {
            setShowCompletionModal(true);
            cookies.set("profileCompletionShowed", 1, {
              path: "/",
              expires: expiry,
            });
          }, 30000);
        }
      }
    }
  }, [currentUser]);

  useEffect(() => {
    setTimeout(() => {
      setLeftSideMenu(mblBackDrop);
    }, 10);
  }, [mblBackDrop]);

  return (
    <LayoutConsumer>
      {({ dynamicUrl, scroll, hdrStkyHeight }) => {
        return (
          <>
            <header className={`${scroll ? "sticky-header" : "normal-header"}`}>
              <Navbar className="top-header">
                <Container>
                  <Navbar.Brand className="brand-Logo">
                    <Blink to="/" as="/" className="p-0">
                      <span className="d-none d-sm-inline-block logo-wrapper">
                        <Image
                          loader={imageLoader}
                          src={`${RootImgUrl}appImage/web-osudpotro-logo.png`}
                          alt="osudpotro"
                          className="align-top"
                          width={250}
                          height={55}
                          lazy="true"
                        />
                      </span>
                      <span className="d-inline-block d-sm-none logo-wrapper-m">
                        <Image
                          loader={imageLoader}
                          src={`https://cdn.osudpotro.com/icons/LogoWhite.webp?w=640`}
                          alt="osudpotro"
                          className="align-top"
                          width={120}
                          height={30}
                          lazy="true"
                        />
                      </span>
                    </Blink>
                  </Navbar.Brand>
                  <Form
                    inline
                    className="top-schBar"
                    onSubmit={(e) => e.preventDefault()}
                  >
                    <Search
                      searchType={searchType}
                      isDetailPage={isDetailPage}
                      prdId={prdId}
                      disId={disId}
                    />
                  </Form>

                  <Nav className="headerTools">
                    <Button
                      variant="primary"
                      className="menu-icon d-block d-sm-none"
                      onClick={() =>
                        setMblBackDrop((currMblBackDrop) => !currMblBackDrop)
                      }
                    >
                      <i className="fa">&#xf0c9;</i>
                    </Button>

                    <Blink
                      to="/track-order"
                      className="d-none d-sm-flex nav-track"
                    >
                      <i className="mat-icon truck-icon"></i>
                      <span className="label">
                        <span>Track</span> Your Order
                      </span>
                    </Blink>

                    <Cart />
                    <Profile />
                  </Nav>
                </Container>
              </Navbar>
              <TopNavbar
                dynamic={dynamicUrl}
                mblMenuState={{
                  leftSideMenu,
                  mblBackDrop,
                  setLeftSideMenu,
                  setMblBackDrop,
                }}
              />
            </header>

            <CongratulationModal
              showModal={showCongratulationModal}
              hideModal={hideCongratulationModal}
            />
            <ProfileCompleteModal
              showModal={showCompletionModal}
              hideModal={setShowCompletionModal}
            />
          </>
        );
      }}
    </LayoutConsumer>
  );
};

export default Header;
