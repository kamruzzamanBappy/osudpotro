/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-undef */
/* eslint-disable no-param-reassign */
/* eslint-disable consistent-return */
/* eslint-disable no-unused-vars */
/* eslint-disable vars-on-top */
/* eslint-disable no-var */
/* eslint-disable no-return-await */
/* eslint-disable no-underscore-dangle */
/* eslint-disable prettier/prettier */
import { debounce } from "lodash";
import styled from "styled-components";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "universal-cookie";
import allActions from "../actions";
import fireApi from "../api";
import FormModal from "./modals/FormModal";
import SearchContainer from "./SearchContainer";

const cookies = new Cookies();

const SearchComponent = () => {
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.login.currentUser);
  const [searchValue, setSearchValue] = useState("");
  const [fetchNo, setFetchNo] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [searchData, setSearchData] = useState([]);
  const [hasContent, setHasContent] = useState(false);
  const [onFocus, setOnFocus] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [fetching, setFetching] = useState(false);

  const handleSearch = async (event, firstClick = false) => {
    if (searchData.length > 0 && firstClick && event.target.value === "") {
      firstClick = false;
      return;
    }
    const query = !firstClick ? event.target.value : "a";
    if (event !== undefined && event.key === "Enter") {
      return;
    }
    // if (event !== undefined && event.target.value === "" && !firstClick) { setHasContent(false); return; }
    if (event !== undefined) {
      setSearchValue(query);
      localStorage.setItem("searchStringClick", event.target.value);
      localStorage.setItem("searchStringScroll", event.target.value);
    }
    setFetching(true);

    const apiName = "home/search_sql";
    const params = {
      needle: query,
      page: fetchNo,
      limit: 20,
    };

    if (firstClick) {
      setHasContent(true);
    }

    return await fireApi
      .callApiWithToken(
        apiName,
        params,
        currentUser.token || cookies.get("token"),
        currentUser._id || cookies.get("user_id")
      )
      .then(
        (res) => {
          if (!res || !res.data || !res.data.status) {
            setSearchData([]);
            setFetching(false);
            return;
          }
          if (res && res.token_refreshed) {
            var expiry = new Date();
            expiry.setDate(expiry.getDate() + 365);
            cookies.set("token", res.token, { path: "/", expires: expiry });
            dispatch(
              allActions.loginActions.currentUserToStore({
                ...currentUser,
                token: res.token,
              })
            );
          }

          setFetching(false);
          setSearchData(
            Array.isArray(res.data.data)
              ? res.data.data[0].item_data
              : res.data.data.item_data
          );
          setHasMore(false);

          if (event !== undefined) {
            setHasContent(event.target.value !== "" || firstClick);
          }
        },
        (err) => {
          setFetching(false);
        }
      );
  };

  const myRef = useRef();
  const handleClickOutside = (e) => {
    if (!myRef.current.contains(e.target)) {
      setOnFocus(false);
    }
  };

  const addSearchQuery = (isClicked = 0) => {
    fireApi
      .callApiWithToken(
        "home/add_user_search",
        { search_string: searchValue, is_successful: isClicked },
        currentUser.token || cookies.get("token"),
        currentUser._id || cookies.get("user_id")
      )
      .then((res) => {
        if (!res || !res.data || !res.data.status) {
          return;
        }
        if (res && res.token_refreshed) {
          var expiry = new Date();
          expiry.setDate(expiry.getDate() + 365);
          cookies.set("token", res.token, { path: "/", expires: expiry });
          dispatch(
            allActions.loginActions.currentUserToStore({
              ...currentUser,
              token: res.token,
            })
          );
        }
      });
  };

  const handleOnClick = () => {
    setOnFocus(false);
    const query = localStorage.getItem("searchStringClick");
    if (query && query !== "") {
      addSearchQuery(1);
      localStorage.setItem("searchStringClick", "");
    }
  };

  const handleClickInside = (event) => setOnFocus(true);

  const onHandleInputClick = (event) => {
    if (event.target.value === "") {
      handleSearch(event, true);
    }
  };

  const handleModalShow = () => {
    setOnFocus(false);
    if (currentUser._id === undefined || currentUser._id === "101") {
      setShowAlertModal(true);
    } else {
      setShowModal(true);
    }
  };

  const debouncedEventHandler = useMemo(
    () => debounce(handleSearch, 800),
    [searchValue, searchData, hasMore, hasContent]
  );

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  });

  return (
    <>
      <div
        className="search-component"
        style={{ position: "relative" }}
        ref={myRef}
      >
        <span className="search-container" onClick={handleClickInside}>
          <div className="search-wrapper">
            <span className="search-icon">
              <i className="fa">&#xf002;</i>
            </span>
            <input
              className={`search-input ${
                hasContent && onFocus ? "searching" : ""
              }`}
              minLength={1}
              onChange={debouncedEventHandler}
              onClick={onHandleInputClick}
              placeholder="Find your medicine"
            />
            <SearchButton>Search</SearchButton>
          </div>
        </span>
        {hasContent && onFocus ? (
          <SearchContainer
            searchData={searchData}
            hasMore={hasMore}
            searchValue={searchValue}
            handleSearch={handleSearch}
            handleModalShow={handleModalShow}
            handleOnClick={handleOnClick}
            addSearchQuery={addSearchQuery}
            fetching={fetching}
          />
        ) : (
          <></>
        )}
      </div>
      <FormModal
        show={showModal}
        handleModalClose={() => setShowModal(false)}
      />
    </>
  );
};

export default SearchComponent;

const SearchButton = styled.button`
  @media (max-width: 576px) {
    display: none;
  }
  margin: 1px 0;
  border: none;
  outline: none;
  padding: 8px 20px;
  font-size: 1rem;
  font-weight: 600;
  color: #ffffff;
  background-color: #00b8a2;
  border-radius: 6px;
`;
