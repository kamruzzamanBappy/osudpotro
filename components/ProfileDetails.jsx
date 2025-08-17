/* eslint-disable no-nested-ternary */
/* eslint-disable prettier/prettier */
/* eslint-disable arrow-body-style */
/* eslint-disable no-underscore-dangle */
/* eslint-disable vars-on-top */
/* eslint-disable no-var */
/* eslint-disable prefer-const */
/* eslint-disable no-shadow */
/* eslint-disable consistent-return */
import { find } from 'lodash';
import router from 'next/router';
import { createRef, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';
import Cookies from 'universal-cookie';
import allActions from '../actions';
import fireApi from '../api';
import { RootImgUrl } from '../constants/const';
import { checkResponseAndAuthState } from '../helpers/functions';

const cookies = new Cookies();

const ProfileDetails = () => {
	const profilePic = 'project_assets/profile.png';

	const inputFile = createRef();
	const currentUser = useSelector((state) => state.login.currentUser);
	const dispatch = useDispatch();
	const [file, setFile] = useState({});
	const [newName, setNewName] = useState('');
	const [newEmail, setNewEmail] = useState('');
	const [googleMapActive, setGoogleMapActive] = useState(false);
	const [address, setAddress] = useState(currentUser.addressFromGoogle || '');
	const [primaryAddress, setPrimaryAddress] = useState('');
	const [primaryContactNumber, setPrimaryContactNumber] = useState('');
	const [completeness, setCompleteness] = useState(0);

	const fetchUserDetailFromServer = (apiname, parameter = {}) => {
		return fireApi
			.callApiWithToken(
				apiname,
				parameter,
				currentUser.token || cookies.get('token'),
				currentUser._id || cookies.get('user_id'),
			)
			.then((res) => {
				if (!res || !res.data || !res.data.status) return;

				if (res && res.token_refreshed) {
					var expiry = new Date();
					expiry.setDate(expiry.getDate() + 365);
					cookies.set('token', res.token, { path: '/', expires: expiry });
					dispatch(
						allActions.loginActions.currentUserToStore({
							...currentUser,
							token: res.token,
						}),
					);
				}

				return res.data;
			});
	};

	const fetchAddressesFromServer = (apiname, parameter = {}) => {
		return fireApi
			.callApiWithToken(
				apiname,
				parameter,
				currentUser.token || cookies.get('token'),
				currentUser._id || cookies.get('user_id'),
			)
			.then((res) => {
				if (!res || !res.data || !res.data.status) return;

				if (res && res.token_refreshed) {
					var expiry = new Date();
					expiry.setDate(expiry.getDate() + 365);
					cookies.set('token', res.token, { path: '/', expires: expiry });
					dispatch(
						allActions.loginActions.currentUserToStore({
							...currentUser,
							token: res.token,
						}),
					);
				}
				let apiResponse = res.data.data;
				if (apiResponse) {
					let newStorage = { ...currentUser, addressBook: apiResponse };
					dispatch(allActions.loginActions.currentUserToStore(newStorage));
					const prAddress = find(apiResponse, (address) => address.is_primary === 1);
					setPrimaryAddress(prAddress.address);
				}
			});
	};

	const fetchUserDetails = async (newData) => {
		try {
			const response = await fireApi.callApiWithToken(
				'users/get_detail',
				{},
				currentUser.token || cookies.get('token'),
				currentUser._id || cookies.get('user_id'),
			);
			dispatch(
				allActions.loginActions.currentUserToStore({
					...newData,
					profile_completion: response.data.data.profile_completion,
				}),
			);
		} catch (error) {
			console.log(error.response);
		}
	};

	const percentageToDegrees = (percentage) => {
		return (percentage / 100) * 360;
	};

	const transformProgressbar = () => {
		const leftBar = document.querySelector('.progress-left .progress-bar');
		const rightBar = document.querySelector('.progress-right .progress-bar');

		if (completeness > 0) {
			if (completeness <= 50) {
				rightBar.style.transform = 'rotate(' + percentageToDegrees(completeness) + 'deg)';
			} else {
				rightBar.style.transform = 'rotate(180deg)';
				leftBar.style.transform = 'rotate(' + percentageToDegrees(completeness - 50) + 'deg)';
			}
		}
	};

	useEffect(() => {
		if (currentUser.userType === 'user') {
			if (currentUser.name !== undefined && currentUser.contact_email !== undefined) {
				setNewName(currentUser.name);
				setNewEmail(currentUser.contact_email);
				setCompleteness(currentUser.profile_completion);
			}
			if (currentUser._id && currentUser._id !== 101 && currentUser.addressBook === undefined) {
				fetchAddressesFromServer('address/get_all');
			} else {
				if (currentUser.addressBook !== undefined) {
					let prAddress = find(currentUser.addressBook, (address) => address.is_primary === 1);
					setPrimaryAddress(prAddress ? prAddress.address : '');
					setPrimaryContactNumber(prAddress ? prAddress.contact : '');
				}
			}
		}
	}, [currentUser]);

	useEffect(() => {
		transformProgressbar();
	}, [completeness]);

	const handleChangeDetails = (detail_type, e) => {
		if (detail_type === 'name') {
			setNewName(e.target.value);
		}
		if (detail_type === 'contact_email') {
			setNewEmail(e.target.value);
		}
	};

	const handleOnAddressclick = (e) => {
		if (e.target.value === '') {
			router.push('/addresses');
		}
	};
	const saveDetail = async (detail_type) => {
		let newState = detail_type === 'name' ? newName : newEmail;
		const propName = detail_type === 'contact_email' ? 'email' : detail_type;
		let response = await fetchUserDetailFromServer(`users/change_${propName}`, {
			[detail_type]: newState,
		});

		if (response.status) {
			if (detail_type === 'name') setNewName(newName);
			else setNewEmail(newEmail);
			const newLocalStorage = {
				...currentUser,
				[detail_type]: newState,
			};
			fetchUserDetails(newLocalStorage);
		} else {
			Swal.fire('Error', response.message, 'error');
		}
	};

	const onSelectFile = (e) => {
		if (e.target.files && e.target.files.length > 0) {
			const reader = new FileReader();
			let files = e.target.files;
			reader.addEventListener('load', () => {
				file.path = reader.result;
				file.object = files[0];
				setFile({ ...file });
				uploadImageToServer(file);
			});
			reader.readAsDataURL(e.target.files[0]);
		}
	};

	const onHandleAddressUpdated = (mapActive, formattedAddress) => {
		setGoogleMapActive(mapActive);
		setAddress(formattedAddress);
	};

	const uploadImageToServer = (file) => {
		return fireApi
			.uploadImages({
				images: Object.values(file),
				apiName: 'users/upload/profile',
				currentToken: cookies.get('token'),
				_id: cookies.get('user_id'),
				image_id: 'user_image',
			})
			.then((res) => {
				if (!res || !res.data || !res.data.status) return;

				if (res && res.token_refreshed) {
					var expiry = new Date();
					expiry.setDate(expiry.getDate() + 365);
					cookies.set('token', res.token, { path: '/', expires: expiry });
					dispatch(
						allActions.loginActions.currentUserToStore({
							...currentUser,
							token: res.token,
						}),
					);
				}
				let apiResponse = res.data.data;
				const newLocalStorage = {
					...currentUser,
					image: apiResponse.image_url,
				};

				if (apiResponse) fetchUserDetails(newLocalStorage);
			});
	};

	const deleteImageFromServer = () => {
		return fireApi
			.callApiWithToken(
				'users/delete_profile_image',
				{},
				currentUser.token || cookies.get('token'),
				currentUser._id || cookies.get('user_id'),
			)
			.then((res) => {
				if (!checkResponseAndAuthState(res, dispatch, currentUser)) return;
				if (!res.data.status) {
					Swal.fire('Error', res.data.message, 'error');
					return;
				}
				const newLocalStorage = { ...currentUser, image: null };
				fetchUserDetails(newLocalStorage);
				setFile({});
				// window.location.reload()
			});
	};

	return (
		<div className="profile-component">
			<div className="title-heading">Profile</div>
			<div className="identity-sec personal-details-sec">
				<div className="progress" data-value="80">
					<span className="progress-left">
						<span className="progress-bar"></span>
					</span>
					<span className="progress-right">
						<span className="progress-bar"></span>
					</span>

					<div
						className="profile-picture"
						style={{
							backgroundImage: `url(${
								file.path
									? file.path
									: currentUser.image !== undefined &&
									  currentUser.image !== '' &&
									  currentUser.image !== null
									? RootImgUrl + currentUser.image
									: RootImgUrl + profilePic
							})`,
						}}
					>
						<i className="fa uplad-btn" onClick={() => inputFile.current.click()}>
							&#xf030;
						</i>
						{currentUser.image !== undefined && currentUser.image !== '' && currentUser.image !== null ? (
							<i className="fa delete-icon" onClick={() => deleteImageFromServer()}>
								&#xf1f8;
							</i>
						) : (
							''
						)}
					</div>
				</div>

				<input
					type="file"
					id="file"
					ref={inputFile}
					onChange={onSelectFile}
					accept="image/*"
					style={{ display: 'none' }}
				/>
				<div
					style={{ marginLeft: '60px' }}
					className="personal-detail-section-row personal-detail-section-row-user-name"
				>
					<span>Name</span>
					<input
						value={newName}
						placeholder="username"
						name="name"
						onChange={(e) => handleChangeDetails('name', e)}
						autoComplete="off"
					/>
					{newName && newName !== (currentUser.name || '') && (
						<span onClick={() => saveDetail('name')}>
							<i className="fa" style={{ fontSize: '25px', cursor: 'pointer' }}>
								&#xf00c;
							</i>
						</span>
					)}
				</div>
			</div>
			<div className="personal-details-sec">
				<div className="personal-detail-section-row">
					<span>Address</span>
					<p>
						<input
							value={primaryAddress || ''}
							placeholder="Address"
							readOnly
							title={primaryAddress || ''}
							onClick={(e) => handleOnAddressclick(e)}
						/>
					</p>
				</div>
				<div className="personal-detail-section-row">
					<div>
						<span>Contact Number</span>
						<p>
							<input
								value={currentUser.mobile || primaryContactNumber}
								placeholder="Contact Number"
								readOnly
							/>
						</p>
					</div>
				</div>
				<div className="personal-detail-section-row" style={{ borderBottom: 'none' }}>
					<span>Email</span>
					<p>
						<input
							value={newEmail}
							placeholder="Email"
							name="contact_email"
							onChange={(e) => handleChangeDetails('contact_email', e)}
						/>
						{newEmail && newEmail !== (currentUser.contact_email || '') && (
							<span onClick={() => saveDetail('contact_email')}>
								<i className="fa" style={{ fontSize: '25px', cursor: 'pointer' }}>
									&#xf00c;
								</i>
							</span>
						)}
					</p>
				</div>
			</div>
		</div>
	);
};

export default ProfileDetails;
