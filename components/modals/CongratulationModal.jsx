import { Modal } from "react-bootstrap";
import { RootImgUrl } from '../../constants/const';

const CongratulationModal = ({showModal,hideModal}) => {
    return (
        <Modal
        show={showModal}
        onHide={hideModal}
        keyboard={false}
      >
        <Modal.Header
          className="add-address-modal-header"
          closeButton
        ></Modal.Header>
        <Modal.Body style={{ display: "grid", justifyContent: "center" }}>
          <img src={`${RootImgUrl}project_assets/group3@3x.png`} style={{ width: "100%" }} alt="Congratulation"/>
          <span style={{ textAlign: "center", paddingBottom: "20px" }}>
            <p className="congratulation-text">
              <b>Congartulations</b>
            </p>
            <p className="congratulation-des">we have added </p>
            <p className="congratulation-des">
              <b className="congratulation-amount">50 taka</b> in your reward balance
            </p>
          </span>
        </Modal.Body>
      </Modal>
    )
}

export default CongratulationModal