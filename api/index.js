import axios from "axios";
import Cookies from "universal-cookie";
import { http, imgHttp, paymentUrl } from "../constants/const";
var FormData = require("form-data");
const cookies = new Cookies()

const handleAddMoney = (parameters) => {
  return axios.post(paymentUrl, parameters).then((res) => {
    return res;
  });
};

const callApi = (apiName, parameters = {}) => {
  return http.post(apiName, parameters).then((res) => {
    http.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
     //http.defaults.headers.common['x_api_token'] = `b3N1ZHBvdHJvLXRva2VuLWZvci1nZW5lcm91cy1jdXN0b21lcg`;
    return res;
  });
};

const callGetApi = (apiName, parameters = {}) => {
  return http.get(apiName, parameters).then((res) => {
    return res;
  });
};

const callPostApi = (apiName, parameters = {}) => {
  return http.post(apiName, parameters).then((res) => {
    return res;
  });
};

const callImageApi = (apiName, parameters = {}) => {
  return imgHttp.post(apiName, parameters).then((res) => {
    imgHttp.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
    return res;
  });
};

const storeRefreshToken = ({ res, dispatch, allActions, cookies }) => {
	var expiry = new Date();
  expiry.setDate(expiry.getDate() + 365);
  const newToken = res.data.data.token
  http.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
  cookies.set('token', newToken, {path: '/',expires: expiry});
};

const callApiWithToken = async (
  apiName,
  parameters = {},
  currentToken,
  _id = "",
  dispatch = null,
  postType = 'post'
) => {
  if (!currentToken || !currentToken.length) {
    return await { no_token: true };
  }
  http.defaults.headers.common['Authorization'] = `Bearer ${currentToken}`;
  const config = { headers: { 'Access-Control-Allow-Origin':'*','Authorization': `Bearer ${currentToken}` } }
  
  let params = parameters;
  if(postType === 'get') {
    params = {
      params: parameters
    }
  }

  return await http[postType](apiName, params,config)
    .then(async (res) => {
      // if token expires from backend, then refresh the token and again fire the api
      if (res.data && res.data.statusCode === 401) {
        const apiNameForRefreshToken = "common/refresh_jwt";
        let userID = (_id !== "" && _id !== "null" && _id !== null && _id !== undefined ) ? _id : 101
        return await callApi(apiNameForRefreshToken, { user_id: userID }).then((res) => {
          const newToken = res.data && res.data.data && res.data.data.token;
          if (newToken) {
            http.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
            return callApiWithToken(apiName, parameters, newToken, _id,dispatch,postType).then(
              (finalRes) => {
                  console.log('refreshed');
                  // storeRefreshToken({ res, dispatch, allActions, cookies })
                return { ...finalRes, token_refreshed: true, token: newToken };
              }
            );
          } else {
            return { no_token: true };
          }
        })
      }
      return await res
    }).catch(error => {
      console.log('ERROR:',error.response.data)
    })
}



const uploadImages = async ({
  images = [],
  apiName,
  parameters = {},
  currentToken,
  _id = "",
  image_id = "prescription_files"
}) => {
  var formData = new FormData()
  images.forEach((img) => {
    formData.append(image_id, img)
  })

  if (!currentToken || currentToken === '') {
    return await { no_token: true }
  }
  imgHttp.defaults.headers.common['Authorization'] = `Bearer ${currentToken}`;
  return imgHttp
    .post(apiName, formData, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Content-Type": "multipart/form-data",
        Accept: "application/json",
        type: "formData"
      }

    })
    .then((res) => {
      // if token expires from backend, then refresh the token and again fire the api
      if (res.data && res.data.statusCode === 401) {
        const apiNameForRefreshToken = "common/refresh_jwt"
        return callApi(apiNameForRefreshToken, { user_id: _id }).then((res) => {
          const newToken = res.data && res.data.data && res.data.data.token
          if (newToken) {
            imgHttp.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
            return callApiWithToken(apiName, parameters, newToken, _id).then(
              (finalRes) => {
                return { ...finalRes, token_refreshed: true, token: newToken }
              }
            )
          } else {
            return { no_token: true }
          }
        })
      }
      return res
    })
}

export default {
  callApi,
  callGetApi,
  callPostApi,
  callImageApi,
  callApiWithToken,
  handleAddMoney,
  uploadImages
}
