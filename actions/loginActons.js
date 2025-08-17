import Cookies from "universal-cookie";
import fireApi from "../api";
import {
    GET_CURRENT_USER, LOGOUT_USER, SET_CURRENT_USER,
    UPDATE_CURRENT_USER
} from './types';

const cookies = new Cookies();

const getCurrentUser = () => {
    return {type: GET_CURRENT_USER }
}

const currentUserToStore = (userData) => {
    return {
        type: SET_CURRENT_USER,
        userData: userData
    }
}

const loginAsGuest = () => (dispatch) => fireApi.callApi("users/guest_login")
      .then(({ data }) => {
        let expiry = new Date()
        expiry.setDate(expiry.getDate() + 365)
        cookies.set("user_type", "guest_user", { path: "/", expires: expiry });
        cookies.set("token", data.data.token, { path: "/", expires: expiry });
        cookies.set("user_id", data.data._id, { path: "/", expires: expiry });
        dispatch({
            type: SET_CURRENT_USER,
            userData: data.data
        })
      }
) 


const updateCurrentUser = (userData) => {
    return {
        type: UPDATE_CURRENT_USER,
        userData: userData
    }
}

const logOutUser = () => {
    return {
        type: LOGOUT_USER
    }
}


export default {
    loginAsGuest,
    getCurrentUser,
    currentUserToStore,
    updateCurrentUser,
    logOutUser
}