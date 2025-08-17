import Cookies from "universal-cookie";
const cookies = new Cookies();

export const userId = cookies.get("user_id");
export const userToken = cookies.get("token");
export const userType = cookies.get("user_type");

export const set = (params) => cookies.set(params);
