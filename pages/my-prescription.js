import { filter, map } from "lodash";
import dynamic from 'next/dynamic';
import Router from 'next/router';
import { useEffect, useState } from 'react';
import { Button, Col, Container, Modal, Row } from 'react-bootstrap';
import { useDispatch, useSelector } from "react-redux";
import Swal from 'sweetalert2';
import Cookies from 'universal-cookie';
import allActions from "../actions";
import fireApi from "../api";
import { RootImgUrl } from "../constants/const";
import HandlePrescriptionModal from "../containers/handlePrescription";
import { LayoutProvider } from "../context/layoutContext";
import { checkResponseAndAuthState, emptyLogState } from "../helpers/functions";

const ProfileNav = dynamic(() => import('../components/ProfileNav'));
const cookies = new Cookies();


const Prescription = () => {
	const dispatch = useDispatch();
	const currentUser = useSelector((state) => state.login.currentUser)
	const prescriptionList = useSelector((state) => state.PrescriptionList.prescriptionData);
	const [confirmWithPrescriptionModal, setConfirmWithPrescriptionModal] = useState(false);
	const [showUpdateModal, setShowUpdateModal] = useState(false);
	const [prescriptions, setPrescriptions] = useState([]);
	const [prescriptionsItem, setPrescriptionsItem] = useState({});
	const [deleteId, setDeleteId] = useState("");
	const [isGuestUser, setIsGuestUser] = useState(false);
	const [detailModal, setDetailModal] = useState(false);
	const addPrescription = () => {
		setShowUpdateModal(true);
	};
	const handleClose = () => {
		setConfirmWithPrescriptionModal(false)
		setDetailModal(false)
	}



	const PrescriptionHtml = (prscriptions) => {
		const filteredPrescriptions = filter(prscriptions, pr => pr.prescription_images.length > 0 && pr)
		
		return map(filteredPrescriptions, (pr, key) => {
			const multiClass = pr.prescription_images !== undefined && pr.prescription_images.length > 1 ? 'hasMulti': '';
			const bgStyle = { backgroundImage: `url("${RootImgUrl}${pr.prescription_images[0]}")` }
			return <Col xl={3} lg={4} md={6} key={`prs_${key}`} >
				<div onClick={() => {
					setPrescriptionsItem(pr)
					setDetailModal(true)
				}} className={`prescription-block ${multiClass}`} 
				style={bgStyle} />
				<i className="fa delete-icon" onClick={() => {
					setConfirmWithPrescriptionModal(true)
					setDeleteId(pr._id)
				}} >&#xf1f8;</i>
				
				<p className="prescription-block_title">{pr.name}</p>
			</Col>
		})
	}

	useEffect(() => {
		window.scrollTo(0, 0)
		const user_type_cookie = cookies.get("user_type");
		if (user_type_cookie !== "user") {
			emptyLogState(dispatch)
			setIsGuestUser(true)
			Router.push({
				pathname: '/login',
				query: { from: Router.router.asPath },
			})
		}
		if(currentUser?.userType==="user") {
			fetchDataFromServer()
		}
	}, [currentUser])

	useEffect(() => {
		if (prescriptionList && prescriptionList.length > 0) {
			setPrescriptions(prescriptionList);
		}
	}, [prescriptionList])

	const fetchDataFromServer = () => {
		return fireApi
			.callApiWithToken(
				"prescriptions/get_my",
				{},
				cookies.get("token"),
				cookies.get("user_id")
			)
			.then((res) => {
				if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
				if(!res.data.status){
					Swal.fire('Error', res.data.message, 'error')
					return;
				}
				dispatch(allActions.prescriptionActions.prescription(res.data.data))
			});
	};

	const handlePrescriptionItemDelete = () => {
		fireApi.callApiWithToken(
				"prescriptions/delete",
				{ prescription_id: deleteId },
				cookies.get("token"),
				cookies.get("user_id")
			).then((res) => {
				if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
				if(!res.data.status){
					Swal.fire('Error', res.data.message, 'error')
					return;
				}
				const newPrescriptionList = filter(prescriptions, pr => pr._id !== deleteId)
				dispatch(allActions.prescriptionActions.prescription(newPrescriptionList));
				setConfirmWithPrescriptionModal(false)
				setDeleteId("")
				if (newPrescriptionList.length === 0) setPrescriptions([])

			});
	}

	return (
		<>
			{ !isGuestUser ?
				<LayoutProvider layout="Main">
					<Container className="profile-pages-content-area-container">
						<Row>
							<Col lg={3} md={12} className="profile-pages-content-area-item-nav">
								<ProfileNav />
							</Col>
							<Col lg={9} md={12} className="profile-pages-content-area-item-content">
								<div className="title-heading">
									<span className="title-heading-small-styles">My</span>
									prescription
								</div>
								<button className="btn-secondary add-prescription-button" onClick={() => addPrescription()}>
									Add New
								</button>
								<Row className="profile-history-singel-order-area">
									{prescriptions.length > 0 && PrescriptionHtml(prescriptions)}
								</Row>
							</Col>
						</Row>
					</Container>

					{showUpdateModal && (
						<HandlePrescriptionModal
							openModal={showUpdateModal}
							setShowUpdateModal={setShowUpdateModal}
							is_new={true}
							setPrescriptions={setPrescriptions}
						/>
					)}

					{detailModal && (
						<HandlePrescriptionModal
							prescriptionItem={prescriptionsItem}
							openModal={detailModal}
							setShowUpdateModal={setDetailModal}
							is_new={false}
							setPrescriptions={setPrescriptions}
						/>
					)}


					<Modal show={confirmWithPrescriptionModal} onHide={handleClose} keyboard={false} centered>
						<Modal.Header closeButton></Modal.Header>
						<Modal.Body className="guest-modal-message">
							Do you want to remove this prescription?
						</Modal.Body>
						<Modal.Footer
							className="guest-modal-footer"
							style={{ justifyContent: "center" }}
						>
							<Button
								className="guest-modal-footer-button mr-2"
								variant="secondary"
								onClick={() => handlePrescriptionItemDelete()}
							>
								Yes
						</Button>
							<Button
								className="guest-modal-footer-button"
								variant="secondary"
								onClick={() => {
									setConfirmWithPrescriptionModal(currConfirmWithPrescriptionModal => !currConfirmWithPrescriptionModal)
									setDeleteId("")
								}}
							>
								No
						</Button>
						</Modal.Footer>
					</Modal>

				</LayoutProvider> : <></>
			}
		</>
	);
};

export default Prescription;
