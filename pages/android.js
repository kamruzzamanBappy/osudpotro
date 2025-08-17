const android = () => {
    return ( <></>);
}

android.getInitialProps = async ({res}) => {
    res.redirect('https://play.google.com/store/apps/details?id=com.osudpotro')
};
 
export default android;