import styled from "styled-components";

const PlaceHolderWrapper = styled.div`
  .ph-bg {
    background-color: #ffffff !important;
    border: 1px solid #efefef;
    border-radius: 3px;
  }
  .swiper-slide {
    max-width: 110px;
    height: 110px;
  }
  .product-info-heading-compo {
    height: 50px;
  }
  .menufacturer {
    height: 26px;
    width: 50%;
  }
  .product-price {
    height: 36px;
  }
  .details-link,
  .prescription-tag {
    height: 26px;
  }
  .radio-item_wrap {
    height: 30px;
    margin-left: 0;
    margin-right: 0;
  }
  .text {
    height: 25px;
    margin-bottom: 10px;
  }
`;

const ProductPlaceholder = () => {
  return (
    <PlaceHolderWrapper>
      <div className="row">
        <div className="product-image-details-inner-page col-lg-4 ">
          <div className="product-image-cont-compo ph-bg"></div>
          <div className="image-swipper-cont">
            <div className="swiper-container">
              <div className="swiper-wrapper">
                <div className="swiper-slide image-swipper swiper-slide-active ph-bg"></div>
              </div>
            </div>
          </div>
        </div>
        <div className="product-info-cont-compo product-details-details-inner-page col-lg-8">
          <div className="row">
            <div className="col-lg-9">
              <h1 className="product-info-heading-compo ph-bg">
                <span className="sku"></span>
              </h1>
              <p className="menufacturer ph-bg"></p>
              <p className="product-price-info product-price ph-bg"></p>
            </div>
            <div className="position-static col-lg-3">
              <a href="#" className="details-link ml-auto ph-bg"></a>
              <label className="prescription-tag ml-0 ml-md-auto mr-auto mr-md-0 ph-bg"></label>
            </div>
          </div>
          <div style={{ marginTop: `30px` }}>
            <div className="radio-item_wrap row ph-bg">
              <div className="radio-item_left col-lg-6 col-md-6 col-sm-9 col-8"></div>
              <div className="radio-item_right col-lg-6 col-md-6 col-sm-3 col-4"></div>
            </div>
            <div className="mt-3 row">
              <div className="col-md-8 col-12">
                <div className="prod-control-buttons d-flex justify-content-between">
                  <button
                    className="btn buy-more-button ml-3 mr-2 ph-bg"
                    disabled
                  ></button>
                  <button
                    className="btn btn-secondary details-checkout-btn ml-2 ph-bg"
                    disabled
                  ></button>
                </div>
              </div>
              <div className="col-md-4 col-12"></div>
            </div>
          </div>
        </div>
      </div>
      <div className="d-none d-sm-block row">
        <div className="col-lg-12">
          <div className="product-description">
            <div className="description-text">
              <div className="text ph-bg"></div>
              <div className="text ph-bg"></div>
              <div className="text ph-bg"></div>
              <div className="text ph-bg"></div>
            </div>
          </div>
        </div>
      </div>
    </PlaceHolderWrapper>
  );
};

export default ProductPlaceholder;
