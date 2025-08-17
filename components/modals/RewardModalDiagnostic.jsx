import { useRouter } from 'next/router';
import { useEffect, useState } from "react";
import { Button, Col, Form, Modal, Row } from "react-bootstrap";
import { useSelector } from "react-redux";
import { toFloat } from '../../helpers/functions';

const RewardModal = ({
  show,
  handleModalClose,
  setRewardBonus,
}) => {
  const currentUser = useSelector((state) => state.login.currentUser)
  const cartState = useSelector((state) => state.diagnostic.orderData);
  const history = useRouter()
  const [validated, setValidated] = useState(false);
  const [points,setPoints] = useState(0)
  const [availableRewards,setAvailableRewards] = useState(0)
  const [max, setMax] = useState(0)
  const [error,setError] = useState('')

  useEffect(()=>{
    if(currentUser.wallet_amount){
      setAvailableRewards(currentUser.wallet_amount)
      if(currentUser.wallet_amount !== 0){
        
      }
    } 
  },[currentUser])

  useEffect(()=>{
    // if(availableRewards !== 0 && cartState.grand_total !== undefined && cartState.grand_total !== 0){
    //     if(availableRewards < cartState.grand_total){
    //       setMax(availableRewards)
    //     }else{
    //       setMax(cartState.grand_total)
    //     }
    // }
  },[availableRewards,cartState])

  const handleSubmit = (event) => {
    const form = event.currentTarget;
    event.preventDefault();
    if (form.checkValidity() === false) {
      event.stopPropagation();
    }else{
      setRewardBonus(toFloat(points))
      handleModalClose(true)
      setPoints(0)
    }

    setValidated(true);
  };

  const handleOnChange = (value) =>{
    const inputVal = parseFloat(value)
    if(inputVal !== '' && inputVal < 1){
      setError('Reward points may not less than 1')
    }
    if(inputVal !== '' && inputVal > availableRewards){
      setError('Reward points may not greater than available rewards')
    }
    if(inputVal !== '' && inputVal > cartState.cartTotal){
      setError('Reward points may not greater than total amount')
    }
    setPoints(parseFloat(value))
  }


  return (
    <Modal
      show={show}
      onHide={handleModalClose}
      backdrop="static"
      keyboard={false}
      centered={true}
      className="arrange-me-modal-area"
    >

    <Form noValidate validated={validated} onSubmit={handleSubmit}>
      <Modal.Header className="form-modal-header" closeButton>{availableRewards !== 0 && 'Use Rewards Points' }</Modal.Header>

      <Modal.Body className="form-modal-content justify-content-left pr-5">
        {availableRewards === 0 ? 
        <h4 className="text-center">You have 0 reward points available.</h4> : 
          <>
            <Form.Group as={Row} controlId="points-available">
                <Form.Label column sm="6">Available Rewards</Form.Label>
                <Form.Label column sm="6">{parseFloat(availableRewards).toFixed(2)}</Form.Label>
            </Form.Group>

            <Form.Group as={Row} controlId="points">
                <Form.Label column sm="6">Enter amount to use</Form.Label>
                <Col sm="6">
                  <Form.Control type="number" min={1} max={max} step={0.01} value={points} onChange={(e)=> handleOnChange(e.currentTarget.value)}/>
                  {error !=='' && 
                    <Form.Control.Feedback type="invalid">
                      {error}
                    </Form.Control.Feedback>
                  }
                </Col>
            </Form.Group>
          </>
        }
        
      </Modal.Body>
      <Modal.Footer className="guest-modal-footer form-footer pb-4">
      {availableRewards !== 0 ? 
        <Button
          className="guest-modal-footer-button form-btn"
          variant="secondary"
          type="submit"
        >
          Apply 
        </Button> :

          <Button
          className="guest-modal-footer-button form-btn reward-btn"
          variant="secondary"
          type="button"
          onClick = {()=> history.push("/osudpotro-reward","/osudpotro-reward")}
        >
          Go to osudpotro Reward
        </Button>
      }
      </Modal.Footer>

      </Form>
    </Modal>
  );
};
export default RewardModal;
