import { createContext, useEffect, useState } from 'react';
import Cookies from "universal-cookie";
import allActions from '../actions';
let Context = null;
const cookies = new Cookies();
const { Provider, Consumer } = Context = createContext()

const UserProvider = ({ children }) => {

  const [user, setUser] = useState({})
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const getGuestUser = async () => {
    const userToken = cookies.get("token");
    if (userToken) {
      dispatch(
        allActions.loginActions.currentUserToStore({
          ...currentUser,
          token: userToken,
        })
      );
      cookies.set("user_type", "guest_user", { path: "/", expires: expiry });
      return userToken;
    }

    return await fireApi
      .callApi("users/guest_login")
      .then(async ({ data }) => {
        const token = data.data.token;
        cookies.set("user_type", "guest_user", { path: "/", expires: expiry });
        cookies.set("token", token, { path: "/", expires: expiry });
        cookies.set("user_id", data.data._id, { path: "/", expires: expiry });

        dispatch(allActions.loginActions.currentUserToStore(data.data));
        return token;
      })
  }

  useEffect(() => {
    const user_type_cookie = cookies.get("user_type")
    if (!user_type_cookie || user_type_cookie !== "user") {
      getGuestUser()
    }
    var lister = window.addEventListener("scroll", () => {
      setScroll(window.scrollY > 50)
    })
    return () => {
      window.removeEventListener("scroll", lister)
    }
  }, [])


  return (
    <Provider value={{ user, isAuthenticated }}>
      {children}
    </Provider>
  )

}

export { UserProvider, Consumer as UserConsumer, Context as UserContext };

