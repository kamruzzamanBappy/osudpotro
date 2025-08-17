import dynamic from 'next/dynamic';
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Swal from 'sweetalert2';
import Cookies from 'universal-cookie';
import fireApi from "../../api";
import MetaDecorator from '../../components/MetaDecorator';
import { LayoutProvider } from "../../context/layoutContext";
import { checkResponseAndAuthState } from '../../helpers/functions';
const ProductList = dynamic(() => import('../../components/ProductList'));
const cookies = new Cookies();


const Offers = ({ offerId, router }) => {
  const offer_id = offerId !== '' ? offerId : (router.query.offer_id || '')
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.login.currentUser);
  const [items, setItems] = useState([]);
  const [description, setDescription] = useState("Offers and Discounted of Products/Medicines");

  const seoData = {
    title: 'Buy Offer and Discounted Product Online In Banglades | osudpotro',
    description: `Offers products online at the best price. 
    osudpotro, the standalone ecommerce website for generic medicines.`,
    keywords: `pharmacy,online pharmacy,ordering medicines online,otc medicines,otc treatment,over the counter medicine`,
    og_url: '/',
    og_imageUrl: '/'
  }

  const fetchdataFromServer = () => {
    let parameters = { alias: offer_id };
    return fireApi
      .callApiWithToken(
        "offers/get_by_alias",
        parameters,
        cookies.get("token"),
			  cookies.get("user_id"),
        dispatch,
        'get'
      )
      .then((res) => {
        if(!checkResponseAndAuthState(res,dispatch,currentUser)) return;
        if(!res.data.status){
          Swal.fire('Error', res.data.message, 'error')
          return;
        }
        setItems(res.data.data.item_list);
        setDescription(res.data.data.offer_desc)
        return;
      }).catch(e => { console.log(e) })
  };

  useEffect(() => {
    if (currentUser.token !== "" && currentUser.token !== undefined && offer_id !== "")
      fetchdataFromServer()
  }, [offer_id, currentUser]);

  return (
    <>
      <MetaDecorator seo={seoData} />
      <LayoutProvider layout="Main">
        <div className="container inner-page-structure-area offer-page pt-3 pt-md-5">
          <div className="list-cont">
            <div className="page-titile">
              <h3 className="prod-listing-heading mb-2">
                {description}
              </h3>
              <div className="prod-list-description">
              </div>
            </div>
            <div className="all-prod-list-cont grid-list">
              {items.map((item) => {
                let imageToShow = (item &&
                  (item.dis_image ||
                    (item.images && item.images[0] && item.images[0].img) ||
                    item.doc_image)) || "";

                let name = (item &&
                  (item.dis_name ||
                    item.brand_name ||
                    item.prod_name ||
                    item.doc_name)) || "";

                let description = (item &&
                  (item.dis_desc ||
                    item.description ||
                    item.prod_desc ||
                    item.doc_designation)) || "";

                let price = (item &&
                  item.inventory &&
                  item.inventory[0] &&
                  item.inventory[0].price) || "";

                let regular_price =
                  (item &&
                    item.inventory &&
                    item.inventory[0] &&
                    item.inventory[0].regular_price) ||
                  "";
                let discount =
                  (item &&
                    item.inventory &&
                    item.inventory[0] &&
                    item.inventory[0].discount) ||
                  0;

                return (
                  <div className="single-prod-cont product-item" key={item._id}>
                    <ProductList
                      item={{
                        item_type_id:item.item_type_id || '',
                        cat_name: item.cat_alias,
                        cat_type: item.item_type,
                        cat_id: item.cat_id,
                        alias: item.alias,
                        is_showcasing: item.is_showcasing
                      }}
                      itemId={item._id}
                      imageToShow={imageToShow}
                      name={name}
                      description={description}
                      price={price}
                      regular_price={regular_price}
                      discount={discount}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </LayoutProvider>
    </>
  );
};

Offers.getInitialProps = async ({ query }) => {
  const { offer_id } = query
  return { offerId: offer_id }
};

export default Offers;
