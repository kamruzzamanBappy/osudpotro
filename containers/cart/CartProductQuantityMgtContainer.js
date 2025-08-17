import { useState, useEffect } from "react";
import NumberFormat from "react-number-format";
import CallForPrice from '../../components/CallForPrice';
import { sumBy } from "lodash";
import CartVariation from "../../components/CartVariation";

const CartProdQuantityMgt = ({ item, setParamsArray }) => {

  const [productDetail, setProductDetail] = useState({ ...item });

  const [inventory, setInventory] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [localInventory, setLocalInventory] = useState({ ...inventory });
  

  useEffect(() => {
    if (productDetail.item_data) {
      setInventory(productDetail.item_data);
      setLocalInventory(productDetail.item_data);
    }
  }, [productDetail]);


  const incrementProduct = (idx, operator = "p", inputQty = false) => {
    setActiveIndex(idx)

    let tempArray = [...localInventory];

    tempArray[idx] = {
      ...localInventory[idx],
      qty: inputQty ? inputQty : (
        operator == "p"
          ? localInventory[idx].qty + 1
          : localInventory[idx].qty - 1 < 0
          ? 0
          : localInventory[idx].qty - 1),
    };
    setLocalInventory(tempArray);
    setParamsArray(tempArray);

    return;
  };

  const getItemPrice = inventory =>{
    return sumBy(inventory, invData => {
      if(invData.qty > 0) return invData.price * invData.qty
      return 0
    })
  }

  return (
    <>
      {productDetail && (
        <div className="product-info-cont-compo cart-modal-body-area pl-2">
          <h3 className="product-info-heading-compo" title={`${productDetail.item_name || ""} ${item.sku_type || ''}`}>
            {productDetail.item_name || ""} <span className="sku" title={item.sku_type || ''}>{productDetail.sku_type || ''}</span>
          </h3>
          {!item.is_showcasing ?
          <p className="product-price-info product-price">
            {localInventory &&
              localInventory[activeIndex] && (
                <NumberFormat
                  value={ getItemPrice(localInventory) }
                  displayType={"text"}
                  thousandSeparator={true}
                  prefix={`৳`}
                  decimalScale={2}
                  fixedDecimalScale={true}
                  type="currency"
                  renderText={(value) => value}
                />
              )}
          </p> : <CallForPrice /> }
          
          <div style={{ marginTop: "30px" }}>
            {inventory !== null &&
              inventory.map((purchaseType, idx) => <CartVariation key={idx} type={purchaseType} inventory={inventory}
                                                                  idx={idx} activeIdx={activeIndex} setActiveIdx={setActiveIndex} 
                                                                  onIncrement={incrementProduct} />)}
          </div>
        </div>
      )}
    </>
  );
};

export default CartProdQuantityMgt;
