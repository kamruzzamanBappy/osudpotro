
// const baseUrl = prod ? "https://osudpotro.com": "http://localhost:3000";
const baseUrl = "https://osudpotro.com"

const getSitemap = () => `<?xml version="1.0" encoding="UTF-8"?><?xml-stylesheet type="text/xsl" href="${'../files/xsl/main-sitemap.xsl'}"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
	<sitemap>
		<loc>${baseUrl}/files/page-sitemap.xml</loc>
		<lastmod>2022-02-16T14:18:50+06:00</lastmod>
	</sitemap>
	<sitemap>
		<loc>${baseUrl}/files/product-sitemap-v1.xml</loc>
		<lastmod>2022-02-16T14:18:50+06:00</lastmod>
	</sitemap>
	<sitemap>
		<loc>${baseUrl}/files/medicine-sitemap.xml</loc>
		<lastmod>2022-02-16T14:18:50+06:00</lastmod>
	</sitemap>
	<sitemap>
		<loc>${baseUrl}/files/blog-sitemap.xml</loc>
		<lastmod>2022-02-16T14:18:50+06:00</lastmod>
	</sitemap>
</sitemapindex>`;

const Sitemap = () => {
    return ( <></> );
}


Sitemap.getInitialProps = async ({ res }) => {
    res.setHeader('Content-Type', 'text/xml');
    res.write(getSitemap());
    res.end();
};

export default Sitemap;

