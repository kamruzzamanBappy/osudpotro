import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Col, Container, Row } from "react-bootstrap";
import Swiper from "react-id-swiper";
import { useSelector } from "react-redux";
import { RootThumbImgUrl } from "../constants/const";
import { imageLoader } from "../helpers/utils";
import Blink from "./Blink";
const ShowMoreComponent = dynamic(() => import("../components/ShowMorePanel"));

const AllMedicinesFromPhone = () => {
  const params = {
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
    onInit: (swiper) => {
      this.swiper = swiper;
    },
    on: {
      init: (swiper) => {},
    },
    breakpoints: {
      992: {
        slidesPerView: 5,
        spaceBetween: 20,
      },
      768: {
        slidesPerView: 3,
        spaceBetween: 20,
      },
    },
    lazy: {
      loadOnTransitionStart: false,
      loadPrevNextAmount: 1,
      loadPrevNext: true,
    },
  };

  const bottomSlider = useSelector((state) => state.home.bottomSlider);
  const [bottomSliderList, setBottomSliderList] = useState([]);

  const singleData = {
    cat_alias: "prescription-medicines",
    path: "category/buy-prescribe-medicine-online-in-dhaka",
    cat_desc:
      "Medicine is the field of health and healing. It aims to promote and maintain health and well-being",
    cat_name: "All Medicine",
    query_type: "prescription_medicines",
  };

  useEffect(() => {
    if (bottomSlider && bottomSlider.length > 0) {
      setBottomSliderList(bottomSlider);
    }
  }, [bottomSlider]);

  const onClickFeturedItem = (item) => {
    let navigateTo = "/";
    let navigateAs = "/";
    navigateTo += `${item.alias}`;
    navigateAs += `:alias/`;
    return { navigateAs, navigateTo };
  };

  const mobileBottomSliderItem = (item, index) => {
    const slider_data = onClickFeturedItem(item);
    return (
      <div key={index} className="home-single-prod-cont product-item">
        <Blink className="component-produ-cont" to={slider_data.navigateTo}>
          <div className="img-placeholder">
            <Image
              loader={imageLoader}
              src={`${RootThumbImgUrl}${item.images[0].img}`}
              alt={item.item_name}
              width={195}
              height={195}
            />
          </div>
          <div className="component-produ-det">
            <span
              className="productTitle"
              title={`${item.item_name} ${item.sku_type || ""}`}
            >
              {item.item_name}{" "}
              <span className="sku" title={item.sku_type || ""}>
                {item.sku_type || ""}
              </span>
            </span>
            <label className="product-price">
              <span className="price-label">Best Price* </span>
              <label className="price">৳{item.sell_price}</label>
            </label>
          </div>
        </Blink>
      </div>
    );
  };
  return (
    <Container>
      {!!bottomSliderList && bottomSliderList.length > 0 && (
        <>
          <Row className="allmedTitile see-all-container">
            <Col xl={12} md={12} xs={6}>
              <p className="category-title">All Medicine</p>
            </Col>
            <Col
              xl={6}
              lg={6}
              md={6}
              xs={6}
              className="text-right d-block d-md-none"
            >
              <Blink to={`/${singleData.path}`}>View all</Blink>
            </Col>
          </Row>
          <Row className="allmedSlider">
            <Col
              xl={12}
              lg={12}
              md={12}
              className="product-slider all-medicine-swiper-container"
            >
              <div className="home-product-list-cont flex-dir-row">
                <Swiper {...params}>
                  {bottomSliderList.map((item, index) =>
                    mobileBottomSliderItem(item, index)
                  )}
                </Swiper>
              </div>
            </Col>
            <Col md={12} className={`category-details`}>
              <ShowMoreComponent item={singleData} indx={12} />
            </Col>
          </Row>
        </>
      )}
    </Container>
  );
};

export default AllMedicinesFromPhone;
