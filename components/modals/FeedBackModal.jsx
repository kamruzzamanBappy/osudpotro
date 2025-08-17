
import { useState } from "react";
import { Modal } from "react-bootstrap";
import { useSelector } from "react-redux";
import Swal from 'sweetalert2';
import Cookies from "universal-cookie";
import allActions from "../../actions";
import fireApi from "../../api";
import StarRating from "./../StarRating";

const cookies = new Cookies();

const FeedBackModal = ({showFeedbackModal,handleClose, orderItem, setRefetch }) => {
    
    const currentUser = useSelector((state) => state.login.currentUser)
    const [deliveryRating,setDeliveryRating] = useState(0)
    const [productRating,setProductRating] = useState(0)
    const [customerCareRating,setCustomerCareRating] = useState(0)
    const [sugesstions,setSugesstions] = useState('')
    
    const clearField = () => {
        setDeliveryRating(0)
        setProductRating(0)
        setCustomerCareRating(0)
        setSugesstions('')
    }

    const handleFeedbackSubmit = () => {
        const params = { 
            order_id: orderItem._id,
            delboy_rating: deliveryRating ,
            product_rating: productRating ,
            customer_care_rating: customerCareRating ,
            customer_message: sugesstions ,
        }
        fireApi
            .callApiWithToken(
                'users/add_customer_feedback',
                params,
                currentUser.token,
                currentUser._id
            )
            .then((res) => {
            if (!res || !res.data) return
            if(!res.data.status){
                clearField()
                handleClose()
                Swal.fire('error', res.data.message, 'error')
                return
            }

            if (res && res.token_refreshed) {
                let expiry = new Date()
                expiry.setDate(expiry.getDate() + 365)
                cookies.set("token", res.token, { path: "/", expires: expiry })
                dispatch(allActions.loginActions.currentUserToStore({ ...currentUser, token: res.token }))
            }
            clearField()
            handleClose()
            !!setRefetch && setRefetch(true);
            // Router.reload(window.location.pathname);
        });
    }

    return ( 
        <Modal show={showFeedbackModal} centered onHide={handleClose} keyboard={false} size="md" className="feedback-modal">
            <Modal.Header closeButton >
                Order Feedback (#{!!orderItem && orderItem.order_ref})
            </Modal.Header>
            <Modal.Body >
            <div className="mb-4">
                <label>Delivery man rating</label>
                <StarRating active={true} 
                count={deliveryRating} 
                setParentRating={setDeliveryRating}/>
            </div>
            <div className="mb-4">
                <label>Product rating</label>
                <StarRating active={true} 
                count={productRating} 
                setParentRating={setProductRating}/>
            </div>
            <div className="mb-4">
                <label>Customer care rating</label>
                <StarRating active={true} 
                count={customerCareRating} 
                setParentRating={setCustomerCareRating}/>
            </div>
            <div className="mb-4 form-group">
                <label>Write any suggestions</label>
                <input type="text" value={sugesstions} onChange={e => setSugesstions(e.target.value)} className="form-control"/>
            </div>
            </Modal.Body>
            <Modal.Footer>
                <button className="btn form-btn apply-btn text-white" onClick={handleFeedbackSubmit}>Submit</button>
            </Modal.Footer>
        </Modal>
     );
}
 
export default FeedBackModal;