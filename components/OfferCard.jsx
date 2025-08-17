import styled from "styled-components";

const CardBox = styled.div`
    display: flex;
    justify-content: flex-start;
    align-items: center;
    margin-bottom: 10px;
    color: #fff;
    font-size: 12px;
    .card-box__content{
        background: linear-gradient(to right, #F59A19, rgb(236 105 25 / 90%));
        flex-basis:80%;
        padding: 10px 10px 10px 15px;
        border-top-right-radius: 10px;
        border-bottom-right-radius: 10px;
        span{
            font-size: 16px;
            margin-bottom: 5px;
            display: block;
        }
        p{
            margin-bottom:0;
            color: #ffffb9;
        }
    }
    .card-box__action{
        flex-basis: 20%;
        padding: 10px;
        background: linear-gradient(to left,#F59A19,rgb(236 105 25 / 90%));
        min-height: 58.8px;
        border-top-left-radius: 10px;
        border-bottom-left-radius: 10px;
        display: flex;
        align-items: center;
    }
    .short-btn{
        font-size: 12px;
        min-height: 25px;
        min-width: 90px;
        margin: 0;
        height: 25px;
        line-height: 14px;
        background-color: #fff;
        border-radius: 30px;
        font-weight: 500;
    }
`
const offerCard = ({offer, setCode}) => {
    return (  
       <CardBox>
           <div className="card-box__content">
                <span>Code: <strong>{offer.offer_code}</strong></span>
                <p>{offer.offer_desc}</p>
           </div>
           <div className="card-box__action">
            <button className="btn short-btn" onClick={()=> setCode(offer.offer_code)}>
                    Get Now
            </button>
           </div>
       </CardBox> 
    );
}
 
export default offerCard;