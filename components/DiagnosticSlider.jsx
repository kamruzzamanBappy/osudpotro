import Image from 'next/image';
import { useRouter } from 'next/router';
import { useEffect, useState } from "react";
import Swiper from "react-id-swiper";
import SwiperCore, { A11y, Autoplay, Navigation, Pagination, Scrollbar } from "swiper";
import { RootImgUrl } from '../constants/const';

SwiperCore.use([Navigation, Pagination, Scrollbar, A11y]);
SwiperCore.use([Autoplay]);

const DiagnosticSlider = ({ homeSliders, homeMobileSliders,isMobile }) => {
  const router = useRouter()
  const [serviceAs,setServiceAs] = useState('/my-prescription')
  const [serviceTo,setServiceTo] = useState('/my-prescription')

  useEffect(()=>{
    const sliderElem = document.querySelector('.swiper-container')
    if(window.innerWidth<768){
      setServiceAs('/category/buy-over-the-counter-medicine-online-in-dhaka')
      setServiceTo('/category/:slug')
    }
    window.addEventListener('resize', ()=>{
      if(window.innerWidth<768){
        setServiceAs('/category/buy-over-the-counter-medicine-online-in-dhaka')
        setServiceTo('/category/:slug')
      }else{
        setServiceAs('/my-prescription')
        setServiceTo('/my-prescription')
      }
    });
  },[])

  const addSwiperParams = {
    slidesPerView: 1,
    rebuildOnUpdate: true,
    runCallbacksOnInit: true,
    slideToClickedSlide: true,
    shouldSwiperUpdate: true,
    activeSlideKey: 0,
    loop: true,
    autoplay: false,
    observer: true,
    lazy: true,
    spaceBetween: 0,
    pagination: {
      el: ".swiper-pagination",
      clickable: true,
    },
  };
  const onHistoryClick = (sliderImage) => {
    const {redirect_link} = sliderImage
    
    if (redirect_link !== undefined && redirect_link !== '' && redirect_link !== null) {
      if(redirect_link === 'category/consult-doctor-online-get-expert-doctors-helpconsult-doctor-online-get-expert-doctors-help'){
        router.push('/contact',`/${redirect_link}`)
      }else
      router.push(redirect_link,redirect_link)
    } 
  }
  const getOfferSliderClass = ({ redirect_link}) => {
    if(redirect_link !== '' && redirect_link !== undefined && redirect_link !== null){
      return 'has-offer'
    }
    return ''
    
  }

  const imageSlider = (sliders,size) => {
    return sliders && sliders.length ? sliders.map((sliderImage, index) => (
      <div className="slider-item " key={`sldr-${index}`}>
        <Image src={`${RootImgUrl}${sliderImage.image}`} 
            className="img-fluid slider-img"
            onClick={() => onHistoryClick(sliderImage)}
            placeholder={() => <div style={{backgroundColor: '#f00'}} />}
            alt={sliderImage.img_alt_text}
            layout="responsive"
            width={size.w}
            height={size.h}
            />
      </div>
    )) : <></>
  }

  return (
    <div className={`advertisement-panel-cont ${isMobile?'mobile':'desktop'}`}>
      { isMobile &&
        <Swiper {...addSwiperParams}>
          {imageSlider(homeMobileSliders,{w:767,h:300})}
        </Swiper>
      }
      
      {
        !isMobile &&
        <Swiper {...addSwiperParams}>
          {imageSlider(homeSliders,{w:1900,h:400})}
        </Swiper>
      }
    </div>
  );
};

export default DiagnosticSlider;
