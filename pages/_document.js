import { ServerStyleSheets } from '@material-ui/core/styles';
import { nanoid } from 'nanoid';
import Document, { Head, Html, Main, NextScript } from 'next/document';
import React from 'react';
import { Helmet } from 'react-helmet';
const env = process.env.MODE
const font_url = 'https://cdn.osudpotro.com/fonts'
/*
NOTE: THIS RENDERS ON THE SERVER. DO NOT USE REACT.
In production the stylesheet is compiled to .next/static/style.css.
The file will be served from /_next/static/style.css
You could include it into the page using either next/head or a custom _document.js.

TODO: For further inspiration / SEO
https://github.com/deptno/next.js-typescript-starter-kit/blob/master/pages/_document.tsx
*/
export default class DocumentWrapper extends Document {
  static async getInitialProps (ctx) {
    const sheets = new ServerStyleSheets();
    const originalRenderPage = ctx.renderPage;
    const nonce = nanoid()
    ctx.renderPage = () =>
      originalRenderPage({
        enhanceApp: (App) => (props) => sheets.collect(<App {...props} />),
      });

    const initialProps = await Document.getInitialProps(ctx);

    return {
      ...initialProps,
      helmet: Helmet.renderStatic(),
      styles: [...React.Children.toArray(initialProps.styles), sheets.getStyleElement()],
    };
  }

  get helmetHtmlAttrComponents () {
    return this.props.helmet.htmlAttributes.toComponent()
  }

  get helmetBodyAttrComponents () {
    return this.props.helmet.bodyAttributes.toComponent()
  }

  get helmetHeadComponents () {
    return Object.keys(this.props.helmet)
      .filter(el => el !== 'htmlAttributes' && el !== 'bodyAttributes')
      .map(el => this.props.helmet[el].toComponent())
  }

