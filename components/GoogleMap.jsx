import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api";
import { useEffect, useState } from "react";
import Geocode from "react-geocode";
import { useDispatch, useSelector } from "react-redux";
import allActions from "../actions";
import { mapApiKey, mapApiKeyServer } from "../config";
import { imgHttp } from "../constants/const";
import When from "./When";


const MapMarkerIcon = "/assets/images/OsudpotroMapMarker.png";
const MapMarkerIconDrag = "/assets/images/OsudpotroMapMarkerDrag.png";
Geocode.setApiKey(mapApiKeyServer);

const GoogleMaps = ({ address, onAddressUpdated, handleMapActive }) => {
  const dispatch = useDispatch();
  let currentUser = useSelector((state) => state.login.currentUser);

  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [currentCords, setCurrentCords] = useState({});
  const [formattedAddress, setFormattedAddress] = useState(address);
  const [mapIcon,setMapIcon] = useState({
    url: MapMarkerIcon,
    scaledSize: { width: 70, height: 76 }
  })
  const mapStyles = {
    height: "500px",
    width: "100%",
  };
  imgHttp.defaults.headers.common['Authorization'] = `Bearer ${currentUser.token}`;

  const getMapByLatLong = ({lat,long}) =>{
    imgHttp.get('address/get_map_by_lat_long', {
      params: {lat,long}
    }).then((res) => {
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
      Geocode.fromLatLng(position.coords.latitude,position.coords.longitude).then(
        (response) => {
          const address = response.results[0].formatted_address;
          setFormattedAddress(address);
        },
        (error) => {
          console.error(error);
        }
      );
    }
  }

  useEffect(() => {
    if(!address){
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentCords({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          getMapByLatLong({
            lat: position.coords.latitude,
            long: position.coords.longitude,
          })
          
        },
        (error) => alert(error.message),
        { enableHighAccuracy: true, timeout: 20000, maximumAge: 1000 }
      );
    }else{
      handleSearch()
    }
    
  }, []);

  const onMarkerDragEnd = (e) => {
    setMapIcon({
      url: MapMarkerIcon,
      scaledSize: { width: 70, height: 76 }
    })

    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    setCurrentCords({ lat, lng });
    imgHttp.get('address/get_map_by_lat_long', {params: {lat,long: lng}}).then((res) => {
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
        },
        (error) => {
          console.error(error);
        }
      );
    }
  };

  const saveGoogleAddress = (formattedAddress) => {
    dispatch(
      allActions.loginActions.currentUserToStore({
        ...currentUser,
        addressFromGoogle: formattedAddress,
      })
    );
    onAddressUpdated(false, formattedAddress,currentCords);
  };
  const onChangeAddress = (e) => {
    setFormattedAddress(e.target.value);
  };

  const handleSearch = () => {
    setLoading(true)
    imgHttp.get('address/get_map_by_address', {params: {address : formattedAddress}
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

  return (
    // Important! Always set the container height explicitly
    <>
      <div
        style={{
          height: "100px",
          fontSize: "20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start"
        }}
        className="google-address-taker-modal"
      >
          <div className="input-wrap position-relative w-100">
            <input
              style={{ marginRight: "2%" }}
              onChange={onChangeAddress}
              value={formattedAddress}
            />
            { 
              loading 
                ? <i className="fa fa-spin">&#xf1ce;</i> 
                : <i className="fa" onClick={handleSearch}></i>
            }
            <div className="invalid-feedback map-error">{errorMsg}</div>
          </div>
          
          <button
            style={{ width: "5%", marginRight: "1%"}}
            className="btn btn-primary btn-theme adrress-save-google-btn"
            onClick={() => saveGoogleAddress(formattedAddress)}
          >
            Save
          </button>
          <button
            style={{ width: "4%" }}
            className="btn btn-primary btn-theme adrress-save-google-btn"
            onClick={() => handleMapActive(false)}
          >
            Cancel
          </button>
        
      </div>
      <When condition={currentCords && currentCords.lat && currentCords.lng}>
        <div style={{ height: "500px", width: "100%" }}>
            <LoadScript googleMapsApiKey={mapApiKey}>
              <GoogleMap
                mapContainerStyle={mapStyles}
                zoom={15}
                center={currentCords}
              >
                <Marker
                  position={currentCords}
                  onDragStart={()=>{
                    setMapIcon({
                      url: MapMarkerIconDrag,
                      scaledSize: { width: 70, height: 76 }
                    })
                  }}
                  onDragEnd={(e) => onMarkerDragEnd(e)}
                  draggable={true}
                  icon={mapIcon}
                  animation='BOUNCE'
                  onAnimationChanged={() => {}}
                />
              </GoogleMap>
            </LoadScript>
          </div>
      </When>
    </>
  );
};

export default GoogleMaps;
