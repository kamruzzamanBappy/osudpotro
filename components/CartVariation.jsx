import { useState,useEffect } from "react";
import { Row, Col } from "react-bootstrap";

const CartVariation = ({type, inventory, idx, activeIdx, setActiveIdx, onIncrement}) => {
    const [value,setValue] = useState(idx)
    const [inputVal,setInputVal] = useState(0)
    const [indexQty,setIndexQty] = useState(inventory[idx].qty)

    const onInputChange = (e,idx, iod) => {
        if(e.target.value !== ''){
            onIncrement(idx, iod,parseInt(e.target.value))
            setInputVal(parseInt(e.target.value))
            setIndexQty(parseInt(e.target.value))
        }
        else
            setInputVal(e.target.value)
    }

    const onRadioChange = (e) => {
        e.persist();
        setValue(parseInt(e.target.value))
        setActiveIdx(value)
    }

    const handleOnClick = (idx, iod) => {
        onIncrement(idx, iod)
        
        if(iod === 'p')
            setInputVal(currInputVal => currInputVal+ 1 )
        else
            setInputVal(currInputVal => currInputVal - 1 )

    }

    const handleOnBlur = (e) => {
      if(e.target.value === '')
          setInputVal(parseInt(indexQty))
    }

    useEffect(()=>{
        if(inputVal < 0) setInputVal(0)
    },[inputVal])


    useEffect(()=>{
        if(inventory && inventory[idx].qty){
            setInputVal(indexQty)
        }
    },[inventory])

    return ( 
        <Row style={{ marginTop: "10px" }} key={idx}>
                  <Col lg={6} md={6} xs={9}>
                    <div>
                      <label className="cus-radio radio-label-text">
                        {type && type.capacity}
                        <input
                          type="radio"
                          checked={
                            idx === activeIdx
                          }
                          value={idx}
                          name="radio"
                          onChange={onRadioChange}
                          
                        />
                        <span className="checkmark"></span>
                      </label>
                    </div>
                  </Col>
                  <Col
                    lg={6}
                    md={6}
                    xs={3}
                    style={{ display: "flex", justifyContent: "flex-end" }}
                  >
                    <div className="qty-control-button">
                      <span
                        onClick={() => handleOnClick(idx, "m")}
                        className="decrement-button fa"
                      >
                        &#xf068;
                      </span>
                      <input
                        type="number"
                        min="0"
                        className="qyt-input"
                        value={inputVal}
                        maxLength={4}
                        onChange={(e) => onInputChange(e,idx, "p")}
                        onBlur={(e) => handleOnBlur(e)}
                      />
                      <span
                        onClick={() => handleOnClick(idx, "p")}
                        className="decrement-button plus-btn fa"
                      >
                        &#xf067;
                      </span>
                    </div>
                  </Col>
                </Row>
     );
}
 
export default CartVariation;