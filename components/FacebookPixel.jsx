
import Router from 'next/router';
import { useEffect } from 'react';
import { fbPxlId } from '../constants/const';

const FacebookPixel = () => {
    useEffect(() => {
      import("react-facebook-pixel")
        .then((x) => x.default)
        .then((ReactPixel) => {
          ReactPixel.init(fbPxlId);
          ReactPixel.pageView();
          ReactPixel.track('PageView', { view : 1}); 

          Router.events.on("routeChangeComplete", () => {
            ReactPixel.pageView();
            ReactPixel.track('PageView', { view : 1}); 
          });
        });
    });
    return null;
}

export default FacebookPixel