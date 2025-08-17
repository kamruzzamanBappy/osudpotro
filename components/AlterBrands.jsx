import { makeStyles } from '@material-ui/core';
import dynamic from 'next/dynamic';
const AlterSlider = dynamic(() => import('./AlterSlider'));
const useStyle = makeStyles(theme => ({
    root:{
        margin: '30px 0',
        '& .swiper-wrapper':{
            '& .nav-link':{
                '&:first-child':{
                    marginLeft: 0
                }
            }
        }
    },
    sectionHeader:{
        '& h3':{
            marginBottom: 0,
            [theme.breakpoints.down('sm')]: {
                fontSize:18,
            },
        },
        '& p':{
            fontSize: 18,
            lineHeight: '21px',
            marginBottom: 20,
            [theme.breakpoints.down('sm')]: {
                fontSize:16,
                lineHeight: '18px',
            },
        }
    }
}))


const AltBrands = ({title, alters,isRelated,showTitle}) => {
    const headTitle = !isRelated  ? 'Recommended products for you' : 'Alternative brands for';
    const classes = useStyle()
    return ( 
        <div className={classes.root}>
            <div className={classes.sectionHeader}>
                <h3>{showTitle ? headTitle : ''}</h3>
                <p>{isRelated && title} </p>
            </div>
            <AlterSlider alters={alters} />
        </div>
    );
}
 
export default AltBrands;