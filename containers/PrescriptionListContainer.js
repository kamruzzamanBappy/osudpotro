import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Swal from 'sweetalert2';
import Cookies from "universal-cookie";
import allActions from "../actions";
import fireApi from "../api";
import NoDataFound from "../components/NoDataFound";
import PrescriptionItemView from "../components/PrescriptionDetails";
import { checkResponseAndAuthState } from "../helpers/functions";


const cookies = new Cookies();

const PrescriptionList = ({
  swipperParamsFromCheckout = {},
  preparePrescriptionIdList = [],
  setPreparePresriptionIdList,
}) => {
  const swipperParams = { ...swipperParamsFromCheckout } || {
    slidesPerView: 8,
    spaceBetween: 10,
    pagination: {
      el: ".swiper-pagination",
      clickable: true,
    },
  };

  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.login.currentUser);
  const prescriptionListFromRedux =
    useSelector((state) => state.PrescriptionList.prescriptionData) || [];

  const [prescriptionList, setPrescriptionList] = useState([
    ...prescriptionListFromRedux,
  ]);

  useEffect(() => {
    if (!prescriptionListFromRedux || !prescriptionListFromRedux.length)
      fetchDataFromServer();
    setPrescriptionList([...prescriptionListFromRedux]);
  }, []);

  const fetchDataFromServer = () => {
    return fireApi
      .callApiWithToken(
        "prescriptions/get_my",
        {},
        cookies.get("token"),
        cookies.get("user_id")
      )
      .then((res) => {
        if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
        if(!res.data.status){
          Swal.fire('Error', res.data.message, 'error')
          return;
        }
        dispatch(allActions.prescriptionActions.prescription(res.data.data));
        setPrescriptionList(res.data.data);
      });
  };

  return (
    <div className="prescription-lists-list">
      {prescriptionList && prescriptionList.length ? (
        prescriptionList.map((prescriptionItem, index) => (
          <div className="prescription-list-cont">
            <PrescriptionItemView
              swipperParams={swipperParams}
              prescriptionItem={prescriptionItem}
              prescriptionIndex={index}
              preparePrescriptionIdList={preparePrescriptionIdList}
              setPreparePresriptionIdList={setPreparePresriptionIdList}
              showEditDelete={
                Object.keys(swipperParamsFromCheckout).length ? false : true
              }
            />
          </div>
        ))
      ) : <NoDataFound />}
    </div>
  );
};

export default PrescriptionList;
