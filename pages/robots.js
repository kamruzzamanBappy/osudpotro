const getRobots = () => `User-agent: *
Allow: /_next/static/
`;

const Sitemap = () => {
    return ( <></> );
}


Sitemap.getInitialProps = async ({ res }) => {
    res.setHeader('Content-Type', 'text/plain');
    res.write(getRobots());
    res.end();
};

export default Sitemap;