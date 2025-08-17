
import Image from 'next/image'
import {Row,Col,Container} from 'react-bootstrap'
import { makeStyles } from '@material-ui/core'
import bannerimage from '../assets/images/online_doctor.webp'
import { imageLoader, shimmer, toBase64 } from "../helpers/utils"

const useStyle = makeStyles(theme => ({
    root:{
        width: '75%',
        margin: '0 auto',
        alignItems:'center',
        [theme.breakpoints.down('sm')]: {
            width: '100%',
        },
        '& img':{
            marginTop:'-5px'
        },
        '& h2':{
            [theme.breakpoints.down('sm')]: {
                fontSize:'18px',
            }
        },
        '& p':{
            fontSize:'18px',
            lineHeight:'24px',
            marginTop: '15px',
            marginBottom: '30px',
            [theme.breakpoints.down('sm')]: {
                fontSize:'14px',
                lineHeight:'20px',
                marginTop: '12px',
                marginBottom: '12px'
            }
        },
        '& .highlighted':{
            color:'#ec6919',
            fontSize: '18px',
            fontWeight: 500,
            [theme.breakpoints.down('sm')]: {
                fontSize: 14
            }
        },
        '& .material-icons':{
            position: 'relative',
            top: 6,
            [theme.breakpoints.down('sm')]: {
                top: 3,
                fontSize: 18
            }
        }
    },
    orderNowBtn:{
        marginTop: 30,
    
        [theme.breakpoints.down('sm')]: {
            fontSize: 14,
            maxWidth: '110px',
            minWidth: '110px !important',
            lineHeight: '21px',
            height: 40,
            borderRadius: 5,
            marginTop: 5
        }
    },
    imgWrap:{
        display:'flex',
        justifyContent:'flex-end',
        [theme.breakpoints.down('sm')]: {
            justifyContent: 'flex-start',
            alignItems: 'flex-start',
            marginTop: 10,
        },
        '& img':{
            [theme.breakpoints.down('sm')]: {
                maxWidth: '100%',
                objectFit: 'contain',
                marginTop: 0,
            }
        }
    }
}))

const UploadPrescription = () => {
    
    const classes = useStyle()

    return ( 
        <Container className='py-5' >
            <Row className={classes.root}>
                <Col xs={8} sm={6} className="pl-0 pl-sm-auto">
                    <h2>On-Call Doctor</h2>
                    <p>Do not wait for long serials and wait for a doctor. Call us directly. click on the button below.</p>
                    <a className={`${classes.orderNowBtn} btn-theme`} href="tel:09610001122" data-rb-event-key="tel:09610001122">
                    <span className="material-icons">call</span> Call Now 
                    </a>
                </Col>
                <Col xs={4} sm={6} className={classes.imgWrap}>
                    <Image loader={imageLoader} src={bannerimage} alt="Onine Doctor at osudpotro"
                    blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(250, 310))}`}
                    placeholder="blur"
                     width={250} height={310} lazy="true"/>
                </Col>
            </Row>  
        </Container>      
    );
}
 
export default UploadPrescription;