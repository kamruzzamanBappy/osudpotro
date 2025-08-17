import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api";
import { find, map } from 'lodash';
import Image from 'next/image';
import { useEffect, useState } from "react";
import { Button } from "react-bootstrap";
import Geocode from "react-geocode";
import { useDispatch, useSelector } from "react-redux";
import styled from "styled-components";
import Cookies from "universal-cookie";
import allActions from "../actions";
import fireApi from "../api";
import { mapApiKey, mapApiKeyServer } from "../config";
import { imgHttp } from "../constants/const";
import { imageLoader, shimmer, toBase64 } from "../helpers/utils";
import When from "./When";
const MapMarkerIconDrag = "/assets/images/OsudpotroMapMarkerDrag.png";
const MapMarkerIcon = "/assets/images/OsudpotroMapMarker.png";
Geocode.setApiKey(mapApiKeyServer);

const cookies = new Cookies()
const mapStyles = { height: "200px", width: "100%" }
const { loginActions } = allActions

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
const AddressFormWrap = styled.div`
  overflow:hidden;
  .form{
    .form-control {
      margin-left: 0 !important;
    }
    .form-group{
      &.map-input {
        position:relative;
        .fa {
          position: absolute;
          right: 13px;
          top: 2px;
          padding: 8px 10px;
          background-color: #fff;
        }
      }
      .invalid-feedback{
        margin-left:0
      }
    }
  }
  .address-popup{
    display:none;
    position:absolute;
    bottom: -40px;
    left:0;
    background-color:#fff;
    width:100%;
    height: calc(100% + 70px);
    z-index: 1;
    &.active{
        bottom: unset;
        display: block;
        top: -54px;
    }
  }
  .form-footer{
    border-top: 1px solid #dee2e6;
    margin-top: 15px;
    .btn.book-btn{
      min-width: 185px !important;
      max-width: 185px !important;
      max-height:45px;
      font-size: 16px;
      margin-top: 15px;
    }
  }
`
  
