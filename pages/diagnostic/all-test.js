import dynamic from 'next/dynamic';
import { useEffect, useState } from "react";
import { Col, Container, Row } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import styled from 'styled-components';
import Cookies from 'universal-cookie';
import allActions from "../../actions";
import DiagnosticTestItem from '../../components/DiagnosticTestItem';
import MetaDecorator from '../../components/MetaDecorator';
import { RootImgUrl } from "../../constants/const";
import { LayoutProvider } from "../../context/layoutContext";
import handleDiagnostic from "../../logicals/handleDiagnostics";
const cookies = new Cookies();

const LabModal = dynamic(() => import('../../components/modals/LabModal'));

const isItMobile = agent => agent.indexOf('Mobile') !== -1

const { diagnosticActions } = allActions

const AllTestPage  = styled.div`
    @media (max-width: 768px) {
        margin-top:-20px;
        .slider-container{
            padding-top:20px;
        }
    }
    .section-title{
        line-height: 1;
        margin-bottom:0;
    }
    .cat-header{
        display:flex;
        margin-bottom:15px;
        @media (max-width: 576px) {
            justify-content: space-between;
        }
    }
    .view-more{
        padding-left: 30px;
        margin-left: 30px;
        border-left: 2px solid #005e6a;
        @media (max-width: 576px) {
            border-left: none;
        }
        a {
            color: #FFF;
            border-radius: 20px;
            font-weight: 400;
            font-size: 12px;
            padding: 5px 15px;
            background: linear-gradient(#45bdaa, transparent);
            background-color: #005e6a;
            @media (max-width: 576px) {
                padding:unset;
                background: unset;
                background-color: unset;
                color:#777777
            }

        }
    }
    h3{
        &.section-title{
            font-size: 21px;
            @media (max-width: 576px) {
                font-size: 18px;
            }
        }
    }

`

const AllTest = ({testItems}) => {
    const dispatch = useDispatch()

    const [isMobile,setIsMobile] = useState(false)
    const [showModal, setShowModal] = useState(false)
    const [item,setItem] = useState(null)

    const cartItems = useSelector(state => state.diagnostic.cart)
    

    const seoData = {
        title: "Online Pharmacy | Buy Medicine Online In Bangladeshs | osudpotro",
        description: "Online Medicine orders: You can order medicines online with osudpotro and they will be delivered to you within 2-5 hours in Dhaka Cities",
        keywords: "pharmacy, online pharmacy, ordering medicines online",
        og_url: "/",
        og_imageUrl: `${RootImgUrl}carousal/online-pharmacy-dhaka-bangladesh-1617686212391.webp`
    }
    
    useEffect(() =>{
        setIsMobile(window.matchMedia("(any-pointer:coarse)").matches)
        handleDiagnostic.getDiagnosticCart({diagnosticActions,dispatch,cookies})
    },[])
    

    return (
        <>
            <MetaDecorator seo = {seoData} /> 
            <LayoutProvider layout="Main" orderFromPhone="false" >
                <AllTestPage>
                    <div className="test-section bg-white py-4">
                        <Container>
                            <Row>
                                <Col className='py-3'>
                                    <div className="cat-header">
                                        <h3 className='section-title'>All Diagnostics Tests</h3>
                                    </div>
                                    <div className="test-items row">
                                        {!!testItems && testItems.map( test => {
                                            const addedTocart = !!cartItems.find( item => item.diagnostic_item_id === test.diagnostic_item_id)
                                            return <DiagnosticTestItem test={test} key={test.diagnostic_item_id} 
                                                                       setShowModal={setShowModal} 
                                                                       setItem={setItem}
                                                                       addedTocart={addedTocart}
                                                                       />
                                        })}
                                    </div>
                                </Col>
                            </Row>
                        </Container>
                    </div>
                </AllTestPage>

                <LabModal showModal={showModal} setShowModal={setShowModal} testItem={item}/>
                
            </LayoutProvider>
        </>
    )
}
    

AllTest.getInitialProps = async ({ store }) => {
    const testItems = await handleDiagnostic.fetchTestItems({diagnosticActions})
    
    return {
        testItems
    }
};

export default AllTest;