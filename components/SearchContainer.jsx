import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Button } from "react-bootstrap";
import InfiniteScroll from "react-infinite-scroll-component";
import NumberFormat from 'react-number-format';
import pro1Imgae from "../assets/images/pro1.jpg";
import { RootThumbImgUrl } from "../constants/const";
import { imageLoader, shimmer, toBase64 } from "../helpers/utils";
import Blink from './Blink';

const CallForPrice = dynamic(() => import('./CallForPrice'));

const SearchContainer = ({searchData, hasMore, handleSearch,searchValue, handleModalShow,handleOnClick,addSearchQuery,fetching}) => {
    const hadleOnScroll = ev =>{
      setTimeout(()=>{
        const query = localStorage.getItem('searchStringScroll')
        if(ev.target.scrollTop>100 ){
          if(query && query !== ''){
            addSearchQuery()
            localStorage.setItem('searchStringScroll','')
          }
        }
      },[500])
    }
    const loadingClass = fetching ? 'loading' :''
    return ( 
          <div className={`search-suggestion-box ${loadingClass}`} onScroll={hadleOnScroll} id="scrollableDiv">
            {fetching &&  
              <>
                <div className="search-loader">
                  <Image loader={imageLoader} src='/assets/images/search-loader.gif' 
                    blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(50, 50))}`}
                    placeholder="blur"
                    alt="loader" width={50} height={50}/>
                </div>
                <p><i className="fa fa-spin">&#xf1ce;</i>Loading</p>
              </>
            }
            {!fetching && 
              <InfiniteScroll
                dataLength={searchData.length}
                next={handleSearch}
                hasMore={hasMore}
                scrollThreshold={0.8}
                useWindow={false}
                scrollableTarget="scrollableDiv"
                loader={
                  <h6 className="search-loading-txt">loading...</h6>
                }
              >
                {searchData && searchData.length ? (
                  <>
                    {searchData.map((item, index) => {
                      const imgUrl =
                        item.images && item.images.length
                          ? `${RootThumbImgUrl}${item.images[0].img}`
                          : `${RootThumbImgUrl}${pro1Imgae}`;

                      const sectionStyle = { backgroundImage: `url(${imgUrl})` };
                      const location = {
                        pathname: `/${item.alias}`,
                      };

                      return (
                        <Blink className="single-sch-item-area" to={location.pathname} key={index} onClick={() => handleOnClick()}>
                          <div className="search-content">
                            <span
                              className="schItem schresultItemImage"
                              style={sectionStyle}
                            ></span>
                            <span className="schItem schresultItemDescription" title={`${item.item_name || ''} ${item.sku_type || ''}`}>
                              {item.item_name} <span className="sku" title={item.sku_type || ''}>{item.sku_type || ''}</span>
                              <span className="gener-name">{item.generic_or_category_name}</span>
                              <span className="gener-name">{item.manufacturer_name}</span>
                            </span>
                          </div>
                          {!item.is_showcasing ?
                            <span className="search-price">
                              <NumberFormat
                                value={item.sell_price}
                                displayType={'text'}
                                thousandSeparator={true}
                                prefix={`৳`}
                                decimalScale={2}
                                fixedDecimalScale={true}
                                type="currency"
                                renderText={(value) => value}
                              />
                              {
                                item.discount > 0 &&
                                <span className='regular-price'>
                                  <NumberFormat
                                    value={item.regular_price}
                                    displayType={"text"}
                                    thousandSeparator={true}
                                    prefix={`৳`}
                                    decimalScale={2}
                                    fixedDecimalScale={true}
                                    type="currency"
                                    renderText={(value) => value}
                                  />
                                </span>
                              }
                            </span>
                            : <CallForPrice size="10"/>}
                        </Blink>
                      );
                    })}
                  </>
                ) :
                  <div className="request-products p-3">
                    <p>Sorry! We couldn't find your Medicine or Product. <br />Do you want to make a request? Please &nbsp;
                    <Button variant="link" className="theme-btn-link" onClick={handleModalShow}> Click here </Button></p>
                  </div>
                }
              </InfiniteScroll>
            }
          </div>
    );
}
 
export default SearchContainer;