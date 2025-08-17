import Image from 'next/image';
import { Col } from 'react-bootstrap';
import styled from "styled-components";
import { RootImgUrl } from '../constants/const';
import { imageLoader, shimmer, toBase64 } from "../helpers/utils";
import Blink from './Blink';

const CatItem = styled.div`
    border-radius:5px;
    box-shadow: rgb(0 0 0 / 8%) 0px 3px 5px -2px, rgb(0 0 0 / 4%) 0px 3px 6px 0px, rgb(0 0 0 / 7%) 0px 1px 12px 0px;
    outline: none;
    cursor: pointer;
    background: #fff;
    a{
        padding: 15px;
        @media (max-width: 576px) {
            padding: 0;
            text-align: -webkit-center;
        }
        .image-wraper{
            padding: 3px;
            background-color: #40ABA4;
            border-radius: 50%;
            width: 50px;
            height: 50px;
            @media (min-width: 576px) {
                padding:0;
                background-color: transparent;
                border-radius: none;
                width: unset;
                height: unset;
            }
        }
    }
    img{
        display:block;
        @media (max-width: 576px) {
            border-radius: 50%;
            // filter: brightness(0) invert(1) !important;
        }
    }
    span{
        color: #010101;
        line-height: 1.4;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        display: block;
        text-transform: capitalize;
        font-weight: 500;
        font-size: 14px;
        @media only screen and (max-width: 575px) {
            white-space: initial;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            line-height: 1.2;
            font-size: 12px;
        }
    }
    @media only screen and (max-width: 575px) {
        padding:0 !important;
        box-shadow: unset;
        background: transparent;
    }
   
`

const DiagnosticCatItem = ({category}) => {
    return ( 
            <Col xs={3} sm={3} md={2} className="col">
                <CatItem className='text-center my-3 p-2'>
                    <Blink  to={`/diagnostic/category/${category.diagnostic_category_alias}`}> 
                        <div className='image-wraper'>
                            <Image loader={imageLoader} src={`${RootImgUrl}${category.diagnostic_category_image}`}
                            blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(64, 64))}`}
                            placeholder="blur"
                            alt='category name' width={64} height={64}/>
                        </div>
                        <span className='mt-3'> {category.diagnostic_category_name} </span>
                    </Blink>
                </CatItem>
           </Col>
     );
}
 
export default DiagnosticCatItem;
