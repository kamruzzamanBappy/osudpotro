import dynamic from "next/dynamic";
import styled from "styled-components";
const ProductListComponent = dynamic(() => import("./ProductList"));

const ProductItem = styled.div`
  border: 1px solid #0101175a;
  @media (max-width: 767px) {
    border: none !important;
    height: 128px;
    padding: 0px 3px !important;
  }
  .component-produ-cont {
    @media (max-width: 767px) {
      /* background: white; */
      box-shadow: none;
      border-radius: 8px !important;
      /* border: 2px solid #7e7e7e !important; */
    }
    &.category_list {
      box-shadow: none;
      border-radius: 0px;
      height: 160px !important;
      justify-content: flex-start;
      padding: 10px;
      margin-top: 5px;
      text-align: center;
      @media (max-width: 767px) {
        height: 122px !important;
        padding: 0px !important;
        background-color: transparent;
      }
      .img-placeholder {
        height: 115px;
        margin-bottom: 0;
        @media (max-width: 767px) {
          height: 88px;
          border: 1px solid #7e7e7eb3;
          border-radius: 8px;
          background-color: #fff;
        }
        img {
          @media only screen and (max-width: 767px) and (min-width: 400px) {
            min-width: 80px !important;
          }
          @media only screen and (max-width: 767px) {
            padding: 4px !important;
          }
        }
      }
      .component-produ-det {
        display: none;
      }
      .productTitle {
        font-size: 14px;
        line-height: 1.2;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        white-space: break-spaces;
        display: -webkit-box;
        margin-top: 5px;
        font-weight: 500;
        overflow: hidden;
        margin-bottom: 0;
        @media (max-width: 767px) {
          color: #000;
          margin-top: 5px;
          font-size: 12px;
          font-weight: 500;
          overflow: hidden;
        }
      }
    }
  }
`;

const CategoryItems = ({ catItems }) => {
  return catItems.map((item, index) => {
    const catAlias = item.cat_alias.toLowerCase().replace("_", "-");

    return (
      <ProductItem key={`cl_${index}`} className="home-single-prod-cont">
        <ProductListComponent
          item={{
            cat_type: "category_list",
            alias: `category/${item.cat_alias}?cat_id=${item._id}`,
          }}
          imageToShow={item.image}
          name={item.cat_name}
          itemId={item._id}
          diseasItem={true}
        />
      </ProductItem>
    );
  });
};

export default CategoryItems;
