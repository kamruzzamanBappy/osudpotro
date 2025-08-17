const nextRoutes = require('next-routes')
const routes = module.exports = nextRoutes()

const APP_ROUTES = [
  {
    page: 'index',
    pattern: '/'
  }, 
  {
    page: 'privacy-policy',
    pattern: '/privacy-policy'
  },
  {
    page: 'refund-policy',
    pattern: '/refund-and-return-policy'
  },
  {
    page: 'disclaimer',
    pattern: '/disclaimer'
  },
  {
    page: 'terms-conditions',
    pattern: '/terms-and-conditions'
  },
  {
    page: 'about-us',
    pattern: '/about-us'
  },
  {
    page: 'faq',
    pattern: '/faq'
  },
  {
    page: 'contact',
    pattern: '/contact-us-for-medicine-home-delivery'
  },
  {
    page: 'contact',
    pattern: '/category/consult-doctor-online-get-expert-doctors-help'
  },
  {
    page: 'profile',
    pattern: '/profile'
  },
  {
    page: 'order-history',
    pattern: '/order-history'
  },
  {
    page: 'addresses',
    pattern: '/addresses'
  },
  {
    page: 'osudpotro-reward',
    pattern: '/osudpotro-reward'
  },
  {
    page: 'my-prescription',
    pattern: '/my-prescription'
  },
  {
    page: 'track-order',
    pattern: '/track-order'
  },
  {
    page: 'cart',
    pattern: '/cart'
  },
  {
    page: 'checkout',
    pattern: '/checkout'
  },
  {
    page: 'checkout-diagnostic',
    pattern: '/checkout-diagnostic'
  },
  {
    page: 'place-order-diagnostic',
    pattern: '/place-order-diagnostic'
  },
  {
    page: 'payment-success',
    pattern: '/payment-success'
  },
  {
    page: 'payment-failed',
    pattern: '/payment-failed'
  },
  {
    page: 'payment-cancel',
    pattern: '/payment-cancel'
  },
  {
    page: 'cart',
    pattern: '/cart-online-medicine-drug-store-bangladesh'
  },
  {
    page: 'checkout',
    pattern: '/checkout-online-medicine-drug-store-bangladesh'
  },
  {
    page: 'place-order',
    pattern: '/place-your-cart-order-online-medicine-drug-in-bangladesh'
  },
  {
    page: 'order-status/[id]',
    pattern: '/order-status/:id'
  },
  {
    page: 'login',
    pattern: '/login'
  },
  {
    page: 'offer-and-discount',
    pattern: '/offer-and-discount'
  },
  {
    page: 'transaction',
    pattern: '/transaction'
  },
  {
    page: 'reward-recharged',
    pattern: '/reward-recharged'
  },
  {
    page: 'reward-recharged-failed',
    pattern: '/reward-recharged-failed'
  },
  {
    page: 'balance',
    pattern: '/balance'
  },
  {
    page: 'robots',
    pattern: '/robots.txt'
  },
  {
    page: 'android',
    pattern: '/android'
  },
  {
    page: 'sitemap',
    pattern: '/sitemap-16-02-2022.xml'
  },
  {
    page: 'ios',
    pattern: '/ios'
  },
  {
    page: 'blog',
    pattern: '/blog'
  },
  {
    page: 'diagnostic',
    pattern: '/diagnostic'
  },
  {
    page: 'diagnostic/all-test',
    pattern: '/diagnostic/all-test'
  },
  {
    page: 'diagnostic/category/[slug]',
    pattern: '/diagnostic/category/:slug'
  },
  {
    page: 'submit-complain',
    pattern: '/submit-complain'
  },
  {
    page: 'category',
    pattern: '/category'
  },
  {
    page: 'category/[slug]',
    pattern: '/category/:slug'
  },
  {
    page: 'not-found',
    pattern: '/not-found'
  },
  {
    page: '[product]',
    pattern: '/:product'
  },
  {
    page: 'offers-and-discount-online-medicine-order-in-bangladesh/[offer_id]',
    pattern: '/offers-and-discount-online-medicine-order-in-bangladesh/:offer_id'
  },
  {
    page: 'offer/[offer_id]',
    pattern: '/offer/:offer_id'
  },
  {
    page: 'blog/[slug]',
    pattern: '/blog/:slug'
  },
  {
    page: 'disease/[alias]',
    pattern: '/disease/:alias'
  },
  {
    page: 'manufacturer/[alias]',
    pattern: '/manufacturer/:alias'
  },
  {
    page: 'generics/[alias]',
    pattern: '/generics/:alias'
  },
]

APP_ROUTES.forEach(route => { 
  return routes.add(route)
})
