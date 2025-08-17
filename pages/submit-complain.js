import dynamic from 'next/dynamic';
import Router from 'next/router';
import { createRef, useEffect, useState } from 'react';
import { Button, Col, Container, Form, Row } from 'react-bootstrap';
import { useDispatch, useSelector } from "react-redux";
import Swal from 'sweetalert2';
import Cookies from 'universal-cookie';
import fireApi from "../api";
import { LayoutProvider } from "../context/layoutContext";
import { checkResponseAndAuthState, emptyLogState } from '../helpers/functions';
const ProfileNav = dynamic(() => import('../components/ProfileNav'));
const cookies = new Cookies();


const SubmitComplain = () => {
    const inputFile = createRef();
	const dispatch = useDispatch();
    const [isGuestUser, setIsGuestUser] = useState(false);
    const [file, setFile] = useState({});
    const [title,setTitle] = useState("")
    const [description,setDescription] = useState("")
    const [imageUrl,setImageUrl] = useState([])
	const currentUser = useSelector((state) => state.login.currentUser)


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
	}, [currentUser])

    const callUploadApi = async () =>{
        return await new Promise((resolve,reject) => {
            try{
                fireApi.uploadImages({
                    images: Object.values(file),
                    apiName: "users/upload/complain_image",
                    currentToken: cookies.get("token"),
                    _id: cookies.get("user_id"),
                    image_id: "complain_image",
                })
                .then((res) => {
                    if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
                    resolve(res.data.data.image_url)
                })
            } catch (error){
                reject(error)
            }
        })
    }


    const uploadImageToServer = async (file) => {
        const url = await callUploadApi()
        await setImageUrl([...imageUrl,url])
                
    }
    
    const onSelectFile = (e) => {
        let files = e.target.files
        if (files && files.length > 0) {

            let afile;
            for (let i=0; i<files.length; i++){
                let reader = new FileReader();
                afile = files[i]
                reader.addEventListener("load", () => {
                    file.path = reader.result
                    file.object = afile
                    setFile({ ...file })
                    uploadImageToServer(file)
                })
                reader.readAsDataURL(afile)
            }

        }
    }

    const handleComplainSubmit = () => {
        if(title !== "" && description !== ""){
            const params = {title,description}
            if(imageUrl !== ""){
                const imgs = []
                imageUrl.map(img => imgs.push({img}))
                params['images'] = JSON.stringify(imgs)
            }
            return fireApi.callApiWithToken("users/add_user_complain",params,cookies.get('token'),cookies.get('user_id'))
            .then((res) => {
                if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
                if(!res.data.status){
                    Swal.fire('Error', res.data.message, 'error')
                    return;
                }
                Swal.fire('Success', "Complain Submited Successfully", 'success')
                setTitle('')
                setDescription('')
                setFile({})

            });
        }else{
            Swal.fire('Error', "Please enter required fields", 'error')
        }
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
								<div className="title-heading m-0 ">
									<span className="title-heading-small-styles">Submit</span> Complain
								</div>
								<Row className="profile-history-singel-order-area">
                                    <Col lg={9} md={12}>
                                        <Form className="theme-form">
                                            <Form.Group controlId="title">
                                                <Form.Label>Add Title</Form.Label>
                                                <Form.Control type="text" placeholder="Enter title" value={title} onChange={(e)=> setTitle(e.target.value)}/>
                                            </Form.Group>
                                            <Form.Group controlId="description">
                                                <Form.Label>Add Description</Form.Label>
                                                <Form.Control as="textarea" rows={3} placeholder="Enter Description" value={description} onChange={(e)=> setDescription(e.target.value)}/>
                                            </Form.Group>
                                            <Form.Group controlId="complainImage">
                                                <div className="image-placeholder" style={{backgroundImage: `url(${file.path && file.path})`}} >
                                                    <span  onClick={() => inputFile.current.click()} className={file.path !== undefined ? 'hidden' : ''}>Upload Image</span>
                                                    <input
                                                        type="file"
                                                        id="file"
                                                        ref={inputFile}
                                                        onChange={onSelectFile}
                                                        multiple={true}
                                                        accept="image/*"
                                                        style={{ display: "none" }}
                                                    />
                                                </div>
                                            </Form.Group>
                                            <Button variant="secondary" type="button" className="btn-theme btn-sm mt-2" onClick={handleComplainSubmit}>
                                                Submit
                                            </Button>
                                        </Form>
                                    </Col>
								</Row>
							</Col>
						</Row>
					</Container>
				</LayoutProvider> : <></>
			}
		</>
	);
};

export default SubmitComplain;
