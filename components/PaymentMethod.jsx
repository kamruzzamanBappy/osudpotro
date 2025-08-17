import { RootImgUrl } from '../constants/const';

const payments={
    COD_PAYMENT: 'cod',
    BKASH_PAYMENT: 'cod',
}

const PaymentMehod = ({method,data,cartTotal,isCustomer,activeMethod,setPaymentMethod}) => {
    if (!!data && !!cartTotal.cartTotal && method.payment_method !== payments.COD && !isCustomer){
        return  <div className={`payment-item ${activeMethod === method.payment_method ? 'activeMethod':'' }`}  
                    onClick={() => setPaymentMethod(method.payment_method)}>
             <span>
                 <img src={`${RootImgUrl}${method.image}`} alt={`osudpotro ${ method.payment_name } Payment method`}/>
             </span>
             { method.payment_name } <span className="small">{ method.message}</span>
             <i className="fa">&#xf105;</i>
         </div> 
    }
    return  <></>
}

export default PaymentMehod;