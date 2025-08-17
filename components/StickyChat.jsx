import { useState } from 'react';
import { ListGroup } from 'react-bootstrap';

const StickyChat = () => {
    const [collapse, setCollapse] =  useState(false)

    return <div className={`social-media-links sticky-call-to-action-btn ${collapse ? 'showed':'hiddened'}`}>
                <ListGroup as="ul" className={`collapsible ${collapse ? 'expand':'collapsed'}`}>
                    <ListGroup.Item  as="li" >
                        <a  className="messenger nav-link"target="_blank"  rel="noreferrer" href="https://messenger.com/t/111780440577586/?messaging_source=source%3Apages%3Amessage_shortlink">
                            <i className="fab">&#xf39f;</i>
                        </a>
                    </ListGroup.Item>
                    <ListGroup.Item  as="li" >
                        <a className="whatapp nav-link" target="_blank" rel="noreferrer" href="https://api.whatsapp.com/send?phone=+8801313980033">
                        <i className="fab">&#xf232;</i>
                        </a>
                    </ListGroup.Item>
                    <ListGroup.Item  as="li">
                        <a className="phnCall nav-link" href="tel:09610001122">
                            <i className="mat-icon phone_icon"></i>
                        </a>
                    </ListGroup.Item>
                </ListGroup>
                <ListGroup as="ul" className={`${collapse ? 'chat-active':''} chaticon`}>
                    <ListGroup.Item  as="li" onClick={() => setCollapse(currCollapse => !currCollapse)}>
                        <span className="phnCall nav-link" >
                        <i className="fa">&#xf4ad;</i>
                        </span>
                    </ListGroup.Item>
                </ListGroup>
            </div>
}

export default StickyChat;