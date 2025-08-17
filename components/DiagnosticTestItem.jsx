import { useState } from "react";
import { Col } from 'react-bootstrap';
import styled from "styled-components";

const TestItem = styled.div`
    
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #d5d3d3;
    border-radius: 0;
    cursor:pointer;
    @media (min-width: 576px) {
        span{ font-size: 12px; }
        box-shadow: rgb(0 0 0 / 8%) 0px 3px 5px -2px, rgb(0 0 0 / 4%) 0px 3px 6px 0px, rgb(0 0 0 / 7%) 0px 1px 12px 0px;
        border-bottom: 0;
        border-radius: 5px;
    }
    .D-test-item-text{
        color: #010101;
        line-height: 1.4;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        display: block;
        text-transform: capitalize;
        font-weight: 500;
        font-size: 14px;
        
    }
    .D-test-action-btn {
        border-left: 1px solid #d5d3d3;
        padding-left: 30px;
        margin-left: 10px;
        i{
            color: #777777;
            width: 30px;
            height: 30px;
            border: 1px solid #d5d3d3;
            font-size: 22px;
            display: grid;
            place-content: center;
            border-radius: 100%;
            @media (min-width: 576px) {
                width: 32px;
                height: 32px;
            }
            &.activeIcon{
                background: #2f9b93;
                color: #fff;
                border: 1px solid #2f9b93;
                font-size:14px
            }
        }
        a { padding:0;}
    }
    @media only screen and (max-width: 575px) {
        span{ font-size: 12px; }
    }
`

const DiagnosticTestItem = ({test, setShowModal, setItem, addedTocart = false}) => {
    const [over,setOver] = useState(false);

    const handleTestItemClick = () => {
        setShowModal(true)
        setItem(test)
    }

    return ( 
        <Col xs={12} sm={6} md={4}>
                <TestItem className='px-0 px-sm-4 py-3 py-sm-4 my-0 my-sm-3' 
                    onClick = {handleTestItemClick}
                    onMouseOver={() => setOver(true)} 
                    onMouseLeave={() => setOver(false)} >
                    <div className='D-test-item-text'>{test.diagnostic_item_name}</div>
                    <div className='D-test-action-btn text-right'>
                        <i className={`fa ${ (over || addedTocart) && 'activeIcon' || ''}`} dangerouslySetInnerHTML={{ __html: `${(over || addedTocart) ? '&#xf00c;' : '&plus;' }`}}></i>
                    </div>
                </TestItem>
        </Col>
     );
}
 
export default DiagnosticTestItem;
