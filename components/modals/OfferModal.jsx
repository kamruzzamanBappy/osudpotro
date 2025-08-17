import { useState } from "react";
import { Button, Form, Modal } from "react-bootstrap";
import OfferCard from "../OfferCard";

const OfferModalComponent = ({
  show,
  handleModalClose,
  setOfferCode,
  offers,
}) => {
  
  const [validated, setValidated] = useState(false);
  const [opCode, setOpCode] = useState('');

  const handleSubmit = (event) => {
    const form = event.currentTarget;
    event.preventDefault();
    if (form.checkValidity() === false) {
      event.stopPropagation();
    }else{
        setOfferCode(opCode)
        handleModalClose()
    }
    setValidated(true);
  };

  return (
    <Modal
      show={show}
      onHide={handleModalClose}
      backdrop="static"
      keyboard={false}
      centered={true}
      size="md"
      className="arrange-me-modal-area"
    >
    <Form noValidate validated={validated} onSubmit={handleSubmit}>
      <Modal.Header className="form-modal-header" closeButton>Apply Offer</Modal.Header>
      <Modal.Body className="form-modal-content justify-content-left">
        <Form.Group controlId="madicine-name" className="mb-4">
            <Form.Label>Offer Code</Form.Label>
            <div className="control-group d-flex">
              <Form.Control type="text" placeholder="Enter Offer Code" required value={opCode} 
                onChange={(e)=> setOpCode(e.currentTarget.value)}
                onBlur={(e)=> setOpCode(e.currentTarget.value)}
              />
              <Button
                className="form-btn apply-btn"
                variant="secondary"
                type="submit"
              >
                Apply
              </Button>
            </div>
            <Form.Control.Feedback type="invalid"> Please enter offer Code.</Form.Control.Feedback>
        </Form.Group>
        <div className="offer-list">
          { offers?.map( offer => <OfferCard key={offer._id} offer={offer} setCode={setOpCode}/>) }
        </div>
      </Modal.Body>
      </Form>
    </Modal>
  );
};
export default OfferModalComponent;
