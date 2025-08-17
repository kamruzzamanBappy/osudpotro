import Image from 'next/image';
import { Button, Modal } from "react-bootstrap";
import styled from "styled-components";
import { imageLoader } from "../../helpers/utils";
import Blink from '../Blink';
const StyledModal = styled(Modal)`
    text-align:center;
    .modal-content{
        border: 1px solid rgb(0 0 0 / 10%);
    }
    .modal-heading{
        font-size:21px;
        font-weight:500;
    }
    img{
        margin:15px
    }
    .modal-subHeading{
        font-size:16px;
        font-weight:500;
    }
    .profile-description{
        width:75%;
        margin:0 auto 30px;
        line-height: 1.5;
    }
    .modal-footer{
        padding: 12px 10px;
        display:flex;
        border-top: 1px solid #f7f7f7;
        justify-content:space-between;
        .btn{
            min-width: 115px !important;
            min-height: 35px !important;
            height: 35px !important;
            font-size: 13px !important;
            padding: 5px !important;
            border-radius: 5px;
            &.nav-link{
                align-items: center;
                display: inline-flex;
                justify-content: center;
            }
        }
    }
`
const ProfileCompleteModal = ({showModal,hideModal}) => {

    return ( 
        <StyledModal
            show={showModal}
            onHide={hideModal}
            keyboard={false}
            size="lg"
            backdropClassName="profile-completion-modal-backdrop"
            centered
        >
        <Modal.Header
          className="add-address-modal-header"
        ></Modal.Header>
        <Modal.Body >
          <p className="modal-heading">Profile Completion</p>
          <Image loader={imageLoader} src={`/assets/images/profile-completion-min.webp`} alt={'completion image'} width={300} height={237}/>
          <p className="modal-subHeading">Complete your profile</p>
          <p className="profile-description">
            Please complete your profile to get offers and discount
          </p>
        </Modal.Body>
        <Modal.Footer>
            <Button variant="link" className="btn-green" onClick={()=>hideModal(false)}>I'll do it later</Button>
            <Blink to="/profile"  className="btn btn-primary btn-green" onClick={()=>hideModal(false)}>Go to profile</Blink>
        </Modal.Footer>
        </StyledModal>
    );
}
 
export default ProfileCompleteModal;