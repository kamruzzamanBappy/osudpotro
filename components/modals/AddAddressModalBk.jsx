import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api";
import { find, map } from 'lodash';
import Image from 'next/image';
import { useEffect, useState } from "react";
import { Button, Modal } from "react-bootstrap";
import Geocode from "react-geocode";
import { useDispatch, useSelector } from "react-redux";
import styled from "styled-components";
import Swal from 'sweetalert2';
import Cookies from "universal-cookie";
import allActions from "../../actions";
import fireApi from "../../api";
import { mapApiKey, mapApiKeyServer } from "../../config";
import { imgHttp } from "../../constants/const";
import { checkResponseAndAuthState } from "../../helpers/functions";
import { imageLoader, shimmer, toBase64 } from "../../helpers/utils";
const MapMarkerIconDrag = "/assets/images/OsudpotroMapMarkerDrag.png";
const MapMarkerIcon = "/assets/images/OsudpotroMapMarker.png";
Geocode.setApiKey(mapApiKeyServer);

const cookies = new Cookies()
const mapStyles = { height: "200px", width: "100%" }
const { loginActions } = allActions

const AddAddressModal = ({
  show = false,
  handleShow,
  edit = "",
  fromCheckout = false,
  forCustomer = false,
  customerOrderAddress = null,
  setCustomerOrderAddress = null
}) => {
  let currentUser = useSelector((state) => state.login.currentUser)
  const dispatch = useDispatch();
  const [currentCords, setCurrentCords] = useState({});
  const [formattedAddress, setFormattedAddress] = useState("");
  const [addressErrorMsg, setAddressErrorMsg] = useState("");
  const [locateMe, setLocateMe] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [popup, setPopup] = useState(false)
  const [loading, setLoading] = useState(false)
  const [isFormInValid, setFormValidity] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [clickedOn, setClickedOn] = useState('')


  const InputGroup = styled.div`
    display: grid;
    grid-template-columns: 80px 80px 80px;
    grid-gap: 10px;

    label {
        position: relative;
        height: 35px;
        place-content: center;
        display: grid;
        margin-bottom: 0;
        border: 1px solid #ccc;
        border-radius: 3px;
        cursor:pointer;
        &.selected{
            background-color: rgb(59 176 161 / 25%);
            border-color: rgb(2 97 108 / 50%);
            color: #015f6b;
        }
        input {
            appearance: none;
            position: absolute;
            left: 0;
            top: 0;
            width: 2px;
            height: 2px;
            border: 0 !important;
            &.form-control{
                background:none !important;
                :focus {
                    box-shadow: none !important;
                }
            }
        }
    }
  `
  let defaultFormData = {
    name: '',
    number: '',
    division: { name: '' },
    district: { name: '' },
    thana: { name: '' },
    address: '',
    address_type: 'home',
    primary: true,
  }

  const [selectionData, setSelection] = useState({
    division: [],
    district: [],
    thana: [],
  })

  const [mapIcon, setMapIcon] = useState({
    url: MapMarkerIcon,
    scaledSize: { width: 50, height: 54 }
  })

  const [formData, setFormData] = useState(defaultFormData)

  const [formErrors, setFormErrors] = useState({
    name: '',
    number: '',
    division: '',
    district: '',
    thana: '',
    address: '',
    address_type: ''
  })
  const [loacationStatus, setLocationStatus] = useState(1);
  const modalLabel = forCustomer ? 'Customer' : ''

  const validateForm = async () => {
    await map(formData, (val, key) => {
      if (['division', 'district', 'thana'].includes(key)) {
        validateField(key, val.name)
      } else {
        validateField(key, val)
      }

    })

    const isInvalid = !!find(formErrors, pop => pop !== '')
    await setFormValidity(isInvalid)

    if (!submitted) {
      setSubmitted(true)
    }
    if (isInvalid) return false;

    const { name, number, division, district, thana, address, primary } = formData

    await imgHttp.get('address/get_map_by_address', {
      params: { address: address }
    }).then((res) => {

      if (!checkResponseAndAuthState(res, dispatch, currentUser)) return;
      if (!res.data.status) {
        Swal.fire('Error', res.data.message, 'error')
        return;
      }
      const { lat, lng } = res.data.data[0].geometry.location
      setCurrentCords({ lat, lng })
      return { lat, lng }
    }, (error) => {
      console.log(error);
    }).then(async response => {

      let apiName = !!edit ? "address/update" : "address/add_new";

      const data = {
        lat: response.lat,
        long: response.lng,
        name,
        address,
        contact: `+88${number}`,
        is_primary: primary ? 1 : 0,
        division_id: division.id,
        district_id: district.id,
        thana_id: thana.id,
        address_type: formData.address_type,
        is_diagnostic: 0,
      }
      if (!!edit) {
        data.address_id = edit
      }

      if (forCustomer) {
        data.division_name = division.name,
          data.district_name = district.name,
          data.thana_name = thana.name,
          setCustomerOrderAddress(data)
        localStorage.setItem('customerOrderAddress', JSON.stringify(data))
        handleShow(false)
        return
      }

      await fireApi.callApiWithToken(
        apiName,
        data,
        cookies.get("token"),
        cookies.get("user_id")
      )
        .then(async res => {
          if (!res || !res.data) return;
          if (!res.data.status) {
            setAddressErrorMsg(res.data.message)
            return;
          }
          if (res && res.token_refreshed) {
            var expiry = new Date()
            expiry.setDate(expiry.getDate() + 365)
            cookies.set("token", res.token, { path: "/", expires: expiry })
            dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, token: res.token }))
          }
          handleShow(false)
          setFormData(defaultFormData)
          const address = await fetchAddressesFromServer("address/get_all")
          const response = await fireApi.callApiWithToken('users/get_detail', {}, cookies.get("token"), cookies.get("user_id"))
          dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, addressBook: address, profile_completion: response.data.data.profile_completion }))
          return true;
        })
    })
  }

  const validateField = (fieldName, value) => {
    let fieldValidationErrors = formErrors;
    switch (fieldName) {
      case 'name':
        fieldValidationErrors.name = value ? '' : 'Name is required';
        break;
      case 'number':
        if (value === '') {
          fieldValidationErrors.number = 'Contact number is required'
        } else if (value.length !== 11) {
          fieldValidationErrors.number = 'Contact number is not valid'
        } else {
          fieldValidationErrors.number = ''
        }
        break;
      case 'division':
        fieldValidationErrors.division = value ? '' : 'Division is required';
        break;
      case 'district':
        fieldValidationErrors.district = value ? '' : 'District is required';
        break;
      case 'thana':
        fieldValidationErrors.thana = value ? '' : 'Thana/Upazila is required';
        break;
      case 'address':
        fieldValidationErrors.address = value ? '' : 'Address is required';
        break;
      default:
        break;
    }
    setFormErrors(fieldValidationErrors);
  }

  const errorClass = error => {
    return (error.length === 0 ? '' : 'has-error');
  }

  const fetchDivisions = async () => {
    setLoading(true)
    return await fireApi.callApiWithToken('address/get_divisions', {}, cookies.get("token"), cookies.get("user_id"), dispatch, 'get')
      .then(res => {
        if (!checkResponseAndAuthState(res, dispatch, currentUser)) return;
        if (!res.data.status) {
          Swal.fire('Error', res.data.message, 'error')
          return;
        }
        setLoading(false)
        return res.data.data
      })
      .catch(err => {
        console.log(err)
      })
  }

  const fetchDistricts = async (division_id) => {
    setLoading(true)
    return await fireApi.callApiWithToken('address/get_districts', { division_id }, cookies.get("token"), cookies.get("user_id"), dispatch, 'get')
      .then(res => {
        if (!checkResponseAndAuthState(res, dispatch, currentUser)) return;
        if (!res.data.status) {
          Swal.fire('Error', res.data.message, 'error')
          return;
        }
        setLoading(false)
        return res.data.data
      })
      .catch(err => {
        console.log(err)
      })
  }

  const fetchUpazilas = async (district_id) => {
    setLoading(true)
    return await fireApi.callApiWithToken('address/get_thana', { district_id }, cookies.get("token"), cookies.get("user_id"), dispatch, 'get')
      .then(res => {
        if (!checkResponseAndAuthState(res, dispatch, currentUser)) return;
        if (!res.data.status) {
          Swal.fire('Error', res.data.message, 'error')
          return;
        }
        setLoading(false)
        return res.data.data
      })
      .catch(err => {
        console.log(err)
      })
  }

  const getEditAddress = async (address_id) => {
    await fireApi.callApiWithToken('address/get', { address_id }, cookies.get("token"), cookies.get("user_id"), dispatch)
      .then(async (response) => {
        if (!checkResponseAndAuthState(response, dispatch)) return;
        if (!response.data.status) {
          Swal.fire('Error', response.data.message, 'error')
          return;
        }
        const { name, contact, address, is_primary } = response.data.data
        const editData = response.data.data

        setFormData({
          name,
          number: contact?.substr(3),
          division: { id: editData.division_id || '', name: editData.division_name || '' },
          district: { id: editData.district_id || '', name: editData.district_name || '' },
          thana: { id: editData.thana_id || '', name: editData.thana_name || '' },
          address,
          primary: is_primary === 1 ? true : false,
          address_type: editData?.address_type || 'home'
        })

        setFormErrors({
          name: '',
          number: '',
          division: '',
          district: '',
          thana: '',
          address: '',
        })

        setSubmitted(false)
        setFormValidity(true)

        if (!!editData.division_id) {
          fetchDistricts(editData.division_id).then(res => {
            const districts = res
            fetchUpazilas(editData.district_id).then(thanas => {
              setSelection({
                ...selectionData,
                district: districts,
                thana: thanas
              })
            })
          })
        }
      })
      .catch(err => {
        console.log(err)
      })
  }

  const fetchAddressesFromServer = async (apiname, parameter = {}) => {
    return await fireApi
      .callApiWithToken(
        apiname,
        parameter,
        cookies.get("token"),
        cookies.get("user_id")
      )
      .then((res) => {
        if (!checkResponseAndAuthState(res, dispatch, currentUser)) return;
        if (!res.data.status) {
          Swal.fire('Error', res.data.message, 'error')
          return;
        }
        return res.data.data;
        // dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, addressBook: res.data.data }))
      })
  }

  const handleSearch = () => {
    setLoading(true)
    imgHttp.get('address/get_map_by_address', {
      params: { address: formData.address }
    }).then((res) => {
      if (!res || !res.data) return
      if (!res.data.status) {
        setLoading(false)
        setErrorMsg(res.data.message)
        return;
      }
      if (res && res.token_refreshed) {
        var expiry = new Date()
        expiry.setDate(expiry.getDate() + 365)
        cookies.set("token", res.token, { path: "/", expires: expiry })
        dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, token: res.token }))
      }
      const { lat, lng } = res.data.data[0].geometry.location
      setCurrentCords({ lat, lng })
      setLoading(false)
      setErrorMsg('')
    }), (error) => {
      console.error(error);
    }
  }

  const setAddressByLatLng = async () => {
    await imgHttp.get('address/get_map_by_lat_long', { params: { lat: currentCords.lat, long: currentCords.lng } }).then((res) => {
      if (!checkResponseAndAuthState(res, dispatch, currentUser)) return;
      if (!res.data.status) {
        Swal.fire('Error', res.data.message, 'error')
        return;
      }
      const address = res.data.data[0].formatted_address
      setFormattedAddress(address)
    }),
      (error) => {
        console.error(error);
        Geocode.fromLatLng(lat, lng).then(
          (response) => {
            const address = response.results[0].formatted_address;
            setFormattedAddress(address);
          }, (error) => {
            console.error(error);
          }
        );
      }
  }

  const onMarkerDragEnd = async (e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    await setCurrentCords({ lat, lng });
    await setAddressByLatLng()
  }

  useEffect(() => {
    if (edit !== "") {
      getEditAddress(edit)
    } else {
      setFormData(defaultFormData)
    }
  }, [edit])

  useEffect(() => {
    if (formattedAddress !== "") {
      setFormData({
        ...formData,
        address: formattedAddress
      })
      validateField('address', formattedAddress)
      setFormValidity(!!find(formErrors, pop => pop !== ''))
    }
  }, [formattedAddress])

  const handleUserInput = (e) => {
    const name = e.target.name;
    const value = e.target.value;
    setFormData({
      ...formData,
      [name]: value
    })
    validateField(name, value)
    setFormValidity(!!find(formErrors, pop => pop !== ''))
  }

  const handlePrimaryChange = () => {
    setFormData({
      ...formData,
      primary: !formData.primary
    })
  }

  const handlePopup = (e) => {
    setClickedOn(e.target.name)
    setPopup(currPopup => !currPopup)
  }

  const handleSelectionInput = async (name, item) => {
    const newFormData = {
      ...formData,
      [name]: { id: item[`${name}_id`], name: item[`${name}_name`] }
    }
    if (name === 'division') {
      if (item[`${name}_name`] !== formData[name]) {
        fetchDistricts(item[`${name}_id`]).then(res => {
          setSelection({
            ...selectionData,
            district: res
          })
        })
        newFormData.district = { id: undefined, name: '' }
        newFormData.thana = { id: undefined, name: '' }
      }
      await setClickedOn('district')
    }
    if (name === 'district') {
      if (item[`${name}_name`] !== formData[name]) {
        fetchUpazilas(item[`${name}_id`]).then(res => {
          setSelection({
            ...selectionData,
            thana: res
          })
        })
        newFormData.thana = { id: undefined, name: '' }
      }
      await setClickedOn('thana')
    }
    if (name === 'thana') {
      setPopup(false)
      await setClickedOn('')
    }
    validateField(name, item[`${name}_name`])
    setFormValidity(!!find(formErrors, pop => pop !== ''))
    await setFormData(newFormData)
  }

  const handleMapOnload = async (map) => {
    const lat = map.getCenter().lat()
    const lng = map.getCenter().lng()
    await setCurrentCords({ lat, lng })
    await setAddressByLatLng()
  }

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCurrentCords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => alert(error.message),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 1000 }
    );
  }, []);

  useEffect(() => {
    if (!!currentUser._id) {
      setFormData({
        ...formData,
        name: currentUser.name,
        number: currentUser.mobile?.substr(3),
      })
      imgHttp.defaults.headers.common['Authorization'] = `Bearer ${currentUser.token}`;
      if (selectionData.division.length < 1) {
        fetchDivisions().then(res => {
          setSelection({
            ...selectionData,
            division: res
          })
        })
      }
    }
  }, [currentUser])

  useEffect(() => {
    if (forCustomer) {
      if (!!customerOrderAddress) {
        const { name, contact, division_id, division_name, district_id, district_name, thana_id, thana_name, address, is_primary } = customerOrderAddress
        setFormData({
          name,
          number: contact?.substr(3),
          division: { id: division_id, name: division_name },
          district: { id: district_id, name: district_name },
          thana: { id: thana_id, name: thana_name },
          address,
          primary: is_primary,
        })
      }
    } else {
      setFormData(defaultFormData)
    }
  }, [forCustomer, customerOrderAddress])
  const handleLoacationStateChange = (event) => {
    setLocationStatus(event.target.value);
  }
  return (
    <Modal
      size="lg"
      show={show}
      onHide={() => handleShow(false)}
      backdrop="static"
      keyboard={false}
      centered={true}
      className="address-modal"
    >
      <Modal.Header closeButton>
        <Modal.Title>
          {!!edit ? `Update` : `Add ${forCustomer ? 'Customer' : 'New'}`} Address
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="form">
          {!!addressErrorMsg && <p className="form-error">{addressErrorMsg}<i className="fa error-close-btn" onClick={() => setAddressErrorMsg("")}></i></p>}
          <div className="form-group">
            <InputGroup>
              <label className={formData.address_type === 'home' ? 'selected' : null}>
                <input type="radio" className={`form-control  mt-0`} name="address_type"
                  value='home'
                  aria-describedby="gender-feedback"
                  onChange={handleUserInput} />
                Home
              </label>
              <label className={formData.address_type === 'office' ? 'selected' : null}>
                <input type="radio" className={`form-control mt-0`} name="address_type"
                  value='office'
                  aria-describedby="gender-feedback"
                  onChange={handleUserInput} />
                Office
              </label>
              <label className={formData.address_type === 'other' ? 'selected' : null}>
                <input type="radio" className={`form-control mt-0`} name="address_type"
                  value='other'
                  aria-describedby="gender-feedback"
                  onChange={handleUserInput} />
                Other
              </label>
            </InputGroup>
            <div className={formErrors.age !== "" ? 'invalid-feedback' : 'valid-feedback'}>
              {formErrors.gender}
            </div>
          </div>
          <div className="form-group">
            <input type="text" className={`form-control ${formErrors.name !== "" ? 'is-invalid' : 'is-valid'} mt-0`} id="name" name="name"
              placeholder={`${modalLabel} Name`}
              value={formData.name}
              aria-describedby="name-feedback"
              onChange={handleUserInput}
              onBlur={handleUserInput}
              required />

            <div id="name-feedback" className={formErrors.name !== "" ? 'invalid-feedback' : 'valid-feedback'}>
              {formErrors.name}
            </div>
          </div>
          <div className="form-group">
            <input type="text" className={`form-control ${formErrors.number !== "" ? 'is-invalid' : 'is-valid'}`} id="number" name="number"
              placeholder={`${modalLabel} Contact Number`}
              value={formData.number}
              aria-describedby="number-feedback"
              onChange={handleUserInput}
              onBlur={handleUserInput}
              required />

            <div id="number-feedback" className={formErrors.number !== "" ? 'invalid-feedback' : 'valid-feedback'}>
              {formErrors.number}
            </div>
          </div>
          <div className="form-group">
            <input type="text" className={`form-control ${formErrors.division !== "" ? 'is-invalid' : 'is-valid'}`} id="division" name="division"
              placeholder={`${modalLabel} Division`}
              value={formData.division.name}
              aria-describedby="division-feedback"
              onClick={handlePopup}
              onKeyPress={event => event.preventDefault()}
              readOnly />

            <div id="division-feedback" className={formErrors.division !== "" ? 'invalid-feedback' : 'valid-feedback'}>
              {formErrors.division}
            </div>
          </div>
          <div className="form-group">
            <input type="text" className={`form-control ${formErrors.district !== "" ? 'is-invalid' : 'is-valid'}`} id="district" name="district"
              placeholder={`${modalLabel} District`}
              value={formData.district.name}
              aria-describedby="district-feedback"
              onClick={handlePopup}
              onKeyPress={event => event.preventDefault()}
              disabled={formData.division.name === ""}
              readOnly />

            <div id="district-feedback" className={formErrors.district !== "" ? 'invalid-feedback' : 'valid-feedback'}>
              {formErrors.district}
            </div>
          </div>
          <div className="form-group">

            <input type="text" className={`form-control ${formErrors.thana !== "" ? 'is-invalid' : 'is-valid'}`} id="thana" name="thana"
              placeholder={`${modalLabel} Upazila/Thana`}
              value={formData.thana.name.toLowerCase()}
              aria-describedby="thana-feedback"
              onClick={handlePopup}
              onKeyPress={event => event.preventDefault()}
              disabled={formData.division.name === "" || formData.district.name === ""}
              readOnly />

            <div id="thana-feedback" className={formErrors.thana !== "" ? 'invalid-feedback' : 'valid-feedback'}>
              {formErrors.thana}
            </div>
          </div>
          <div className="form-group">
            <div class="form-check form-check-inline">
              <input onChange={handleLoacationStateChange} checked={loacationStatus == 1} className="form-check-input" type="radio" name="inlineRadioOptions" id="inlineRadio1" value="1" />
              <label className="form-check-label" for="inlineRadio1">Dhaka</label>
            </div>
            <div className="form-check form-check-inline">
              <input onChange={handleLoacationStateChange} checked={loacationStatus == 2} className="form-check-input" type="radio" name="inlineRadioOptions" id="inlineRadio2" value="2" />
              <label className="form-check-label" for="inlineRadio2">Out of Dhaka</label>
            </div>
          </div>
          <div className="form-group map-input">
            <input type="text" className={`form-control ${formErrors.address !== "" ? 'is-invalid' : 'is-valid'}`} id="address" name="address"
              placeholder={`${modalLabel} Address `}
              value={formData.address}
              aria-describedby="address-feedback"
              onChange={handleUserInput}
              onBlur={handleUserInput}
              required />
            <div id="address-feedback" className={formErrors.address !== "" ? 'invalid-feedback' : 'valid-feedback'}>
              {formErrors.address}
            </div>
            {locateMe &&
              (loading
                ? <i className="fa fa-spin">&#xf1ce;</i>
                : <i className="fa" onClick={handleSearch}></i>)
            }
          </div>
          <div className="form-group">
            <div className="custom-control custom-switch">
              <input type="checkbox" className="custom-control-input" id="setAddress" checked={formData.primary} onChange={handlePrimaryChange} />
              <label className="custom-control-label" htmlFor="setAddress">Set this address as primary address</label>
            </div>
          </div>
          <div style={mapStyles} className="address-map">
            {!locateMe && <>
              <Image loader={imageLoader} src="/assets/images/googemap.jpg"
                blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(770, mapStyles.height))}`}
                placeholder="blur"
                alt='address blurred map' width={770} height={mapStyles.height} />
              <Button variant="primary" className="btn-orange locate-btn" onClick={() => setLocateMe(true)}>
                <i className="fa">&#xf3c5;</i> &nbsp; Locate Me
              </Button>
            </>}
            {locateMe &&
              <LoadScript googleMapsApiKey={mapApiKey}>
                <GoogleMap
                  mapContainerStyle={mapStyles}
                  zoom={15}
                  center={currentCords}
                  clickableIcons={undefined}
                  onLoad={(map) => handleMapOnload(map)}
                >
                  <Marker
                    position={currentCords}
                    onDragStart={() => {
                      setMapIcon(mapIcon)
                    }}
                    onDragEnd={(e) => onMarkerDragEnd(e)}
                    draggable={true}
                    icon={mapIcon}
                    animation='BOUNCE'
                    onAnimationChanged={() => { }}
                  />
                </GoogleMap>
              </LoadScript>
            }
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="primary" onClick={() => validateForm()} disabled={submitted && isFormInValid}>
          {!!edit ? 'Update' : 'Save'}
        </Button>
      </Modal.Footer>
      <div className={`address-popup ${popup ? 'active' : ''}`}>
        <div className="popup-header">
          <i className="fa" onClick={() => setPopup(currPopup => !currPopup)}>&#xf060;</i> Select {clickedOn}
        </div>
        <div className="popup-body">
          {loading && <p><i className="fa fa-spin">&#xf1ce;</i> Loading...</p>}
          {!loading && <ul className="item-list">
            {clickedOn !== "" && (selectionData[clickedOn]?.map(
              item => <li key={`div-${item[clickedOn + '_id']}`}
                onClick={() => handleSelectionInput(clickedOn, item)}
                className={item[`${clickedOn}_name`] === formData[clickedOn].name ? 'active' : null}>
                <span>{item[`${clickedOn}_name`].toLowerCase()}</span>
              </li>))}
          </ul>
          }
        </div>
      </div>
    </Modal>
  )
}
export default AddAddressModal;
