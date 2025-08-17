import { useEffect, useState } from 'react';
import { Col, Row } from 'react-bootstrap';
import styled from 'styled-components';
import ServiceCard from './ServiceCard';

const HomeCTA = () => {
	const [serviceAs, setServiceAs] = useState('/my-prescription');
	const [serviceTo, setServiceTo] = useState('/my-prescription');

	useEffect(() => {
		if (window.innerWidth < 768) {
			setServiceAs('/category/buy-over-the-counter-medicine-online-in-dhaka');
			setServiceTo('/category/:slug');
		}
		window.addEventListener('resize', () => {
			if (window.innerWidth < 768) {
				setServiceAs('/category/buy-over-the-counter-medicine-online-in-dhaka');
				setServiceTo('/category/:slug');
			} else {
				setServiceAs('/my-prescription');
				setServiceTo('/my-prescription');
			}
		});
	}, []);

	return (
		<div className={'container home-floting-advertise services-provided p-1'}>
			<Row className="service-row">
				<Col md={4} xs={4} className="service">
					<ServiceCard
						//urlAs={serviceAs}
						urlAs="/my-prescription"
						title="Upload Prescription"
						img="https://cdn.osudpotro.com/assets/upload-prescription.png"
						imgRes="https://cdn.osudpotro.com/assets/upload-prescription.png"
						cls="delivery"
						buttonTxt="Upload Now"
						discountTxt="Upto 15% Off "
						buttonClass="upload-btn"
					/>
				</Col>
				<Col md={4} xs={4} className="service">
					<ServiceCard
						urlAs="/category/buy-healthcare-product-online-in-dhaka"
						title="Healthcare Products"
						img="https://cdn.osudpotro.com/assets/pngwing.png"
						imgRes="https://cdn.osudpotro.com/assets/pngwing.png"
						// imgRes="/assets/images/pngwing.png"
						cls="doctor"
						buttonTxt="Order Now"
						discountTxt="Upto 40% Off"
						buttonClass="products-btn"
					/>
				</Col>
				<Col md={4} xs={4} className="service">
					<ServiceCard
						urlAs="/contact-us-for-medicine-home-delivery"
						title="Help Line"
						img="https://cdn.osudpotro.com/assets/help-line.png"
						imgRes="https://cdn.osudpotro.com/assets/help-line.png"
						cls="call-center"
						buttonTxt="Call Now"
						number="09610-001122"
						discountTxt=""
						buttonClass="helpline-btn"
					/>
				</Col>
			</Row>
			<BoxShadow />
		</div>
	);
};

export default HomeCTA;

const BoxShadow = styled.div`
	width: 55%;
	margin: 50px auto 0px auto;
	height: 2px;
	background-image: linear-gradient(
		to right,
		rgba(255, 255, 255, 0),
		rgba(183, 183, 183, 0.75),
		rgba(255, 255, 255, 0)
	);
	@media (max-width: 767px) {
		margin: 30px auto 0px auto !important;
	}
`;