const AddressForm = ({
  setView,
  patient,
  setAddressData,
  is_diagnostic = 1
}) => {
  let currentUser = useSelector((state) => state.login.currentUser)
  const dispatch = useDispatch();
  const [currentCords, setCurrentCords] = useState({});
  const [formattedAddress, setFormattedAddress] = useState("");
  const [addressErrorMsg, setAddressErrorMsg] = useState("");
  const [locateMe,setLocateMe] = useState(false)
  const [submitted,setSubmitted] = useState(false)
  const [popup,setPopup] = useState(false)
  const [loading,setLoading] = useState(false)
  const [isFormInValid,setFormValidity] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [clickedOn,setClickedOn] = useState('')

  let defaultData = {
    division:{name:''},
    district:{name:''},
    thana:{name:''},
    address:'',
    address_type:'home',
    primary: true,
    name: !!patient ? patient.name : '',
    number: !!patient ? patient.number : '',
  }
  let errorData = {
    division:'',
    district:'',
    thana:'',
    address:'',
    address_type:''
  }

  if(is_diagnostic !== 1){
    errorData = {
      name:'',
      number:'',
      ...errorData
    } 
  }


  const [selectionData,setSelection] = useState({
    division:[],
    district:[],
    thana:[],
  })

  const [mapIcon,setMapIcon] = useState({
    url: MapMarkerIcon,
    scaledSize: { width: 50, height: 54 }
  })

  const [formData,setFormData] = useState(defaultData)
  
  const [formErrors,setFormErrors] = useState(errorData)


  const validateForm = async () => {
    
    await map(formData, (val,key) => {
      if(['division','district','thana'].includes(key))
        validateField(key,val.name)
      else
        validateField(key,val)
    })

    await setFormValidity(!!find(formErrors, pop =>  pop !== ''))

    if(!submitted){
      setSubmitted(true)
    }

    if(isFormInValid) return

    const { division, district, thana, address, primary } = formData
    
    await imgHttp.get('address/get_map_by_address', {
      params: { address: address }
    }).then(
      (res) => {
      if (!res || !res.data || !res.data.status) return
      if (res && res.token_refreshed) {
        var expiry = new Date()
        expiry.setDate(expiry.getDate() + 365)
        cookies.set("token", res.token, { path: "/", expires: expiry })
        dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, token: res.token }))
      }
      const { lat, lng } = res.data.data[0].geometry.location
      setCurrentCords({lat,lng})
      return {lat,lng}
    },(error) => {

      console.log(error);

    }).then( async response => {
      
      let apiName = "address/add_new";
      
      let data = {
        lat:response.lat,
        long:response.lng,
        name:formData.name,
        contact:`+88${formData.number}`,   
        address:address,
        is_primary: primary ? 1 : 0,
        division_id:division.id,
        district_id:district.id,
        thana_id:thana.id,
        address_type:formData.address_type,
        age: !!patient ? patient.age : '',
        gender: !!patient ? patient.gender : '',
        email:!!patient ? patient.email : '',
        is_diagnostic,
      }  
      // return;

      await fireApi
      .callApiWithToken(
        apiName,
        data,
        currentUser.token,
        currentUser._id
      )
      .then(async res => {
        if (!res || !res.data ) return ;
        if( !res.data.status) {
          setAddressErrorMsg(res.data.message)
          return;
        }
        if (res && res.token_refreshed) {
          var expiry = new Date()
          expiry.setDate(expiry.getDate() + 365)
          cookies.set("token", res.token, { path: "/", expires: expiry })
          dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, token: res.token }))
        }
        setAddressData({...res.data.data,appoint_date:patient.appoint_date})
        const addresses = await fetchAddressesFromServer("address/get_all")
        dispatch(allActions.diagnosticActions.setPatientAddresses(addresses))
        setView('checkout')
        return true;
      })
    })  
  }

  const validateField = (fieldName, value) =>{
    let fieldValidationErrors = formErrors;
    switch(fieldName) {
      case 'name':
        fieldValidationErrors.name = value  ? ''  : 'Name is required';
        break;
      case 'number':
        if(value === ''){
          fieldValidationErrors.number = 'Contact number is required'
        }else if(value.length !== 11 ){
          fieldValidationErrors.number = 'Contact number is not valid'
        }else{
          fieldValidationErrors.number = ''
        }
        break;
      case 'division':
        fieldValidationErrors.division = value  ? '' : 'Division is required';
        break;
      case 'district':
        fieldValidationErrors.district = value  ? '' : 'District is required';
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
    return(error.length === 0 ? '' : 'has-error');
  }

  const fetchDivisions = async ()=>{
    setLoading(true)
    return await fireApi.callApiWithToken('address/get_divisions',{},cookies.get("token"),cookies.get("user_id"),dispatch,'get')
    .then(({data}) =>{
      if(!data && !data.status){
        return
      }
      setLoading(false)
      return data.data
    })
    .catch(err => {
      console.log(err)
    })
  }

  const fetchDistricts = async (division_id)=>{
    setLoading(true)
    return await fireApi.callApiWithToken('address/get_districts',{division_id},cookies.get("token"),cookies.get("user_id"),dispatch,'get')
    .then(({data}) =>{
      if(!data && !data.status){
        return
      }
      setLoading(false)
      return data.data
    })
    .catch(err => {
      console.log(err)
    })
  }

  const fetchUpazilas = async (district_id)=>{
    setLoading(true)
    return await fireApi.callApiWithToken('address/get_thana',{district_id},currentUser.token,currentUser._id,dispatch,'get')
    .then(({data}) =>{
      if(!data && !data.status){
        return
      }
      setLoading(false)
      return data.data
    })
    .catch(err => {
      console.log(err)
    })
  }

  const fetchAddressesFromServer = async (apiname, parameter = {is_diagnostic:formData.is_diagnostic || is_diagnostic}) => {
    return await fireApi
      .callApiWithToken(
        apiname,
        parameter,
        currentUser.token,
        currentUser._id
      )
      .then((res) => {
        if (!res || !res.data || !res.data.status) return [];

        if (res && res.token_refreshed) {
          var expiry = new Date()
          expiry.setDate(expiry.getDate() + 365)
          cookies.set("token", res.token, { path: "/", expires: expiry })
          dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, token: res.token }))
          return [];
        }
        return res.data.data;
        // dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, addressBook: res.data.data }))
      })
  }

  const handleSearch = () => {
    setLoading(true)
    imgHttp.get('address/get_map_by_address', {params: {address : formData.address}
    }).then((res) => {
      if (!res || !res.data ) return
      if(!res.data.status){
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
      const {lat,lng} = res.data.data[0].geometry.location
      setCurrentCords({lat,lng})
      setLoading(false)
      setErrorMsg('')
    }), (error) => {
      console.error(error);
    }
  }

  const setAddressByLatLng = async () => {
    await imgHttp.get('address/get_map_by_lat_long', {params: {lat:currentCords.lat,long: currentCords.lng}}).then((res) => {
      if (!res || !res.data || !res.data.status) return
      if (res && res.token_refreshed) {
        var expiry = new Date()
        expiry.setDate(expiry.getDate() + 365)
        cookies.set("token", res.token, { path: "/", expires: expiry })
        dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, token: res.token }))
      }
      const address = res.data.data[0].formatted_address
      setFormattedAddress(address)
    }),
    (error) => {
      console.error(error);
      Geocode.fromLatLng(lat,lng).then(
        (response) => {
          const address = response.results[0].formatted_address;
          setFormattedAddress(address);
        },(error) => {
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

  useEffect(()=>{
    if(formattedAddress !== ""){
      setFormData({
        ...formData,
        address: formattedAddress
      })
      validateField('address', formattedAddress)
      setFormValidity(!!find(formErrors, pop =>  pop !== ''))
    }
  },[formattedAddress])

  const handleUserInput = (e) =>{
    const name = e.target.name;
    const value = e.target.value;
    setFormData({
      ...formData,
      [name]: value
    })
    validateField(name, value)
    setFormValidity(!!find(formErrors, pop =>  pop !== ''))
  }

  const handlePrimaryChange = () => {
    setFormData({
      ...formData,
      primary: !formData.primary
    })
  }

  const handlePopup = (e) =>{
    setClickedOn(e.target.name)
    setPopup(currPopup => !currPopup)
  }

  const handleSelectionInput = async (name,item) => {
    const newFormData = {
      ...formData,
      [name]: {id:item[`${name}_id`],name:item[`${name}_name`]}
    }
    if(name === 'division'){
      if(item[`${name}_name`] !== formData[name]){
        fetchDistricts(item[`${name}_id`]).then(res => {
          setSelection({
            ...selectionData,
            district: res
          })
        })
        newFormData.district = {id:undefined,name:''}
        newFormData.thana = {id:undefined,name:''}
      }
      await setClickedOn('district')
    }
    if(name === 'district'){
      if(item[`${name}_name`] !== formData[name]){
        fetchUpazilas(item[`${name}_id`]).then(res => {
          setSelection({
            ...selectionData,
            thana: res
          })
        })
        newFormData.thana = {id:undefined,name:''}
      }
      await setClickedOn('thana')
    }
    if(name === 'thana'){
      setPopup(false)
      await setClickedOn('')
    }
    validateField(name, item[`${name}_name`])
    setFormValidity(!!find(formErrors, pop => pop !== ''))
    await setFormData(newFormData)
  }

  const handleMapOnload = async (map) =>{
    const lat = map.getCenter().lat()
    const lng = map.getCenter().lng()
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
    if (!!currentUser._id ) {
      
      let userData = {...formData}
      if(is_diagnostic !== 1){
        userData = {
          name: currentUser.name,
          number: currentUser.mobile?.substr(3),
          ...userData
        }
      }
      setFormData(userData)
      imgHttp.defaults.headers.common['Authorization'] = `Bearer ${currentUser.token}`;
      if(selectionData.division.length < 1){
        fetchDivisions().then(res =>{
          setSelection({
            ...selectionData,
            division: res
          })
        })
      }
    }
  }, [currentUser])

  return (
    <AddressFormWrap className="address-modal">
      <div className="form">
        {!!addressErrorMsg && <p className="form-error">{addressErrorMsg}<i className="fa error-close-btn" onClick={() => setAddressErrorMsg("")}></i></p>}
        <div className="form-group">
            <InputGroup>
                <label className={formData.address_type === 'home' ? 'selected': null}>
                    <input type="radio" className={`form-control  mt-0`} name="address_type"
                    value='home'
                    aria-describedby="gender-feedback"
                    onChange={handleUserInput} />
                    Home
                </label>
                <label className={formData.address_type === 'office' ? 'selected': null}>
                    <input type="radio" className={`form-control mt-0`} name="address_type"
                    value='office'
                    aria-describedby="gender-feedback"
                    onChange={handleUserInput} />
                    Office
                </label>
                <label className={formData.address_type === 'other' ? 'selected': null}>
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

        <When condition={is_diagnostic !== 1}>
          <div className="form-group">
            <input type="text" className={`form-control ${formErrors.name !== "" ? 'is-invalid' : 'is-valid'} mt-0`} id="name" name="name"
                placeholder="Name"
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
            <input type="text" className={`form-control ${formErrors.number !== "" ? 'is-invalid' : 'is-valid' }`} id="number" name="number"
              placeholder="Contact Number"
              value={formData.number} 
              aria-describedby="number-feedback"
              onChange={handleUserInput} 
              onBlur={handleUserInput} 
              required />

            <div id="number-feedback" className={formErrors.number !== "" ? 'invalid-feedback' : 'valid-feedback'}>
              {formErrors.number}
            </div>
          </div>
        </When>

        <div className="form-group">
          <input type="text" className={`form-control ${formErrors.division !== "" ? 'is-invalid' : 'is-valid' }`} id="division" name="division"
            placeholder="Division"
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
          <input type="text" className={`form-control ${formErrors.district !== "" ? 'is-invalid' : 'is-valid' }`} id="district" name="district"
            placeholder="District"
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
          
          <input type="text" className={`form-control ${formErrors.thana !== "" ? 'is-invalid' : 'is-valid' }`} id="thana" name="thana"
            placeholder="Upazila/Thana"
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
        <div className="form-group map-input">
            <input type="text" className={`form-control ${formErrors.address !== "" ? 'is-invalid' : 'is-valid' }`} id="address" name="address"
              placeholder="Address"
              value={formData.address} 
              aria-describedby="address-feedback"
              onChange={handleUserInput} 
              onBlur={handleUserInput} 
              required />
            <div id="address-feedback" className={formErrors.address !== "" ? 'invalid-feedback' : 'valid-feedback'}>
              {formErrors.address}
            </div>
            { locateMe &&
              (loading 
                ? <i className="fa fa-spin">&#xf1ce;</i> 
                : <i className="fa" onClick={handleSearch}></i>)
            }
        </div>
        <div className="form-group">
          <div className="custom-control custom-switch">
            <input type="checkbox" className="custom-control-input" id="setAddress" checked={formData.primary} onChange={handlePrimaryChange}/>
            <label className="custom-control-label" htmlFor="setAddress">Set this address as primary address</label>
          </div>
        </div>
        <div style={mapStyles} className="address-map">
          {!locateMe && <>
            <Image loader={imageLoader} src="/assets/images/googemap.jpg"
            blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(770, mapStyles.height))}`}
            placeholder="blur"
            alt='address blurred map' width={770} height={mapStyles.height}/>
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
                  onDragStart={()=>{
                    setMapIcon(mapIcon)
                  }}
                  onDragEnd={(e) => onMarkerDragEnd(e)}
                  draggable={true}
                  icon={mapIcon}
                  animation='BOUNCE'
                  onAnimationChanged={() => {}}
                />
              </GoogleMap>
            </LoadScript>
          }
        </div>
        <div className="form-footer">
          <button type="button" 
            className="btn book-btn btn-green text-white" 
            onClick={() => validateForm()} 
            disabled={submitted && isFormInValid}>Save</button>
        </div>
      </div>
      <div className={`address-popup ${popup ? 'active':''}`}>
            <div className="popup-header">
              <i className="fa" onClick={() => setPopup(currPopup => !currPopup)}>&#xf060;</i> Select {clickedOn}
            </div>
            <div className="popup-body">
              {loading && <p><i className="fa fa-spin">&#xf1ce;</i> Loading...</p>}
              {!loading && <ul className="item-list">
                {clickedOn !== "" && (selectionData[clickedOn]?.map( 
                  item => <li key={`div-${item[clickedOn+'_id']}`} 
                                  onClick={()=> handleSelectionInput(clickedOn,item)} 
                                  className={item[`${clickedOn}_name`] === formData[clickedOn].name ? 'active' : null }>
                                <span>{item[`${clickedOn}_name`].toLowerCase()}</span>
                              </li>))}
                </ul>
              }
            </div>
        </div>
    </AddressFormWrap>
    
  )
}
export default AddressForm;
