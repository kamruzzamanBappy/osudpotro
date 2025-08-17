import dynamic from 'next/dynamic';
import { useEffect, useState } from "react";
import { Col, Container, Row } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "universal-cookie";
import allActions from "../actions";
import fireApi from "../api";
const AddAddressModal = dynamic(() => import('../components/modals/AddAddressModal'));
const GeneralAlertModal = dynamic(() => import('../components/modals/GeneralAlertModal'));
const cookies = new Cookies();

const OrderDeliveryAddressList = ({addAddress, setAddAddress,edit,setEdit}) => {
  const dispatch = useDispatch()

  const currentUser = useSelector((state) => state.login.currentUser)
  const addressBookRedux =
    useSelector((state) => state.login.currentUser.addressBook) || [];
  const [addressBook, setAddressBook] = useState(addressBookRedux || []);
  
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [deleteAddressId, setDeleteAddressId] = useState("");
  const [deleteAddressIndex, setDeleteAddressIndex] = useState(0);

  const [classifiedAddress, setClassifiedAddress] = useState({
    primary: [],
    other: []
  })


  useEffect(() => {
    if (addressBookRedux && addressBookRedux.length) {
      setAddressBook(addressBookRedux)
    }
  }, [addressBookRedux])

  useEffect(() => {
    if (addressBook && addressBook.length) {
      let tmpObject = {}
      addressBook.map((item, index) => {
        let tmpItem = { ...item, addressBookIndex: index };
        if (item.is_primary && item.is_primary !== 0) {
          tmpObject["primary"] = [tmpItem];
        } else {
          tmpObject["other"] = tmpObject["other"]
            ? [...tmpObject["other"], tmpItem]
            : [tmpItem]
        }
      })
      setClassifiedAddress(tmpObject)
    }
  }, [addressBook])

  const deleteAddress = (address_id, addressIndex) => {
    if (address_id) {
      return fireApi
        .callApiWithToken(
          "address/delete",
          { address_id: address_id },
          currentUser.token,
          currentUser._id
        )
        .then((res) => {
          if (!res || !res.data || !res.data.status) return
          
          if (res && res.token_refreshed) {
            var expiry = new Date()
            expiry.setDate(expiry.getDate() + 365)
            cookies.set("token", res.token, { path: "/", expires: expiry })
            dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, token: res.token }))
          }

          let apiResponse = res.data;
          if (apiResponse) {
            if (apiResponse.status) {
              let tmpAddressBook = [...addressBook]
              tmpAddressBook.splice(addressIndex, 1)
              setAddressBook(tmpAddressBook)
              dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, addressBook: tmpAddressBook,profile_completion:apiResponse.data.profile_completion }))
            }
            setShowAlertModal(false)
          }
        })
    } else {
      return
    }
  }

  const handleOrderEdit = (address) => {
    setAddAddress(true)
    setEdit(address._id)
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
              classifiedAddress["primary"].map((item, index) => (
                <Row key={index}>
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
                      data-id = {JSON.stringify(item)}
                      className="fa"
                      onClick={() => handleAddresDeleteModalShow(item._id, item.addressBookIndex)}
                    >&#xf2ed;</i>
                  </Col>
                </Row>
              ))}
          </Col>
        </Row>
      </Container>
      <AddAddressModal
        show={addAddress}
        handleShow={setAddAddress}
        edit={edit}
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

export default OrderDeliveryAddressList
