import { nanoid } from 'nanoid';
const ProductListPlaceHolder = ({length = 20, cat_type, wrapperClass=''}) => {
    return ( 
        <>
            {[...Array(length)].map((e, i) => {
                if(wrapperClass !== ''){
                    return (<div className={wrapperClass} key={nanoid()}>
                                <div className="single-prod-cont product-item">
                                    <div className={`component-produ-cont ${cat_type} placeholder`}></div>
                                </div>
                            </div>)
                }else{
                    return (<div className="single-prod-cont product-item" key={nanoid()}>
                                <div className={`component-produ-cont ${cat_type} placeholder`}></div>
                            </div>)
                }
                
            })}
        </>
     );
}
 
export default ProductListPlaceHolder;