import dynamic from 'next/dynamic';
import { useEffect, useState } from "react";
import { Col, Container, Row } from 'react-bootstrap';
import Swiper from "react-id-swiper";
import { useSelector } from 'react-redux';
import styled from 'styled-components';
import SwiperCore, { A11y, Autoplay, Navigation, Scrollbar } from "swiper";
import allActions from "../../actions";
import Blink from '../../components/Blink';
import DiagnosticCatItem from '../../components/DiagnosticCatItem';
import DiagnosticTestItem from '../../components/DiagnosticTestItem';
import MetaDecorator from '../../components/MetaDecorator';
import SliderPlaceHolder from "../../components/SliderPlaceHolder";
import { RootImgUrl } from "../../constants/const";
import { LayoutProvider } from "../../context/layoutContext";
import handleDiagnostic from "../../logicals/handleDiagnostics";
import handleHomeData from '../../logicals/handleHomeData';

const LabModal = dynamic(() => import('../../components/modals/LabModal'));
const Slider = dynamic(() => import('../../components/DiagnosticSlider'),{ loading: () => <SliderPlaceHolder />, ssr: false });

const isItMobile = agent => agent.indexOf('Mobile') !== -1


const { diagnosticActions, homeActions } = allActions
const DiagnosticPage  = styled.div`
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
    .advertisement-panel-cont{
        @media (max-width: 575px) {
            margin: 0 !important;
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
    h2{
        &.section-title{
            font-size: 24px;
            @media (max-width: 576px) {
                font-size: 18px;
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
    .testimonial{
        box-shadow: rgb(0 0 0 / 8%) 0px 3px 5px -2px, rgb(0 0 0 / 4%) 0px 3px 6px 0px, rgb(0 0 0 / 7%) 0px 1px 12px 0px;
        border-bottom: 0;
        border-radius: 5px;
        height: 170px;
       
        display: grid;
        align-items: center;
        blockquote{
            margin: 12px 0 1rem;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            display: block;
            white-space: initial;
            display: -webkit-box;
            -webkit-line-clamp: 4;
            -webkit-box-orient: vertical;
            line-height: 1.3;
            color: #010101;
            font-weight: 300;
            font-size: 14px;
        }
        .user-testimonials {
            width: 84%;
            margin: 0px auto;
            text-align: center;
            overflow: hidden;
        }
        .user-testimonials::before {
            content: '\f10d';
            position: absolute;
            top: 2px;
            left: 4px;
            font-family: 'FontAwesome';
            color: #e98912;
        }
        .user-testimonials::after {
            content: '\f10e';
            position: absolute;
            top: unset;
            right: 14px;
            font-family: 'FontAwesome';
            bottom: -2px;
            color: #e98912;
        }
        .client-name {
            text-align: center;
            font-weight: 400;
            font-size: 15px;
            color: #e98912;
            text-transform: capitalize;
        }
    }

`
const CatWrapper = styled.div`
    
`

SwiperCore.use([Navigation, Scrollbar, A11y]);
SwiperCore.use([Autoplay]);

const productsSwiperParams = {
    slidesPerView: 2,
    spaceBetween: 5,
    noSwiping: false,
    rebuildOnUpdate: true,
    runCallbacksOnInit: true,
    slideToClickedSlide: true,
    shouldSwiperUpdate: true,
    activeSlideKey: 0,
    loop: false,
    autoplay: false,
    observer: true,
    lazy: {
      loadPrevNext: true,
    },
    runCallbacksOnInit: true,
    onInit: (swiper) => {
        this.swiper = swiper
    },
    on: {
      'init':(swiper)=>{
  
      },
    },
    breakpoints: {
        992: {
              slidesPerView: 3,
              spaceBetween: 10,
          },
         768: {
              slidesPerView: 2,
              spaceBetween: 0,
          },
          320: {
            width: 320,
            slidesPerView: 1,
            spaceBetween: 10
          },
    },


}

const TestimonialSlider = (testimonials) => {
    return testimonials.map( (testimonial,index)=> {
        return <div className='testimonial my-0 my-sm-3' key={testimonial.testimonial_id}>
            <div className='user-testimonials position-relative'>
              <blockquote>{testimonial.testimonial}</blockquote> 
            </div>
            <p className='client-name'>
                {testimonial.user_name}
            </p>
        </div>
    })
}