  render () {
    const GA_TRACKING_ID = 'GTM-P7VX73C';
    const thumUrl = 'https://cdn.osudpotro.com/thumb/'
    return (
      <Html {...this.helmetHtmlAttrComponents} lang="en-US">
        <Head>
          <meta charSet="utf-8"/>
          <link rel="apple-touch-icon" sizes="180x180" href="/assets/favicons/apple-touch-icon.png" />
          <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicons/favicon-32x32.png" />
          <link rel="icon" type="image/png" sizes="16x16" href="/assets/favicons/favicon-16x16.png" />
          <link rel="manifest" href="/assets/favicons/site.webmanifest" />
          <link rel="mask-icon" href="/assets/favicons/safari-pinned-tab.svg" color="#5bbad5" />
          <meta httpEquiv="Content-Security-Policy" content="object-src 'none';"/>
          <meta name="msapplication-TileColor" content="#ffffff" />
          <meta name="theme-color" content="#53C1B8" />
          <meta name="msapplication-navbutton-color" content="#53C1B8" />
          <meta name="apple-mobile-web-app-status-bar-style" content="#53C1B8" />
          <meta name="twitter:site" content="@osudpotro" />
          <meta property="fb:app_id" content="174666204209730" />
          { (env === 'staging' || env === 'development') && <meta name="robots" content="noindex" />}

          <link
            // rel="preload"
            href={`${font_url}/fa-solid-900.ttf`}
            as="font"
            crossOrigin=""
          />
          <link
            // rel="preload"
            href={`${font_url}/fa-regular-400.ttf`}
            as="font"
            crossOrigin=""
          />
          <link
            // rel="preload"
            href={`${font_url}/fa-brands-400.ttf`}
            as="font"
            crossOrigin=""
          />
          
          <link rel="DNS-prefetch" href="https://fonts.googleapis.com"/>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
          <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap" rel="stylesheet"></link>

          <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@4.6.1/dist/css/bootstrap.min.css" integrity="sha384-zCbKRCUGaJDkqS1kPbPd7TveP5iyJE0EjAuZQTgFLD2ylzuqKfdKlfG/eSrtxUkn" crossOrigin="anonymous" />
          { this.helmetJsx }
          { this.helmetHeadComponents }
          
          <script dangerouslySetInnerHTML={{ __html: `
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${GA_TRACKING_ID}')`}} defer/>

          {/* <!-- Eskimi DSP Pixel Code --> */}
          <script dangerouslySetInnerHTML={{ __html: `  
            !function(f,e,t,u,n,s,p){if(f.esk)return;n=f.esk=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f.___esk)f.___esk=n;n.push=n;n.loaded=!0;n.queue=[];s=e.createElement(t);s.async=!0;s.src=u;p=e.getElementsByTagName(t)[0];p.parentNode.insertBefore(s,p)}(window,document,'script', 'https://dsp-media.eskimi.com/assets/js/e/gtr.min.js?_=0.0.0.3');
            esk('init', '28677');
            `}} defer/>
          {/* <!-- End Eskimi DSP Pixel Code --> */}
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: `{"@context":"https://schema.org",
          "@type":"LocalBusiness",
          "image":["${thumUrl}medicine/1603688644500.png",
          "${thumUrl}medicine/Prosma-1-mg-1605599251520.webp",
          "${thumUrl}medicine/Acical-D-1605521842453.webp",
          "${thumUrl}medicine/m5-1606295475960.webp",
          "${thumUrl}diseases/Vitamins-1605620553570.webp",
          "${thumUrl}diseases/Skin-1605620569257.webp",
          "${thumUrl}diseases/Gastrointestinal-1605620582216.webp",
          "${thumUrl}diseases/Cough-and-Flu-1605620593686.webp",
          "${thumUrl}medicine/Galvus-Met-50-mg-500mg-1605786979194.webp",
          "${thumUrl}medicine/Dialiptin-M-500-1605597387157.webp",
          "${thumUrl}medicine/Comet500-1605597226017.webp",
          "${thumUrl}medicine/Linatab-M-2.5----500-1608012771377.webp",
          "${thumUrl}products/Cerelac-Stage-1,-Wheat-&-3-Fruits-400gm-1605618995676.webp",
          "${thumUrl}products/Bashundhara-Wet-Wipes-1605619019525.webp",
          "${thumUrl}products/Cerelac-Stage-1,-Wheat-&-Banana-400gm-1605590219087.webp",
          "${thumUrl}products/Bashundhara-Diapant-XXL-4pcs-1605619106934.webp",
          "${thumUrl}products/adidas-Anti-Perspirant-50ml-1605617290975.webp",
          "${thumUrl}products/adidas-Team-Five-special-edition-100-ml-1605618768371.webp",
          "${thumUrl}products/1604845365539.png",
          "${thumUrl}products/U-&-Me-Anatomic-1605617476637.webp",
          "${thumUrl}products/MM-Nexus-Air-Pump-Mattress-1605619276026.webp",
          "${thumUrl}root/whatsapp-image-2021-01-28-at-10304-pm-removebg-preview-1611817513600.webp",
          "${thumUrl}products/Newstrip-Medical-Adhesive-Plasters-Bandage-1605619256302.webp",
          "${thumUrl}products/VISSCO-Anklet-1605619843839.webp",
          "${thumUrl}products/Camry-Weight-Scale-1605591991045.webp",
          "${thumUrl}products/On-Call-Plus-Blood-Glucose-Test-Strips-1605619170276.webp",
          "${thumUrl}products/WISTER-Blood-Glucose-Test-Strips-1609834683917.webp",
          "${thumUrl}products/CAMRY-Weight-Machine-1605619201900.webp",
          "${thumUrl}products/Whisper-Maxi-Fit-8-Pads-1605619395905.webp",
          "${thumUrl}products/Freedom-Heavy-Flow-Wings-8-pads-1605619320786.webp",
          "${thumUrl}root/whatsapp-image-2021-01-27-at-103340-am-removebg-preview-1611722227612.webp",
          "${thumUrl}products/1601372550347.png",
          "${thumUrl}products/Aneroid-Blood-Pressure-Kit---BP-AG1-20-1605531371421.webp",
          "${thumUrl}products/OMRON-Automatic-Blood-Pressure-1605590534154.webp",
          "${thumUrl}products/ALPK2-Blood-Pressure-Machine-with-Stethoscope---Medium-Quality-1605619595253.webp",
          "${thumUrl}products/Wister-Blood-Pressure-Machin-1606111996140.webp",
          "${thumUrl}products/GlucoLeader-Enhance-1605591510940.webp",
          "${thumUrl}products/Gluco-Check-Active-1605591462065.webp",
          "${thumUrl}products/On-Call-EZ-II-1605618941713.webp",
          "${thumUrl}products/WISTE-Blood-Glucose-Monitoring-System-1605618897910.webp"],
          "@id":"https://osudpotro.com/",
          "logo":"https://cdn.osudpotro.com/appImage/web-osudpotro-logo.webp",
          "name":"osudpotro",
          "email":"developers@osudpotro.com",
          "sameAs":["https://www.facebook.com/osudpotro/",
          "https://www.instagram.com/osudpotrobd/",
          "https://www.youtube.com/@osudpotro242"],
          "address":{"@type":"PostalAddress","streetAddress":"Ambon Complex 99 Bir Uttam AK Khandakar Rd, Dhaka 121",
          "addressLocality":"Dhaka","addressRegion":"Dhaka","postalCode":"121","addressCountry":"BD"},
          "review":{"@type":"Review","reviewRating":{"@type":"Rating","ratingValue":"4","bestRating":"5"},
          "author":{"@type":"Person","name":"Ashfaqur Rahman"}},
          "geo":{"@type":"GeoCoordinates","latitude":23.777628,"longitude":90.405449},
          "url":"https://osudpotro.com/","servesCuisine":"Bangladesh","telephone":"09610-00-11-22",
          "priceRange":"৳৳৳","openingHoursSpecification":{"@type":"OpeningHoursSpecification",
          "opens":"10:30","closes":"22:00"}}`}} />
        </Head>
        <body {...this.helmetBodyAttrComponents}>
          <noscript defer>          
              <iframe src={`https://www.googletagmanager.com/ns.html?id=${GA_TRACKING_ID}`} height='0' width='0' style={{display:'none',visibility:'hidden'}}/>         
          </noscript>
          {/* <!-- Eskimi DSP Pixel Code por page--> */}
          <script dangerouslySetInnerHTML={{ __html: `
	          esk('cid', '153900');
            `}} defer/>
          
          <Main />
          <NextScript />
        </body>
      </Html>
    )
  }
}
