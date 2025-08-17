
import Cookies from "universal-cookie";
import allActions from "../actions";
const cookies = new Cookies();

export const getListProps = item => {
    return {
        // imageToShow: item.dis_image || item.images || item.images[0].img,
        name: item.dis_name ||item.brand_name || item.prod_name || item.item_name,
        price: !!item.inventory && item.inventory[0] && item.inventory[0].price,
        regular_price: !!item.inventory && item.inventory[0] && item.inventory[0].regular_price,
        discount: !!item.inventory && item.inventory[0] && item.inventory[0].discount || 0,
        itemId: item._id,
        manufacturer: item.manufacturer_name,
        manufacturer_alias: item.manufacturers_alias,
    }
}

export const getBaseUrl = (req) => {
    if (typeof window !== 'undefined') {
      return window.location.origin;
    }
    return req.protocol + "://" + req.headers.host + req.originalUrl
}

export const parseCookies = (request) => {
    const list = {};
    const cookieHeader = request.headers?.cookie;
    if (!cookieHeader) return list;

    cookieHeader.split(`;`).forEach(function(cookie) {
        let [ name, ...rest] = cookie.split(`=`);
        name = name?.trim();
        if (!name) return;
        const value = rest.join(`=`).trim();
        if (!value) return;
        list[name] = decodeURIComponent(value);
    });

    return list;
}

export const  checkResponseAndAuthState =  (res,dispatch,user = null) => {
    if (!res || !res.data ) return false;
    // if(!res.data.status){
    //     Swal.fire('Error', res.data.message, 'error')
    //     return;
    // }

    if (res && res.token_refreshed) {
        let expiry = new Date()
        expiry.setDate(expiry.getDate() + 365)
        cookies.set("token", res.token, { path: "/", expires: expiry })
        if(!!user)  dispatch(allActions.loginActions.currentUserToStore({ ...user, token: res.token }))
    }
    return true;
}

export const toFloat = (number) => Math.round(number * 100) / 100

export const emptyLogState = async (dispatch) =>{
    const cookieExpireTime = new Date(Date.now() - 2592000)
    cookies.remove("token", { path: "/", expires: cookieExpireTime });
    cookies.remove("user_id", { path: "/", expires: cookieExpireTime });
    cookies.remove("user_type", { path: "/", expires: cookieExpireTime });
    cookies.remove("selectedAddress", { path: "/", expires: cookieExpireTime });
    cookies.remove("diagnosticCartUpdatedAt", { path: "/", expires: cookieExpireTime });
    const itemTobeCart = cookies.get('itemTobeCart')
    if(!!itemTobeCart){
        cookies.remove('itemTobeCart', { path: "/"})
    }
    localStorage.removeItem('customerOrder')
    localStorage.removeItem('persist:root');
    await dispatch(allActions.loginActions.logOutUser())
    await dispatch(allActions.cartActions.emptyCart())
    await dispatch(allActions.diagnosticActions.emptyCart())
    await dispatch(allActions.placeOrderActions.emptyOrderData())
    await dispatch(allActions.diagnosticActions.emptyOrderData())
    await dispatch(allActions.diagnosticActions.removePatientAddresses())
}