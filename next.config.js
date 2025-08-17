/*
Custom NextJS config:
This allows you to provide extra configuration options
for how React is rendered by the server renderer under the hood
https://nextjs.org/docs/#custom-configuration
*/

const webpack = require('./webpack.config')
const compose = require('next-compose-plugins')
const Images = require('next-images')
const path = require('path')

const redirects = {
    async redirects() {
      return [
        {
          source: '/android',
          destination: 'https://play.google.com/store/apps/details?id=com.osudpotro',
          permanent: true,
        },
        {
            source: '/ios',
            destination: 'https://apps.apple.com/us/app/osudpotro-online-pharmacy/id1545307956',
            permanent: true,
          },
      ];
    },
};



const headerCache = {
  async headers() {
    return [
      {
        source: '/:all*(svg|jpg|png|webp)',
        locale: false,
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          },
        ],
      },
    ]
  },
}

module.exports = compose(
    /*
    NEXTJS Plugins
    */
    [
        Images,
        redirects,
        headerCache,
    ],
    /*
    NEXTJS Config
    */
    {
      poweredByHeader: false,
        images: {
          disableStaticImages: true,
          domains: ['cdn.osudpotro.com','via.placeholder.com'],
        },
        cleanDistDir: false,
        target: 'serverless',
        webpack,
        eslint: {
          ignoreDuringBuilds: true,
        },
        sassOptions: {
          includePaths: [path.join(__dirname, 'styles')],
        },
    },
    
    
)