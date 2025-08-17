import { makeStyles } from '@material-ui/core';
import Image from 'next/image';
import Swiper from "react-id-swiper";
import { RootThumbImgUrl } from '../constants/const';
import { imageLoader } from "../helpers/utils";
import Blink from './Blink';

const useStyle = makeStyles(theme => ({
    aBroot:{
        width: 'calc(100% + 10px)',
        padding: 5,
        marginLeft: '-5px'
    },
    altItem: {
        borderRadius: 0,
        width: 250,
        height: 300,
        padding: '10px',
        cursor: 'pointer',
        boxShadow: 'rgb(0 0 0 / 8%) 0px 3px 5px -2px, rgb(0 0 0 / 4%) 0px 3px 6px 0px, rgb(0 0 0 / 7%) 0px 1px 12px 0px',
        backgroundColor: '#fff',
        borderRadius: 8,
        overflow: 'hidden',
        position:'relative',
        '& h6':{
            fontSize: 18,
            lineHeight: '24px',
            fontWeight: 500,
            [theme.breakpoints.down('sm')]: {
                fontSize: '14px !important',
                lineHeight:'16px'
            }
        },
        '& .product-price':{
            fontSize: '16px !important',
            lineHeight:'18px',
            fontWeight: 400,
            [theme.breakpoints.down('sm')]: {
                fontSize: '14px !important',
                lineHeight:'16px'
            },
            '&:first-letter':{
                fontSize: '12px !important',
            }
        },
        '& .img-placeholder':{
            height: 200,
            marginTop: 10,
            [theme.breakpoints.down('md')]: {
                height: '175px !important',
            },
            [theme.breakpoints.down('sm')]: {
                height: '100px !important',
            }
        },
        '& .item-link':{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            '& :hover':{
                color: '#005e6a'
            }
        },
        [theme.breakpoints.down('sm')]: {
            height: '200px !important',
            padding: '10px !important',
            background: '#fff',
            borderRadius: 8,
            border: 0,
            boxShadow: 'rgb(0 0 0 / 5%) 2px 3px 3px -2px, rgb(0 0 0 / 5%) 2px 3px 4px 0px, rgb(0 0 0 / 8%) 2px 1px 8px 0px',
            '& .item-link':{
                fontSize:10,
                textOverflow: 'ellipsis',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                padding: '2px 0'
            },
        }
    },
    cartBtn:{
        fontSize: 12,
        width: '100%',
        justifyContent: 'space-around',
        position: 'absolute',
        bottom: 0,
        left: 0,
        padding: '5px 10px',
        backgroundColor: '#45bdaa',
        color: '#fff',
        '& i':{
            fontSize: 13,
            width:13,
            height:13,
        },
    }
}))


const AltItem = ({item}) => {
    const {item_name,alias,manufacturer_name,manufacturer_alias,images,sell_price} = item
    const classes = useStyle()
    let navigateTo = "/";
    let navigateAs = "/";
    navigateTo += `${alias}`;
    navigateAs += `:alias/`

    return (
        <div className={`${classes.altItem} swiper-slide product-item`}>
            <div className="component-produ-det">
                <Blink to={navigateTo} className="p-0">
                <span className="productTitle" title={`${item_name} ${item.sku_type || ''}`}>
                    {item_name} <span className="sku" title={item.sku_type || ''}>{item.sku_type || ''}</span>
                </span>
                </Blink>
                {manufacturer_name !== '' && 
                    (manufacturer_alias 
                        ? <Blink className="item-link alt-manufacture p-0" title={manufacturer_name} to={`/manufacturer/${manufacturer_alias}`}> {manufacturer_name} </Blink>
                        : <span className="alt-manufacture">{manufacturer_name}</span> )}
                <label className="product-price">
                    <span className='price-label'>Best Price* </span> 
                    <label className='price'>৳{parseFloat(sell_price).toFixed(2)}</label>
                </label>
            </div>
            <Blink className="img-placeholder" to={navigateTo} >
                <Image loader={imageLoader} src={`${RootThumbImgUrl}${images[0].img}`} alt={item_name} width={216} height={216} lazy="true"/>
            </Blink>
            <Blink to={navigateTo} >
                <span className={`${classes.cartBtn} d-flex d-sm-none`}><i className="mat-icon cart_icon"></i> Order Now</span>
            </Blink>
        </div>
    )
}

const AlterSlider = ({alters}) => {
    const classes = useStyle()

    const params = {
        containerClass: `swiper-container ${classes.aBroot}`,
        loop: false,
        slidesPerView: 3,
        spaceBetween: 3,
        rebuildOnUpdate: true,
        runCallbacksOnInit: true,
        slideToClickedSlide: true,
        shouldSwiperUpdate: true,
        activeSlideKey: 0,
        observer: true,
        noSwiping: true,
        autoplay: {
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
            delay: 3500,
        },
        lazy: {
            loadPrevNext: true,
        },
        onInit: (swiper) => {
            this.swiper = swiper
        },
        on: {
            'init':(swiper)=>{
        
            },
        },
        breakpoints: {
            1024: {
                slidesPerView: 5,
                spaceBetween: 10
            },
            768: {
                slidesPerView: 3,
                spaceBetween: 10
            },
            640: {
                slidesPerView: 3,
                spaceBetween: 5
            },
            320: {
                slidesPerView: 3,
                spaceBetween: 5
            }
        },
    }
    if(alters.length>3){
        params['loop'] =  true
    }
    return ( 
        <Swiper  {...params}>
            {alters.map((item, index) => {
                return <AltItem item={item} key={`brbnd_${index}`} />
            })}
        </Swiper>
     );
}
 
export default AlterSlider;