import Image from 'next/image';
import React from "react";
import { RootImgUrl } from "../constants/const";
import { imageLoader } from "../helpers/utils";
import Blink from './Blink';

const ShowMoreComponent = ({ item,indx }) => {

  const catAlias = item.cat_alias.split("_").join("-")
  let toUrl = `/category/${item.path}?cat_id=${item._id}`
  if(item.cat_alias === 'prescription-medicines' || item.cat_alias === 'otc-medicines'){
    toUrl = `/${item.path}`
  }

  // const flxClass = indx % 2 !== 0 ? 'flex-row' : 'flex-row-reverse'
  const flxClass = 'flex-row-reverse'
  return (
    <div className={`main-container ${flxClass}`}>
      <Image 
          src={`${RootImgUrl}project_assets/category-background.webp`}
          alt="osudpotro category background image"
          layout="fill"
          objectFit="cover"
          objectPosition="center"
          className="category-bg bg-images"
      />
      <div className={`category-content ${flxClass}`}>
        <Blink
          to={toUrl}
          className="see-all-button"
        >
          View All
        </Blink>
        <div className="text-wrapper home-seo" dangerouslySetInnerHTML={{ __html:decodeURIComponent(item.cat_desc) }}></div>
        <span className="section-title">{item.cat_name}</span>
        <div className="section-img">
          {/* <Image loader={imageLoader} src={`${RootImgUrl}appImage/${item.cat_name}.webp`} alt="osudpotro" className="align-top" width={150} height={82} lazy="true"/> */}
          <Image loader={imageLoader} src={`${RootImgUrl}project_assets/${item.cat_name}.webp`} alt="osudpotro" className="align-top" width={520} height={202} lazy="true"/>
        </div>
      </div>
    </div>
  );
};

export default ShowMoreComponent;
