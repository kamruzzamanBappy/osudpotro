import Image from "next/image";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Swiper from "react-id-swiper";
import SwiperCore, {
  A11y,
  Autoplay,
  Navigation,
  Pagination,
  Scrollbar,
} from "swiper";
import { RootImgUrl } from "../constants/const";
import Blink from "./Blink";
import When from "./When";

SwiperCore.use([Navigation, Pagination, Scrollbar, A11y]);
SwiperCore.use([Autoplay]);

const Slider = ({ homeSliders, homeMobileSliders, isMobile }) => {
  const router = useRouter();
  const [serviceAs, setServiceAs] = useState("/my-prescription");
  const [serviceTo, setServiceTo] = useState("/my-prescription");

  useEffect(() => {
    const sliderElem = document.querySelector(".swiper-container");
    if (window.innerWidth < 768) {
      setServiceAs("/category/buy-over-the-counter-medicine-online-in-dhaka");
      setServiceTo("/category/:slug");
    }
    window.addEventListener("resize", () => {
      if (window.innerWidth < 768) {
        setServiceAs("/category/buy-over-the-counter-medicine-online-in-dhaka");
        setServiceTo("/category/:slug");
      } else {
        setServiceAs("/my-prescription");
        setServiceTo("/my-prescription");
      }
    });
  }, []);

  const addSwiperParams = {
    slidesPerView: 1,
    rebuildOnUpdate: true,
    runCallbacksOnInit: true,
    slideToClickedSlide: true,
    shouldSwiperUpdate: true,
    activeSlideKey: 0,
    loop: true,
    autoplay: true,
    observer: true,
    lazy: true,
    spaceBetween: 0,
    pagination: {
      el: ".swiper-pagination",
      clickable: true,
    },
  };
  const getOfferSliderClass = ({ redirect_link }) => {
    if (
      redirect_link !== "" &&
      redirect_link !== undefined &&
      redirect_link !== null
    ) {
      return "has-offer";
    }
    return "";
  };

  const imageSlider = (sliders, size) => {
    return sliders && sliders.length ? (
      sliders.map((sliderImage, index) => {
        const hasLink =
          sliderImage.redirect_link !== undefined &&
          sliderImage.redirect_link !== "" &&
          sliderImage.redirect_link !== null;
        const redirectUrl = sliderImage.redirect_link;
        if (
          hasLink &&
          sliderImage.redirect_link ===
            "category/consult-doctor-online-get-expert-doctors-helpconsult-doctor-online-get-expert-doctors-help"
        ) {
          redirectUrl = "/contact";
        }
        let imageDom = (
          <Image
            src={`${RootImgUrl}${sliderImage.image}`}
            className={`img-fluid slider-img`}
            placeholder={() => <div style={{ backgroundColor: "#f00" }} />}
            alt={sliderImage.img_alt_text}
            layout="responsive"
            width={size.w}
            height={size.h}
          />
        );
        if (hasLink) {
          imageDom = (
            <Blink to={redirectUrl} className="p-0" target="_blank">
              {imageDom}
            </Blink>
          );
        }
        return (
          <div
            className={`slider-item ${hasLink ? "has-link" : ""}`}
            key={`sldr-${index}`}
          >
            {imageDom}
          </div>
        );
      })
    ) : (
      <></>
    );
  };

  return (
    <div
      className={`advertisement-panel-cont ${isMobile ? "mobile" : "desktop"}`}
    >
      <When condition={isMobile}>
        <Swiper {...addSwiperParams}>
          {imageSlider(homeMobileSliders, { w: 386, h: 151 })}
        </Swiper>
      </When>
      <When condition={!isMobile}>
        <Swiper {...addSwiperParams}>
          {imageSlider(homeSliders, { w: 1913, h: 403 })}
        </Swiper>
      </When>
    </div>
  );
};

export default Slider;
