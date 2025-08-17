import { makeStyles } from "@material-ui/core";
import { map } from "lodash";
import { useEffect, useState } from "react";
import { Accordion, Card, Col, Container, Row, useAccordionToggle } from "react-bootstrap";
import MetaDecorator from "../components/MetaDecorator";
import { LayoutProvider } from "../context/layoutContext";

const useStyle = makeStyles(theme => ({
    root:{
        margin: '15px 0',
        '& .card-body':{
            borderBottom: '1px solid #dfdfdf'
        }
    },
    accordionHeader:{
        fontSize: 16,
        fontWeight: 500,
        lineHeight: 1.5,
        cursor:'pointer',
        justifyContent:'space-between',
        borderBottom: '2px solid #dfdfdf',
        display:'flex',
        '&.active':{
            borderBottom: 0,
        }
    },
    arIcon:{
        fontSize: 18,
        fontWeight: 500,
    }
}))

const faqs = [
    {
        id:1,
        question: 'How can I make online payments?',
        ans:`osudpotro provide all kinds of online payment option such as - ​bkash, nagad, rocket, mycash, MasterCard, Visa, Visa Debit or MasterCard Debit and more. 
        Also osudpotro have a self osudpotro wallet. Our all online payment option is 100% secure.`
    },
    {
        id:2,
        question: 'What is the refund policy?',
        ans:`Refund Policy is the agreement where you inform customers about your policies regarding returns and refunds. osudpotro have refund policy. `
    },
    {
        id:3,
        question: 'Is it possible to have my order delivered faster?',
        ans:`We have urgent delivery options if you are wise. Some fees may apply. Please contact us.`
    },
    {
        id:4,
        question: 'Do I get confirmation when my order is prepared?',
        ans:`Yes, you will, in all cases, receive an invoice by email when your order is ready. It will subsequently be delivered to the address you selected.`
    },
    {
        id:5,
        question: 'Can I have my order delivered outside Bangladesh?',
        ans:`For legal reasons, we cannot receive any orders outside Bangladesh. If you are on vacation and need a refill, please contact us at - 09610-00-11-22.`
    },
    {
        id:6,
        question: 'How to upload a prescription?',
        ans:`During ordering, our website & mobile app will prompt you to upload a prescription.`
    },
    {
        id:7,
        question: 'How can I check the delivery status of my order?',
        ans:`You will receive few emails when your order is received, dispatch, and finally delivery will be complete.`
    },
    {
        id:8,
        question: 'Is Cash On Delivery (COD) available?',
        ans:`Yes, we do offer a cash-on-delivery (COD) service.`
    },
    {
        id:9,
        question: 'Are there any discounts and offers on osudpotro.com?',
        ans:`All of our medicine and products have a discounted price. So, You will always get different offers and discounts over a period of time.`
    },
    {
        id:10,
        question: 'How long will it take for my order to reach me?',
        ans:`We generally take 3 or 4 hours to deliver your order. It depends on your delivered location. Because of some reasons that are out of our hands, 
        the delivery may be delayed in a very rare case. In such a delay we suggest you wait patiently. You can also contact us for any assistance.`
    },
    {
        id:11,
        question: 'Are there any hidden charges?',
        ans:`No, there are no hidden charges for any activity you are engaged with osudpotro. We always follow an honest and transparent business policy.`
    },
    {
        id:12,
        question: 'How can I cancel an order?',
        ans:`Yes, you can cancel an order using the direct link or by reaching us with a mail or call. The order can be canceled only before dispatching.`
    },
    {
        id:13,
        question: 'How do I place an order?',
        ans:`You can place an order through: 
            a) Uploading your prescription
            b) Entering the medicine on the system
        `
    },
    {
        id:14,
        question: 'What are the compliance process of ordering at Osudpotro?',
        ans:`Customer can place an order from any channel like App, web, social media etc. After placing the order that order status will be "Pending". Our pharmacist/call center agent will check the order items stock availability, price change issue & valid prescription (if required) of those the items.
        After verifying the compliance process, if we are able to provide the products then Osudpotro team will  accept the order.
        Before accepting any order that order will not consider as Valid order to be delivered. 
        For making any changes our Team will surely will you (Reach you) for your permission like Item changes, Suggesting alternative items, Price changes issues, Rx issues etc.
        Once the order has been accepted, the only the order will go for the delivery department to dispatch.
        Osudpotro reserved the all rights to cancel any order from stages (specially at pending) for the DGDA, E-Commerce & OPL own compliance policy.`
    },
    {
        id:15,
        question: 'What are your hours of operation?',
        ans:`Our online ordering system, home delivery, and call center support team are open hours.`
    },
    
]

const CustomToggle = ({ children, eventKey, handleClick,activeKey }) => {
    const classes = useStyle()

    const decoratedOnClick = useAccordionToggle(eventKey, () => {
      handleClick();
    });
  
    return (
      <div  className={`card-header ${classes.accordionHeader} ${activeKey === eventKey ? 'active' : '' }`}  type="div" onClick={decoratedOnClick}>
        {children}
      </div>
    );
  }


const Faq = () => {
    const [activeKey, setActiveKey] = useState(1);
    const classes = useStyle()
    const seoData = {
    title:`Online pharmacy and medicine FAQ in Dhaka Bangladesh - osudpotro`,
    description:`osudpotro online pharmacy. It offers OTC and prescription online medicine home delivery and doctor consulting service in Dhaka.`,
    keywords: `FAQ, Frequently Asked Questions, osudpotro`,
    og_url:`/faq`,
    }

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <LayoutProvider layout="Main">
            <MetaDecorator seo = {seoData} />
            <Container className="footer-related-page-area">
                <Row>
                    <Col>
                        <h1 className="page-title mb-5">Frequently Asked Questions</h1>

                        <Accordion defaultActiveKey={1} activeKey={activeKey}>
                            {
                                map(faqs, ({question,ans},index) => {
                                    const dIndex= index + 1 
                                    return (
                                    <Card key={dIndex} className={classes.root} >
                                        <CustomToggle
                                            as={Card.Header}
                                            eventKey={dIndex}
                                            activeKey={activeKey}
                                            handleClick={() => {
                                                if (activeKey === dIndex) 
                                                    setActiveKey(null);
                                                 else 
                                                    setActiveKey(dIndex);
                                            }}
                                            >
                                            {question}
                                            <i className={`${classes.arIcon}`}> {activeKey === dIndex ? '-' : '+' } </i>
                                        </CustomToggle>
                                            
                                        <Accordion.Collapse eventKey={dIndex}>
                                            <Card.Body>{ans}</Card.Body>
                                        </Accordion.Collapse>
                                    </Card>
                                )})
                            }
                        </Accordion>

                    </Col>
                </Row>
            </Container>
        </LayoutProvider>
    
    );
}
 
export default Faq;