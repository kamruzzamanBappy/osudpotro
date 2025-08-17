import { Checkbox } from "@material-ui/core";
import { withStyles } from "@material-ui/core/styles";
import dynamic from 'next/dynamic';
import { useState } from "react";
import { Col, Modal, Row } from "react-bootstrap";
import Swiper from "react-id-swiper";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "universal-cookie";
import allActions from "../actions";
import fireApi from "../api";
const HandlePrescriptionModal = dynamic(() => import('../containers/handlePrescription'));


const cookies = new Cookies();
const checkBoxStyles = (theme) => ({
  root: {
    "&$checked": {
      color: "#005e6a",
    },
  },
  checked: {},
});
const CustomCheckbox = withStyles(checkBoxStyles)(Checkbox);

const PrescriptionItemView = ({
  swipperParams,
  prescriptionItem,
  prescriptionIndex,
  preparePrescriptionIdList = [],
  setPreparePresriptionIdList,
  showEditDelete,
}) => {
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.login.currentUser);
  const prescriptionListFromRedux =
    useSelector((state) => state.PrescriptionList.prescriptionData) || [];

  const [activeImage, setActiveImage] = useState();
  const [showImageInModal, setImgInModal] = useState(false);

  const [showUpdateModal, setShowUpdateModal] = useState(false);

  const hideImageModal = () => {
    setImgInModal(false);
  };

  const updatePrescription = (prescription_id) => {
    setShowUpdateModal(true);
  };

  const handleDeletePrescription = (prescription_id) => {
    return fireApi
      .callApiWithToken(
        "prescriptions/delete",
        { prescription_id: prescription_id },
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
        
        let tmpArray = [...prescriptionListFromRedux];
        tmpArray.splice(prescriptionIndex, 1);
        dispatch(allActions.prescriptionActions.prescription(tmpArray));
        return true;
      });
  };

  const prescriptionIdsForPlaceOrder = (id, checkedOrNot) => {
    let tmpList = [...preparePrescriptionIdList];
    let tmpUpdatedList = [];
    if (checkedOrNot) {
      tmpUpdatedList = [...tmpList, id];
    } else {
      tmpList.map((presId) => {
        if (presId !== id) {
          tmpUpdatedList.push(presId);
        }
      });
    }
    setPreparePresriptionIdList(tmpUpdatedList);
  };

  return (
    <>
      <div>
        <Row nogutters="true">
          <Col lg={10} md={12}>
            <div className="prescription-detail-specification">
              <span className="prescription-detail-specification-name">
                {(prescriptionItem && prescriptionItem.name) || ""}
              </span>
              <span>
                <Swiper {...swipperParams}>
                  {prescriptionItem &&
                    prescriptionItem.prescription_images &&
                    prescriptionItem.prescription_images.map(
                      (singleImg, imgIndex) => (
                        <div
                          className="image-swipper"
                          onClick={() => {
                            setImgInModal(true);
                            setActiveImage(imgIndex);
                          }}
                        >
                          <img
                            src={prescriptionItem.prescription_images[imgIndex]}
                            style={{ objectFit: "cover" }}
                          />
                        </div>
                      )
                    )}
                </Swiper>
              </span>
            </div>
          </Col>
          <Col
            lg={2}
            md={12}
            style={{ marginBottom: "auto", marginTop: "auto" }}
          >
            {showEditDelete ? (
              <>
                <span
                  style={{ marginRight: "10px" }}
                  onClick={() => updatePrescription(prescriptionItem._id)}
                >
                  <i className="fa" style={{ fontSize: "25px", cursor: "pointer" }}>&#xf040;</i>
                </span>
                <span
                  onClick={() => handleDeletePrescription(prescriptionItem._id)}
                >
                  <i className="fa" style={{ fontSize: "25px",paddingLeft: "10px", cursor: "pointer" }}>&#xf1f8;</i>
                </span>
              </>
            ) : (
              <>
                <CustomCheckbox
                  onChange={(e) =>
                    prescriptionIdsForPlaceOrder(
                      prescriptionItem._id,
                      e.target.checked
                    )
                  }
                />
              </>
            )}
          </Col>
        </Row>
      </div>

      {showUpdateModal && (
        <HandlePrescriptionModal
          prescriptionItem={prescriptionItem}
          openModal={showUpdateModal}
          setShowUpdateModal={setShowUpdateModal}
          is_new={false}
          prescriptionIndex={prescriptionIndex}
        />
      )}

      <Modal show={showImageInModal} onHide={hideImageModal} keyboard={false} centered>
        <Modal.Body style={{ display: "flex", justifyContent: "center" }}>
          <img
            src={
              prescriptionItem.prescription_images &&
              prescriptionItem.prescription_images[activeImage]
            }
            style={{ width: "100%" }}
          />
        </Modal.Body>
      </Modal>
    </>
  );
};

export default PrescriptionItemView;
