import { map } from 'lodash';
import { getListProps } from "../helpers/functions";
import ProductList from './ProductList';

const Products = ({data,generic=false}) => {
    return map(data, (product)=>{
        const productProps = getListProps(product)
        let sellPrice = product.regular_price;
        if(product.price !== undefined) 
            sellPrice = product.price
        if(product.price === undefined && product.discount !== undefined && product.discount !== 0)
            sellPrice = product.regular_price - product.discount;

        return <div className="single-prod-cont product-item" key={product.item_id}>
                    <ProductList
                        item={{
                            item_type_id:product.item_type_id || '',
                            alias: product.alias,
                            is_showcasing: product.is_showcasing
                        }}
                        {...productProps}
                        price={sellPrice}
                        imageToShow={product.images[0].img}
                        generics={product.generic_or_category_name}
                        generic_alias ={product.generic_or_category_alias}
                        manufacturer_alias={product.manufacturer_alias}
                    />
            </div>
    });
}
 
export default Products;