import { useState } from 'react';
import { Button, Modal } from 'react-bootstrap';
import Swiper from 'react-id-swiper';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';
import Cookies from 'universal-cookie';
import allActions from '../actions';
import fireApi from '../api';
import { assetRootUrl, RootThumbImgUrl } from "../constants/const";
import { checkResponseAndAuthState } from '../helpers/functions';
import LogicalFuncs from '../logicals/handleHomeData';
const cookies = new Cookies()

const HandlePrescriptionModal = ({
	prescriptionItem = {},
	openModal = false,
	setShowUpdateModal,
	is_new = false,
	prescriptionIndex,
}) => {

	const swipperParams = {
		slidesPerView: 2,
		spaceBetween: 10,
		pagination: { el: '.swiper-pagination', clickable: true },
		slideToClickedSlide: true,
		shouldSwiperUpdate: true,
		activeSlideKey: 0,
		observer: true,
		lazy: {
			loadPrevNext: true,
		},
		// navigation: {
		// 	nextEl: '.swiper-button-next.customized',
		// 	prevEl: '.swiper-button-prev.customized'
		// },
		
	}

	const dispatch = useDispatch()
	const currentUser = useSelector((state) => state.login.currentUser)
	const prescriptionListFromRedux = useSelector((state) => state.PrescriptionList.prescriptionData) || []
	const [newPrescription, setNewPrescription] = useState({ ...prescriptionItem,mobile:currentUser?.mobile })
	const [showPrescriptionDetails, setShowPrescriptionDetails] = useState(openModal)
	
	const handleNewPrescription = () => {
		const apiName = is_new ? 'prescriptions/add' : 'prescriptions/update';
		const params = { name: newPrescription.name, images: JSON.stringify(newPrescription.prescription_images), mobile: newPrescription.mobile};
		if (!is_new) params['prescription_id'] = prescriptionItem._id;

		return fireApi
			.callApiWithToken(
				apiName,
				params,
				cookies.get('token'),
				cookies.get('user_id')
			)
			.then((res) => {
				if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
				if(!res.data.status){
					Swal.fire('Error', res.data.message, 'error')
					return;
				}
				if (!is_new) {
					let tmpArray = [...prescriptionListFromRedux]
					tmpArray[prescriptionIndex] = {
						...tmpArray[prescriptionIndex],
						...newPrescription,
					}
					dispatch(allActions.prescriptionActions.prescription(tmpArray))
				} else {
					let tmpObj = { ...newPrescription }
					tmpObj['_id'] = res.data.data && res.data.data._id
					let tmpArray = [...prescriptionListFromRedux]
					tmpArray.push(tmpObj)
					dispatch(allActions.prescriptionActions.prescription(tmpArray))
				}
				setNewPrescription({})
				setShowPrescriptionDetails(false)
				setShowUpdateModal(false)
			});
	}

	const cancelNewPrescription = () => {
		setNewPrescription({})
		setShowPrescriptionDetails(false)
		setShowUpdateModal(false)
	}

	const handleNewName = (e) => {
		e.persist()
		let tmpObj = { ...newPrescription }
		tmpObj['name'] = e.target.value;
		setNewPrescription(tmpObj)
	}

	const handleNewPhone = (e) => {
		e.persist();
		let tmpObj = { ...newPrescription }
		tmpObj['mobile'] = e.target.value
		setNewPrescription(tmpObj)
	}

	const handleImages = (e) => {
		e.persist();
		return fireApi
			.uploadImages({
				images: Object.values(e.target.files),
				apiName: 'prescriptions/upload/images',
				currentToken: cookies.get('token'),
				_id: cookies.get('user_id'),
			})
			.then((res) => {
				if (!res || !res.data || !res.data.status) return;

				if (res && res.token_refreshed) {
					LogicalFuncs.storeRefreshToken({
						res,dispatch,allActions,cookies,
					});
				}
				let tmpObj = { ...newPrescription };
				tmpObj['prescription_images'] =
					newPrescription && newPrescription.prescription_images
						? [...newPrescription.prescription_images, ...res.data.data]
						: [...res.data.data];
				setNewPrescription(tmpObj);
			});
	}

	return (
		<Modal show={showPrescriptionDetails} centered onHide={cancelNewPrescription} backdrop="static" keyboard={false}>
			<Modal.Header closeButton>
				<div style={{ textAlign: 'center', width: '100%' }} className="prescription-new-header">
					{is_new ? 'Add Prescription' : 'Update Prescription'}
				</div>
			</Modal.Header>
			<Modal.Body className="prescription-modal">
				<div style={{ paddingTop: '20px', textAlign: 'center' }}>
					{newPrescription && newPrescription.prescription_images ? (
						<Swiper {...swipperParams}>
							<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
								<img src={`${assetRootUrl}addphoto.png`} style={{ width: 'inherit', position: 'relative' }}/>
								<input
									type="file"
									style={{ opacity: 0, overflow: 'hidden', position: 'absolute' }}
									className="new-prescription-input-file"
									onChange={(e) => handleImages(e)}
									multiple={true}
								/>
							</div>
							{newPrescription.prescription_images.map((singleImg, index) => (
								<img key={index} src={`${RootThumbImgUrl}${singleImg}` || `${assetRootUrl}imageNotFound.png`} style={{ objectFit: 'contain' }}/>
							))}
						</Swiper>
					) : (
						<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
							<img src={`${assetRootUrl}addphoto.png`} style={{ width: 'inherit', position: 'relative' }} alt="Add prescriptions"/>
							<input
								type="file"
								style={{ opacity: 0, overflow: 'hidden', position: 'absolute' }}
								className="new-prescription-input-file"
								onChange={(e) => handleImages(e)}
								multiple={true}
							/>
						</div>
					)}
					<input
						type="text"
						name="name"
						value={prescriptionItem.name || newPrescription.name}
						onChange={(e) => handleNewName(e)}
						className="new-prescription-name-input"
						placeholder="Enter Name"
					/>
					<input
						type="text"
						name="mobile"
						value={prescriptionItem.mobile || newPrescription.mobile }
						onChange={(e) => handleNewPhone(e)}
						className="new-prescription-name-input mt-2"
						placeholder="Phone Number e.g:+8801xxxxxx"
						maxlength="14"
					/>
				</div>
			</Modal.Body>
			<Modal.Footer className="guest-modal-footer" style={{ justifyContent: 'center' }}>
				<Button className="guest-modal-footer-button" variant="secondary" onClick={handleNewPrescription}>
					{is_new ? 'Add Prescription' : 'Update Prescription'}
				</Button>
			</Modal.Footer>
		</Modal>
	)
}
export default HandlePrescriptionModal;
