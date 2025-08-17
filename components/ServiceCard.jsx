/* eslint-disable prettier/prettier */
import { makeStyles } from '@material-ui/core';
import Blink from './Blink';

const ServiceCard = ({ url, urlAs, img, imgRes, cls, title, buttonTxt, discountTxt, buttonClass }) => {
	const useStyle = makeStyles((theme) => ({
		link: {
			padding: 'unset',
			display: 'flex',
			justifyContent: 'center',
			'& .service-batch': {
				width: '100%',
				height: '100%',
				maxWidth: 151,
				maxHeight: 40,
				backgroundSize: 'cover',
				position: 'absolute',
				zIndex: 10,
				left: 15,
				[theme.breakpoints.down('md')]: {
					backgroundSize: '135px 32px',
					backgroundRepeat: 'no-repeat !important',
				},
				[theme.breakpoints.down('sm')]: {
					display: 'none',
				},

				'& span': {
					color: '#fff',
					fontSize: 16,
					padding: '11px 0px 0px 10px',
					display: 'block',
					[theme.breakpoints.down('md')]: {
						padding: '8px 0 0 8px',
						fontSize: 14,
					},
					[theme.breakpoints.down('sm')]: {},
				},
			},
			[theme.breakpoints.down('sm')]: {
				padding: 0,
			},
		},
		title: {
			color: '#333',
			position: 'absolute',
			fontSize: 16,
			lineHeight: '21px',
			fontWeight: 500,
			bottom: 65,
			display: 'block',
			textAlign: 'center',
			zIndex: 2,
			left: 30,
			//   [theme.breakpoints.down("md")]: {
			//     fontSize: "13px!important",
			//     bottom: "55px!important",
			//     textAlign: "center!important",
			//     left: "0",
			//     right: "0",
			//     margin: "auto",
			//     whiteSpace: "nowrap",
			//   },
			//   [theme.breakpoints.down("md")]: {
			//     fontSize: 18,
			//     bottom: 65,
			//   },
			[theme.breakpoints.down('sm')]: {
				bottom: '-7px',
				fontSize: '10px!important',
				lineHeight: 1.1,
				left: '0',
				fontWeight: 700,
				width: '100%',
				textAlign: 'center',
			},
			[theme.breakpoints.down('xs')]: {
				bottom: '-7px',
				fontSize: '9px!important',
				lineHeight: 1.1,
				left: '0',
				fontWeight: 700,
				width: '100%',
				textAlign: 'center',
			},
		},
		btn: {
			position: 'absolute',
			bottom: 25,
			border: 0,
			borderRadius: '4px',
			left: 30,
			padding: '15px 25px',
			color: '#fff',
			transition: '.2s all ease-in',
			fontSize: 11,
			lineHeight: 1.2,
			'&.helpline-btn': {
				backgroundColor: '#FF6191',
			},
			'&.products-btn': {
				backgroundColor: '#FFC547',
			},
			'&.upload-btn': {
				backgroundColor: '#E951B5',
			},
			'&:hover': {
				backgroundColor: '#d5101a',
			},
			[theme.breakpoints.down('sm')]: {
				fontSize: '13px!important',
				bottom: '20px!important',
				margin: 'auto',
				left: '0',
				right: '0',
				width: '140px!important',
				padding: '8px 26px!important',
			},
			//   [theme.breakpoints.down("md")]: {
			//     padding: "12px 30px",
			//   },
			[theme.breakpoints.down('sm')]: {
				display: 'none',
			},
		},

		card: {
			position: 'relative',
			borderRadius: 6,
			backgroundImage: `url(${img})`,
			backgroundRepeat: 'no-repeat',
			backgroundColor: '#fff',
			backgroundPosition: '95% 55%',
			backgroundSize: '180px',
			minHeight: '200px',
			width: '100%',
			boxShadow: '0 0 15px 0px rgb(0 0 0 / 8%)',
			[theme.breakpoints.down('lg')]: {
				// backgroundPosition: '100% 10px!important',
				// backgroundSize: "",
			},
			[theme.breakpoints.down('md')]: {
				// border: "1px solid",
				// backgroundPosition: "100% 10px!important",
				// backgroundSize: "105px 85px!important",
			},
			[theme.breakpoints.down('sm')]: {
				minHeight: '115px',
				width: '110px',
				borderRadius: 5,
				backgroundImage: `url(${imgRes})`,
				boxShadow: '0px 0px 4px 1px rgb(0 0 0 / 10%)',
				backgroundSize: '95px 70px',
				'&.delivery': {
					backgroundPosition: 'center center',
				},
				'&.doctor': {
					backgroundPosition: 'center center',
				},
				'&.call-center': {
					backgroundPosition: 'center center',
				},
			},
		},
	}));

	const classes = useStyle();

	return (
		<Blink to={urlAs} className={classes.link}>
			<p className={classes.title}>{title}</p>
			<div className={`${classes.card} ${cls}`}></div>
			<button className={`${classes.btn} ${buttonClass} `}>{buttonTxt}</button>
			{/* <When condition={!!discountTxt}>
                <div className="service-batch"  style={{backgroundImage: "url(assets/images/service-offer-batch.png)"}}>
                    <span >{discountTxt}</span>
                </div>
            </When> */}
		</Blink>
	);
};

export default ServiceCard;
