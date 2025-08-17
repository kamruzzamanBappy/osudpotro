import { makeStyles } from '@material-ui/core';
import { useRouter } from 'next/router';
import { useEffect } from "react";
import { Button } from 'react-bootstrap';
import MetaDecorator from "../components/MetaDecorator";
import { assetRootUrl } from "../constants/const";
import { LayoutProvider } from "../context/layoutContext";

const useStyle = makeStyles(theme => ({
    bgroot:{
        backgroundColor:'#C7EAFF',
        [theme.breakpoints.down('sm')]: {
          backgroundSize:'320px 243px',
          marginTop: '-20px !important'
        },
    },
    bgImgroot:{
        backgroundImage:`url('${assetRootUrl}not-found-banner.webp')`,
        backgroundSize:'820px 624px',
        backgroundRepeat:'no-repeat',
        backgroundPosition:'right center',
        height:'85vh',
        [theme.breakpoints.down('sm')]: {
          backgroundSize:'320px 243px',
          backgroundPosition: 'left bottom'
        },
    },
    heading:{
        fontSize: 84,
        color: '#156258',
        marginTop: 'calc(50% - 50px)',
        marginBottom: 15,
        [theme.breakpoints.down('sm')]: {
          marginTop: '10%',
          fontSize: 64,
        },
    },
    subheading:{
      fontSize: '2.25rem',
    },
    btn:{
      marginTop: 25,
      minWidth: 165,
      height: 60,
      fontSize: 16,
      color: '#fff',
      '&:hover':{
        color: '#fff !important',
      },
      [theme.breakpoints.down('sm')]: {
        marginTop: 20,
        minWidth: 145,
        height: 50,
        fontSize: 14,
      },
    }
}))

const NotFound = () => {
  const router = useRouter()
  const classes = useStyle()

  const seoData = {
    title:`Error 404 not found - osudpotro`,
    description:`Which page you are looking for in not exist in osudpotro`,
    keywords: `404, Error, not found, osudpotro`,
    og_url:`/not-found`,
  }

  useEffect(() => {
	window.scrollTo(0, 0);
  }, []);


  return (
    <>
      <MetaDecorator seo = {seoData} />
        <LayoutProvider layout="Blank">
          <div className={`${classes.bgroot} container-fluid m-0 p-0`}>
              <div className={classes.bgImgroot}>
                <div className="container">
                    <div className="row">
                        <div className="col-sm">
                            <h1 className={classes.heading}>Error 404</h1>
                            <h4 className={classes.subheading}>Page Not Found</h4>
                            <p>The page you requested could not be found</p>
                            <div className="seo-onpageContent container" hidden>
                                <p>Oops! What you are looking for  medicines or pages could not be found in our site. 
                                  Please feel free to search, go to our homepage or medicine page to find what you need to find</p>
                            </div>
                            <Button variant="primay" onClick={()=>router.push('/','/')}
                            className={`${classes.btn} btn-theme`}>Back to Home</Button>
                        </div>
                        <div className="col-sm">
                        </div>
                    </div>
                </div>
              </div>
                
          </div>
        </LayoutProvider>
    </>
  );
};

export default NotFound;
