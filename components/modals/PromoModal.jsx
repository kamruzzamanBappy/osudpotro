import Image from 'next/image';
import { Modal } from "react-bootstrap";
import styled from 'styled-components';
import { imageLoader } from "../../helpers/utils";
import When from '../When';

const PromoModal = ({showModal,hideModal,imgSrc,sizes,alt='',showLinks=false, loginLink = false}) => {
    const loginUrl = loginLink ? '/profile' : ''
    
    const StyledModal = styled(Modal)`
        .popup-img{
            width: 100%;
        }
        .modal-body{
            display: grid;
            justify-content: center;
            position:relative;
            min-height:120px;
            background-color:#F3F6FB
        }
        .modal-dialog{
            max-width:${sizes.w}px;
        }
        .close{
            padding: .2rem .3rem;
            font-size: 12px;
            @media(min-width:768px){
                padding: .3rem .4rem;
                font-size: 18px; 
            }
        }
    `

    return (
        <StyledModal
            show={showModal}
            onHide={hideModal}
            keyboard={false}
            className="promoPopUpModal"
            >
        <Modal.Header
            className="add-address-modal-header"
            closeButton
        ></Modal.Header>
            <Modal.Body>
                
            
                <a className="a-link-btn"
                    href={loginUrl}
                    target="_blank"
                    >
                    <Image loader={imageLoader} src={imgSrc} alt={alt} className='popup-img' width={sizes.w} height={sizes.h} lazy="true"/>
                </a>
                <When condition={showLinks}>
                    <a className="google-btn"
                    href="https://play.google.com/store/apps/details?id=com.osudpotro"
                    target="_blank"
                    ></a>
                    <a className="apple-btn"
                    href="https://apps.apple.com/us/app/osudpotro-online-pharmacy/id1545307956"
                    target="_blank"
                    ></a>
                </When>
            </Modal.Body>
        </StyledModal>
    )
}

export default PromoModal








