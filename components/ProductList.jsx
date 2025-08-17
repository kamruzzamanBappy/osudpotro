import { useEffect, useState } from "react";
import NumberFormat from "react-number-format";
import Blink from "./Blink";
import CallForPrice from "./CallForPrice";
import CustomImage from "./CustomImage";
import When from "./When";

const ProductList = ({
  item,
  itemId,
  imageToShow,
  name,
  price,
  regular_price,
  discount,
  manufacturer = "",
  generics = "",
  generic_alias = "",
  manufacturer_alias = "",
  diseasItem = false,
}) => {
  const [navigateas, setNavigateAs] = useState("/");
  const [navigateto, setNavigateTo] = useState("/");

  useEffect(() => {
    RedirectToDetailPage();
  }, []);

  const RedirectToDetailPage = () => {
    let navigateTo = "/";
    let navigateAs = "/";
    if (item.cat_type !== undefined) {
      if (item && item.cat_type !== "doctors") {
        if (
          item &&
          item.cat_type &&
          item.cat_type !== "" &&
          item.cat_type !== "disease"
        ) {
          navigateTo += item.alias;
          navigateAs += `:product/`;
        } else {
          navigateTo = `/disease/${item.alias}`;
          navigateAs += `disease/:alias/`;
        }
      } else {
        navigateTo = `doctor/${itemId}`;
      } //prescribed
    } else {
      navigateTo += item.alias;
      navigateAs += `:product/`;
    }

    setNavigateAs(navigateTo);
    setNavigateTo(navigateAs);
  };
  // <When condition={discount > 0 && !item.is_showcasing}>
  //       <></>
  //       {/* <div className="discount-percent">{String(discount).substr(0, 4)}%</div> */}
  //     </When>
  return (
    <div className={`component-produ-cont ${item.cat_type}`}>
      <When condition={discount > 0 && !item.is_showcasing}>
        <div className="discount-percent">{String(discount).substr(0, 4)}%</div>
      </When>
      <div className="product-info-wrap">
        <Blink className="img-placeholder" to={navigateas}>
          {/* <h2>okay</h2> */}
          <CustomImage Src={imageToShow} alt={name} width={220} height={300} />
        </Blink>
        <div className="component-produ-det">
          <When condition={!diseasItem}>
            <Blink to={navigateas} className="p-0">
              <span
                className={`productTitle `}
                title={`${name} ${item.sku_type || ""}`}
              >
                {name}
              </span>
            </Blink>
          </When>
          <span className="sku" title={item.sku_type || ""}>
            {item.sku_type || ""}
          </span>
          {generics !== "" &&
          generic_alias !== "" &&
          item.item_type_id !== 2 ? (
            <Blink
              className="item-link pb-1 gener"
              to={`/generics/${generic_alias}`}
            >
              {" "}
              {generics}{" "}
            </Blink>
          ) : (
            <span className={generics !== "" ? "gen-title" : ""}>
              {generics}
            </span>
          )}
          {manufacturer !== "" && manufacturer_alias !== "" ? (
            <Blink
              className="item-link pt-0"
              to={`/manufacturer/${manufacturer_alias}`}
            >
              {manufacturer}{" "}
            </Blink>
          ) : (
            <span className={manufacturer !== "" ? "item-link" : ""}>
              {manufacturer}
            </span>
          )}
        </div>
      </div>
      <When condition={diseasItem}>
        <label
          className="productTitle"
          title={`${name} ${item.sku_type || ""}`}
        >
          {name}
        </label>
      </When>
      <When condition={price && !item.is_showcasing}>
        <label className="product-price">
          <span className="price-label">Best Price: </span>
          <span className="price-wrapper">
            <label className="price">
              <NumberFormat
                value={Math.abs(price)}
                displayType={"text"}
                thousandSeparator={true}
                prefix={`৳`}
                decimalScale={1}
                fixedDecimalScale={true}
                type="currency"
                renderText={(value) => value}
              />
            </label>
            <When condition={discount > 0}>
              <label className="regular-price">
                <NumberFormat
                  value={regular_price}
                  displayType={"text"}
                  thousandSeparator={true}
                  prefix={`৳`}
                  decimalScale={1}
                  fixedDecimalScale={true}
                  type="currency"
                  renderText={(value) => value}
                />
              </label>
            </When>
          </span>
        </label>
      </When>

      <When condition={price && item.is_showcasing}>
        <CallForPrice />
      </When>
    </div>
  );
};

export default ProductList;
