/* eslint-disable no-undef */
/* eslint-disable arrow-body-style */
/* eslint-disable prefer-destructuring */
/* eslint-disable no-return-await */
/* eslint-disable no-param-reassign */
/* eslint-disable no-underscore-dangle */
import { useEffect, useState } from "react";
import { Nav } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "universal-cookie";
import allActions from "../actions";
import fireApi from "../api";
import { RootImgUrl } from "../constants/const";
import { emptyLogState } from "../helpers/functions";
import Blink from "./Blink";

const cookies = new Cookies();

const NavProfile = () => {
  const currentUser = useSelector((state) => state.login.currentUser);
  const [userDetails, setUserDetails] = useState(null);
  const [greetText, setGreetText] = useState("Login/");
  const [accountUrl, setAccountUrl] = useState("/login");
  const [userText, setUserText] = useState("Register");
  const dispatch = useDispatch();
  const userType = cookies.get("user_type");

  const getGuestUser = async () => {
    return await fireApi.callApi("users/guest_login").then(async ({ data }) => {
      const token = data.data.token;
      data.data.userType = "guest_user";
      const expiry = new Date();
      expiry.setDate(expiry.getDate() + 365);
      cookies.set("token", token, { path: "/", expires: expiry });
      cookies.set("user_id", data.data._id, { path: "/", expires: expiry });
      cookies.set("user_type", "guest_user", { path: "/", expires: expiry });
      dispatch(allActions.loginActions.currentUserToStore(data.data));
      return token;
    });
  };

  const handleLogout = async (isReload = true) => {
    await emptyLogState(dispatch);
    await getGuestUser();
    if (isReload) window.location.reload();
  };

  useEffect(() => {
    if (currentUser.userType === "user") {
      const userImage =
        currentUser?.image?.length > 0 ? currentUser.image : null;
      setUserDetails({ ...currentUser, image: userImage });
    }
  }, [currentUser]);

  useEffect(() => {
    if (userDetails?._id && userDetails?._id !== 101) {
      if (userType === "user") {
        const userName =
          userDetails.name?.length > 0 ? userDetails.name : "User";
        setGreetText("Hello,");
        setAccountUrl("/profile");
        setUserText(userName);
      }
    }
  }, [userDetails, userType]);

  return (
    <div className="profile-navigator mr-2 mr-md-0">
      <Blink to={accountUrl} className="account-link profile-navigator pr-0">
        <span className="label">
          <span>{greetText}</span>
          <p className="user-name" title={userText}>
            {currentUser && currentUser._id === 101 ? "Register" : userText}
          </p>
        </span>
        {userDetails !== null &&
        userDetails.image !== "" &&
        userDetails.image !== undefined &&
        userDetails.image !== null ? (
          <div
            className="login-icon"
            style={{
              backgroundImage: `url(${RootImgUrl}${userDetails.image})`,
            }}
          />
        ) : (
          <i className="fa login-icon">&#xf007;</i>
        )}
      </Blink>

      {currentUser?.userType === "user" && (
        <div className="profile-dropdown-content">
          <Nav.Item as="li">
            <Blink to="/profile" as="/profile">
              <i className="fa mr-2">&#xf2bd;</i>Profile
            </Blink>
            <a className="nav-link" onClick={() => handleLogout()}>
              <i className="fa mr-2">&#xf011;</i> Logout
            </a>
          </Nav.Item>
        </div>
      )}
    </div>
  );
};

export default NavProfile;
