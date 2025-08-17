import { useState,useRef } from 'react'
import { Tooltip, Overlay   } from "react-bootstrap";


const BTooltip = ({txt,placement}) => {
    const [show, setShow] = useState(false);
    const target = useRef(null);

    return ( 
        <>
            <i className="fa fa-info-circle delfee-icon" ref={target} onClick={() => setShow(!show)}/> 
            <Overlay target={target.current} show={show} placement={placement}>
                {(props) => (
                <Tooltip  {...props}>
                    {txt}
                </Tooltip>
                )}
            </Overlay>
        </>
     );
}
 
export default BTooltip;