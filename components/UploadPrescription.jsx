import { makeStyles } from '@material-ui/core';
import Image from 'next/image';
import { Col, Container, Row } from 'react-bootstrap';
import Blink from '../components/Blink';
import { RootImgUrl } from '../constants/const';
import { imageLoader, shimmer, toBase64 } from '../helpers/utils';
// import bannerimage from '../assets/images/prescription_upload.webp'
import When from './When';
const useStyle = makeStyles((theme) => ({
	root: {
		width: '75%',
		margin: '0 auto',
		alignItems: 'center',
		[theme.breakpoints.down('sm')]: {
			width: '100%',
		},
		'& img': {
			marginTop: '-15px',
		},
		'& h4': {
			fontSize: '1.75rem',
			[theme.breakpoints.down('sm')]: {
				fontSize: '18px',
			},
		},
		'& p': {
			fontWeight: 500,
			fontSize: '16px',
			lineHeight: '1.6',
			marginTop: '15px',
			marginBottom: '30px',
			[theme.breakpoints.down('sm')]: {
				fontSize: '13px',
				lineHeight: '20px',
				marginTop: '12px',
				marginBottom: '12px',
			},
		},
		'& .highlighted': {
			color: '#1ad904',
			fontSize: '18px',
			fontWeight: 500,
			[theme.breakpoints.down('sm')]: {
				fontSize: 14,
			},
		},
	},
	orderNowBtn: {
		marginTop: 15,
		[theme.breakpoints.down('sm')]: {
			fontSize: 12,
			maxWidth: '110px',
			minWidth: '110px !important',
			lineHeight: '21px',
			borderRadius: 5,
			padding: '8px 12px',
		},
	},
	imgWrap: {
		display: 'flex',
		justifyContent: 'flex-end',

		[theme.breakpoints.down('sm')]: {
			justifyContent: 'flex-start',
			alignItems: 'flex-start',
			marginTop: 10,
		},
		'& > div': {
			[theme.breakpoints.down('sm')]: {
				position: 'unset!important',
			},
		},
		'& img': {
			[theme.breakpoints.down('sm')]: {
				maxWidth: '100%',
				objectFit: 'contain',
				marginTop: 0,
			},
		},
	},
}));

const UploadPrescription = ({ data, isMobile }) => {
	const classes = useStyle();
	const imageSrc = !!data.img ? `${RootImgUrl}${data.img}` : data.imgFull;
	return (
		<Container
			className={`pb-2 pt-5 mb-3 presription-container position-relative ${
				data.cat_type === 'diagnostic' ? 'd-none' : 'd-block d-md-none'
			}`}
		>
			<Row className={classes.root}>
				{/* <When condition={!isMobile}>
					<Image
						src="/assets/images/category-background.webp"
						alt="osudpotro category background image"
						layout="fill"
						objectFit="cover"
						objectPosition="center"
						className="category-bg bg-images"
					/>
				</When> */}
				<Col xs={7} sm={6} className="px-0 pl-sm-auto">
					<h4>{data.title}</h4>
					<p>{data.text}</p>
					<When condition={!!data.offerText}>
						<span className="highlighted"> {data.offerText}</span>
					</When>

					<Blink className={`${classes.orderNowBtn} btn-theme`} to={data.parmalink}>
						{' '}
						{data.btnText}{' '}
					</Blink>
				</Col>
				<Col xs={5} sm={6} className={classes.imgWrap}>
					<Image
						loader={imageLoader}
						src={imageSrc}
						quality={75}
						blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(200, 200))}`}
						placeholder="blur"
						alt={data.btnText}
						width={200}
						height={200}
						lazy="true"
					/>
				</Col>
			</Row>
		</Container>
	);
};

export default UploadPrescription;
