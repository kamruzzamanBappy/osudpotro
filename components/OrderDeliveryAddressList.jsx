import dynamic from 'next/dynamic';
import { useEffect, useState } from "react";
import { Col, Container, Row } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "universal-cookie";
import allActions from "../actions";
import fireApi from "../api";
const AddAddressModal = dynamic(() => import('../components/modals/AddAddressModal'));
const GeneralAlertModal = dynamic(() => import('../components/GeneralAlertModal'));


const cookies = new Cookies();

const OrderDeliveryAddressList = () => {
  const dispatch = useDispatch();

  const currentUser = useSelector((state) => state.login.currentUser);
  const addressBookRedux =
    useSelector((state) => state.login.currentUser.addressBook) || [];

  const addressFromGoogleRedux =
    useSelector((state) => state.login.currentUser.addressFromGoogle) || "";
  const [addressBook, setAddressBook] = useState(addressBookRedux || []);
  const [addAddress, setAddAddress] = useState( false);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [deleteAddressId, setDeleteAddressId] = useState("");
  const [deleteAddressIndex, setDeleteAddressIndex] = useState("");

  const [classifiedAddress, setClassifiedAddress] = useState({
    primary: [],
    other: [],
  });

  const [editData, setEditData] = useState({});

  const fetchAddressesFromServer = (apiname, parameter = {}) => {
    return fireApi
      .callApiWithToken(
        apiname,
        parameter,
        currentUser.token || cookies.get("token"),
        currentUser._id || cookies.get("user_id")
      )
      .then((res) => {
        if (!res || !res.data || !res.data.status) return;

        if (res && res.token_refreshed) {
          var expiry = new Date()
          expiry.setDate(expiry.getDate() + 365)
          cookies.set("token", res.token, { path: "/", expires: expiry })
          dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, token: res.token }))
        }
        let apiResponse = res.data.data;

        if (apiResponse) {
          setAddressBook(apiResponse);
          dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, addressBook: apiResponse }));
        }
      });
  };

  useEffect(() => {

    if (currentUser.userType === "user") {
      fetchAddressesFromServer("address/get_all");
    }
  }, [currentUser]);

  useEffect(() => {
    if (addressBookRedux && addressBookRedux.length) {
      setAddressBook(addressBookRedux);
    }
  }, [addressBookRedux])

  useEffect(() => {
    if (addressBook && addressBook.length) {
      let tmpObject = {}
      addressBook.map((item, index) => {
        let tmpItem = { ...item, addressBookIndex: index }
        if (item.is_primary && item.is_primary !== "0") {
          tmpObject["primary"] = [tmpItem];
        } else {
          tmpObject["other"] = tmpObject["other"]
            ? [...tmpObject["other"], tmpItem]
            : [tmpItem]
        }
      });
      setClassifiedAddress(tmpObject)
      if (!addressFromGoogleRedux || !addressFromGoogleRedux.length) {
        setAddAddress(false)
      } else {
        setAddAddress(true)
      }
    }
  }, [addressBook]);

  const deleteAddress = (address_id, addressIndex) => {
    if (address_id) {
      return fireApi
        .callApiWithToken(
          "address/delete",
          { address_id: address_id },
          currentUser.token || cookies.get("token"),
          currentUser._id || cookies.get("user_id")
        )
        .then((res) => {
          if (!res || !res.data || !res.data.status) return;
          if (res && res.token_refreshed) {
            var expiry = new Date()
            expiry.setDate(expiry.getDate() + 365)
            cookies.set("token", res.token, { path: "/", expires: expiry })
            dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, token: res.token }))
          }
          
          let apiResponse = res.data;
          if (apiResponse) {
            if (apiResponse.status) {
              let tmpAddressBook = [...addressBook];
              tmpAddressBook.splice(addressIndex, 1);
              setAddressBook(tmpAddressBook);
              dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, addressBook: tmpAddressBook }));
            }
            if (apiResponse.data) {
              dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, addressBook: apiResponse.data }));
            }
            setShowAlertModal(false)
          }
        });
    } else {
      return;
    }
  };

  const handleOrderEdit = (address) => {
    setAddAddress(true);
    setEditData(address);
  }
  const onCloseAlertModal = () => {
    setShowAlertModal(false)
  };

  const handleAddresDeleteModalShow = (address_id, addressIndex) => {
    setShowAlertModal(true)
    setDeleteAddressId(address_id)
    setDeleteAddressIndex(addressIndex)
  }

  return (
    <>
      <Container>
        <Row className="address-area">
          <Col>
            <span>Primary Address</span>
            {classifiedAddress &&
              classifiedAddress["primary"] &&
              classifiedAddress["primary"].map((item) => (
                <Row>
                  <Col className="adress-name" xs={10}>
                    {item.address}
                  </Col>
                  <Col
                    className="adress-actiom-icon text-right"
                    xs={2}
                  >
                    <i className="fa"
                      onClick={() => handleOrderEdit(item)}
                    >&#xf303;</i>
                    <i
                      className="fa"
                      onClick={() => handleAddresDeleteModalShow(item._id, item.addressBookIndex)}
                    >&#xf2ed;</i>
                  </Col>
                </Row>
              ))}
          </Col>
        </Row>
        <Row className="address-area other-adddress">
          <Col>
            <span>Other Address</span>
            {classifiedAddress &&
              classifiedAddress["other"] &&
              classifiedAddress["other"].map((item, addressIndex) => (
                <Row key={addressIndex}>
                  <Col className="adress-name" xs={10}>
                    {item.address}
                  </Col>
                  <Col
                    className="adress-actiom-icon text-right"
                    xs={2}
                  >
                    <i className="fa" onClick={() => handleOrderEdit(item)}>&#xf303;</i>
                    <i
                      className="fa"
                      onClick={() => handleAddresDeleteModalShow(item._id, item.addressBookIndex)}
                    >&#xf2ed;</i>
                  </Col>
                </Row>
              ))}
          </Col>
        </Row>
        <Row className="address-area">
          <Col lg={12} sm={12} className="add-address-action">
            <button
              className="add-address-button"
              onClick={handleOrderEdit}
            >
              Add Address
            </button>
          </Col>
        </Row>
      </Container>
      <AddAddressModal
        show={addAddress}
        handleShow={setAddAddress}
        editData={editData}
      />
      <GeneralAlertModal
        show={showAlertModal}
        buttonText="Yes"
        message="Are you sure that you want to delete this address?"
        handleModalClose={onCloseAlertModal}
        handlePositiveAction={
          () => deleteAddress(deleteAddressId, deleteAddressIndex)
        }
      />
    </>
  );
};

export default OrderDeliveryAddressList;
