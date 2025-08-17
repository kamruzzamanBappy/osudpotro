/* eslint-disable arrow-body-style */
/* eslint-disable react/jsx-fragments */
/* eslint-disable no-underscore-dangle */
/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable no-undef */
/* eslint-disable prettier/prettier */

import Router, { withRouter } from 'next/router';
import Script from 'next/script';
import NProgress from 'nprogress';
import { Fragment, useEffect } from 'react';
import { Provider, useStore } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import MetaDecorator from '../components/MetaDecorator';
import { defaultSEOImage } from '../constants/const';
import * as fbq from '../helpers/fpixel';
import { wrapper } from '../store/createStore';
import '../styles/index.scss';
const env = process.env.NODE_ENV;
const seoData = {
	title: 'Online Pharmacy in Bangladesh | Buy Medicines Online, Fast Home Delivery | osudpotro',
	description: `osudpotro is the best online pharmacy of Bangladesh with over 7 lakh prescription, OTC medicines & Healthcare Products available at the best price. Order medicines online at osudpotro medicine store in cities like Dhaka, Chattogram, Khulna, Barisal, Rajshahi, Sylhet etc.`,
	keywords:
		'pharmacy, online pharmacy, ordering medicines online, online free doctor consultancy service, free home delivery, online pharmacy course, best pharmacy solution online, deliver medicine at night',
	og_url: '/',
	og_imageUrl: defaultSEOImage,
};

const handleRouteChange = () => {
	if (window) fbq.pageview();
};

const osudpotro = ({ Component, pageProps, router }) => {
	useEffect(() => {
		const jssStyles = document.querySelector('#jss-server-side');
		if (jssStyles) {
			jssStyles.parentElement.removeChild(jssStyles);
		}

		NProgress.configure({
			showSpinner: true,
		});

		Router.events.on('routeChangeStart', () => NProgress.start());
		Router.events.on('routeChangeComplete', () => NProgress.done());
		Router.events.on('routeChangeError', () => NProgress.done());

		return () => {
			Router.events.off('routeChangeStart', () => NProgress.start());
			Router.events.off('routeChangeComplete', () => NProgress.done());
			Router.events.off('routeChangeError', () => NProgress.done());
		};
	}, []);

	useEffect(() => {
		if (env === 'production') {
			Router.events.on('routeChangeComplete', handleRouteChange);
			return () => {
				Router.events.off('routeChangeComplete', handleRouteChange);
			};
		}
	}, [Router.events]);

	const reduxStore = useStore((state) => state);

	return (
		<Fragment>
			<MetaDecorator seo={seoData} />
			<Provider store={reduxStore}>
				<Script
					strategy="afterInteractive"
					dangerouslySetInnerHTML={{
						__html: `
                if(typeof fbq === 'undefined'){!function(f,b,e,v,n,t,s)
                {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)}(window, document,'script',
                'https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', ${fbq.FB_PIXEL_ID});fbq('track', 'PageView');}
                else {
                  fbq('init', ${fbq.FB_PIXEL_ID});
                }
              `,
					}}
				/>
				<PersistGate loading={null} persistor={reduxStore.__persistor}>
					{() => <Component router={router} {...pageProps} />}
				</PersistGate>
			</Provider>
		</Fragment>
	);
};

osudpotro.getInitialProps = async ({ Component, ctx }) => {
	return {
		pageProps: {
			...(Component.getInitialProps ? await Component.getInitialProps(ctx) : {}),
			pathname: ctx.pathname,
		},
	};
};

export default wrapper.withRedux(withRouter(osudpotro));
