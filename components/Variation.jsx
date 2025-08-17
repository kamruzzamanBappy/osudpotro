import { useEffect, useState } from "react";
import { Col, Row } from "react-bootstrap";

const Variation = ({item, inventory, idx, product, activeIdx, setActiveIdx, handleVariationData}) => {
    const [value,setValue] = useState(idx)
    const [inputVal,setInputVal] = useState(0)
    const itemType = product.item_type

    

    useEffect(()=>{
        setInputVal(item.qty)
    },[item])

    const onRadioChange = (e) => {
        e.persist();
        setValue(parseInt(e.target.value))
        setActiveIdx(value)
    }

    const onInputChange = (e) => {
        if(e.target.value !== '')
            setInputVal(parseInt(e.target.value))
        else
            setInputVal(e.target.value)
    }
    
    const handleOnBlur = (e) => {
        if(e.target.value === '')
            setInputVal(parseInt(inventory[idx].qty))
    }

    const handleOnclick = (idx,id,iod) => {
        setActiveIdx(idx)
        const {capacity,item_variation_option_id,variation_option_id} = inventory[idx]

        let qty = iod === 'p' ? inputVal + 1: inputVal - 1
        qty = qty < 0 ? 0 : qty
        if(inputVal === 0 && qty === 0) return
        setInputVal(qty)
        handleVariationData({capacity,qty,item_variation_option_id,variation_option_id})
    }
    
    return ( 
        <Row className="radio-item_wrap" >
            <Col lg={6} md={6} sm={9} xs={8} className="radio-item_left">
                <label className="cus-radio radio-label-text">
                {item && item.variation_option_name}
                <input
                    type="radio"
                    checked={value === activeIdx}
                    value={value}
                    name="radio"
                    onChange={onRadioChange}
                />
                    <span className="checkmark"></span>
                </label>
            </Col>
            <Col lg={6} md={6} sm={3} xs={4} className="radio-item_right">
                <div className="qty-control-button">
                <span
                    onClick={() => handleOnclick(idx, product._id, "m")}
                    className={`decrement-button fa`}
                >
                    &#xf068;
                </span>
                <input
                    className="qyt-input"
                    type="number"
                    min="0"
                    value={inputVal}
                    maxLength={4}
                    onChange={(e) => onInputChange(e)}
                    onBlur={(e) => handleOnBlur(e)}
                />
                <span
                    onClick={() => handleOnclick(idx, product._id, "p")}
                    className={`decrement-button plus-btn fa`}
                >
                   {`\uf067`}
                </span>
                </div>
            </Col>
        </Row>
     );
}
 
export default Variation;