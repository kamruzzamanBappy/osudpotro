import { Helmet } from 'react-helmet';

const MetaDecorator = ({seo}) => {
    const {title,description,keywords,og_url,og_imageUrl} = seo;
    return (
        <Helmet>
            <title>{title}</title>   
            <meta
            name="description"
            content={description}
            />
            <link rel="preconnect" href="https://www.googletagmanager.com" />
            <link rel="dns-prefetch" href="https://www.googletagmanager.com" />

            <link rel="preconnect" href="https://connect.facebook.net" />
            <link rel="dns-prefetch" href="https://connect.facebook.net" />

            <link rel="preconnect" href="https://cdn.osudpotro.com/" />
            <link rel="dns-prefetch" href="https://cdn.osudpotro.com/" />

            <meta name="keywords" content={keywords}/>
            <meta property="og:title" content={title}/>
            <meta property="og:type" content="website"/>
            <meta property="og:description" content={description}/>
            <meta property="og:image" content={og_imageUrl} />
            <link rel="canonical" href={og_url} />
            <meta property="og:url" content={og_url} />
            <meta property="twitter:card" content={description} />
            <meta property="twitter:url" content={og_url} />
            <meta property="twitter:title" content={title} />
            <meta property="twitter:description" content={description} />
            <meta property="twitter:image" content={og_imageUrl} />
      </Helmet>
    )
}

export default MetaDecorator;