const Diagnostic = ({diagnosticData, sliders, mobileSliders}) => {

    const [isMobile,setIsMobile] = useState(false)
    const [showModal, setShowModal] = useState(false)
    const [item,setItem] = useState(null)

    const [categories,setCategories] = useState([])
    const [tests,setTests] = useState([])
    const [testimonials,setTestimonials] = useState([])
    const cartItems = useSelector(state => state.diagnostic.cart)
    const seoData = {
        title: "Online Pharmacy | Buy Medicine Online In Bangladeshs | osudpotro",
        description: "Online Medicine orders: You can order medicines online with osudpotro and they will be delivered to you within 2-5 hours in Dhaka Cities",
        keywords: "pharmacy, online pharmacy, ordering medicines online",
        og_url: "/",
        og_imageUrl: `${RootImgUrl}carousal/online-pharmacy-dhaka-bangladesh-1617686212391.webp`
    }
    // diagnosticData = useSelector(state => state.diagnostic.diagnosticData)
    // sliders = useSelector(state => state.diagnostic.sliders)
    // mobileSliders = useSelector(state => state.diagnostic.mobileSliders)

    useEffect(() =>{
        setIsMobile(window.matchMedia("(any-pointer:coarse)").matches)
    },[])


    useEffect(() =>{
        if(!!diagnosticData){
            const { frequently_booked_category, popular_tests, customers_testimonial} = diagnosticData
            setCategories(frequently_booked_category)
            setTests(popular_tests)
            setTestimonials(customers_testimonial)
        }
    },[diagnosticData])

    return (
        <>
            <MetaDecorator seo = {seoData} /> 
            <LayoutProvider layout="Main" orderFromPhone="false" layoutClass="diagnostic-page">
                <DiagnosticPage>
                    <div className="slider-container desktop bg-white">
                        <Slider homeSliders={sliders} homeMobileSliders={mobileSliders} isMobile={isMobile}/>
                        <Container fluid className='px-0 pt-0 pt-sm-4 pb-2 feature-container'>
                            <Container>
                                <Row>
                                    <Col className='py-3'>
                                        <div className="cat-header">
                                            <h3 className='section-title'>Frequently Booked Tests</h3>
                                            <span className="view-more">
                                                <Blink to="/diagnostic/category">View All</Blink>
                                            </span>
                                        </div>
                                        
                                        <CatWrapper className="cat-list row">
                                            {!!categories && categories.map( category => {
                                                return <DiagnosticCatItem key={category.diagnostic_category_id} category={category}/>
                                            })}
                                        </CatWrapper>
                                    </Col>
                                </Row>
                            </Container>
                        </Container>
                    </div>
                    <div className="test-section bg-white my-3 mx-2 py-4">
                        <Container>
                            <Row>
                                <Col className='py-3'>
                                    <div className="cat-header">
                                        <h3 className='section-title'>Popular Tests</h3>
                                        <span className="view-more">
                                            <Blink to="/diagnostic/all-test">View All</Blink>
                                        </span>
                                    </div>
                                    <div className="test-items row">
                                        {!!tests && tests.map( test => {
                                            const addedTocart = !!cartItems.find( item => item.diagnostic_item_id == test.diagnostic_item_id)
                                            return <DiagnosticTestItem test={test} key={test.diagnostic_item_id} setShowModal={setShowModal} setItem={setItem} addedTocart={addedTocart}/>
                                        })}
                                    </div>
                                </Col>
                            </Row>
                        </Container>
                    </div>
                    <div className="testimonial-section bg-white pt-5">
                        <Container>
                            <Row>
                                <Col className='py-3'>
                                    <div className="cat-header">
                                        <h3 className='section-title'>Our Happy Customers</h3>
                                    </div>
                                    <div className="testimonials">
                                        {!!testimonials && 
                                            <Swiper {...productsSwiperParams} containerClass="home-product-list-cont home-cat-slider">
                                                {TestimonialSlider(testimonials)}
                                            </Swiper>
                                        }
                                    </div>
                                </Col>
                            </Row>    
                        </Container>
                    </div>
                </DiagnosticPage>

                <LabModal showModal={showModal} setShowModal={setShowModal} testItem={item}/>
                
            </LayoutProvider>
        </>
    )
}
    

Diagnostic.getInitialProps = async ({ store }) => {
    
    const homeApiData = {
        diagnosticActions,
        dispatch: store.dispatch,
    };


    await handleDiagnostic.fetchHomeData(homeApiData)
    const sliderData = await handleHomeData.fetchSliderImages({homeActions,type:2})
    await store.dispatch(diagnosticActions.setHomeSliders(sliderData)) 
    const { diagnosticData, sliders, mobileSliders } = await store.getState().diagnostic
    
    return {
        diagnosticData,
        sliders,
        mobileSliders,
    }
};

export default Diagnostic;