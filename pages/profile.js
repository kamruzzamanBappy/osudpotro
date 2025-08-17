/* eslint-disable prettier/prettier */
import Router from 'next/router';
import { useEffect, useState } from 'react';
import { Col, Container, Row } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import Cookies from 'universal-cookie';
import ProfileDetails from '../components/ProfileDetails';
import ProfileNav from '../components/ProfileNav';
import { LayoutProvider } from '../context/layoutContext';
import { emptyLogState } from '../helpers/functions';

const cookies = new Cookies();

const ProfilePage = () => {
	const dispatch = useDispatch();
	const [isGuestUser, setIsGuestUser] = useState(false);
	const currentUser = useSelector((state) => state.login.currentUser);

	useEffect(() => {
		window.scrollTo(0, 0);
		const user_type_cookie = cookies.get('user_type');
		if (user_type_cookie && user_type_cookie !== 'user') {
			emptyLogState(dispatch);
			setIsGuestUser(true);
			Router.push({
				pathname: '/login',
				query: { from: Router.router.asPath },
			});
		}
	}, [currentUser]);

	return (
		<>
			{!isGuestUser ? (
				<LayoutProvider layout="Main">
					<Container className="profile-pages-content-area-container">
						<Row>
							<Col lg={3} md={12} className="profile-pages-content-area-item-nav">
								<ProfileNav />
							</Col>
							<Col lg={9} md={12} className="profile-pages-content-area-item-content">
								<ProfileDetails />
							</Col>
						</Row>
					</Container>
				</LayoutProvider>
			) : (
				<></>
			)}
		</>
	);
};

export default ProfilePage;
