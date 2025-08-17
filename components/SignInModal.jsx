import Router from 'next/router';
import { useEffect, useState } from 'react';
import { Button, Modal } from 'react-bootstrap';
import Cookies from "universal-cookie";

const cookies = new Cookies();

const SignInModal = ({ show, setHandleClose, cartData = null }) => {
	
	const [cartTobeAdd, setCartTobeAdd]  = useState(null)
	

	const handleSignIn = () => {
		if(!!cartTobeAdd){
			let time = new Date()
			time.setMinutes(time.getMinutes()+20);
			cookies.set("itemTobeCart", JSON.stringify(cartData), { path: "/", expires: time })
		}
		setHandleClose(false)
		Router.push({
			pathname: '/login',
			query: { from: Router.router.asPath },
	  	})
	};

	useEffect(() => {
		if(!!cartData){
			setCartTobeAdd(cartData)
		}
	},[cartData])
	

	const handleClose = () => {
		setHandleClose(false)
	};

	return (
		<Modal show={show} onHide={handleClose} backdrop="static" keyboard={false} centered>
			<Modal.Header className="guest-modal-header" closeButton></Modal.Header>
			<Modal.Body className="guest-modal-message">Login or Sign Up to buy products and access you account</Modal.Body>
			<Modal.Footer className="guest-modal-footer" style={{ justifyContent: 'center' }}>
				<Button className="guest-modal-footer-button" variant="secondary" onClick={handleSignIn}>
					LOGIN/SIGN UP
				</Button>
			</Modal.Footer>
		</Modal>
	);
};

export default SignInModal;
