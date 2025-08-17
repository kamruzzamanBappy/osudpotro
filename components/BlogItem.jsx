
import { makeStyles } from '@material-ui/core'
import { map } from 'lodash'
import moment from 'moment'
import { useRouter } from 'next/router'
import { RootImgUrl } from "../constants/const"
import Blink from './Blink'

const useStyles = makeStyles(theme => ({
    root:{
        '& .component-produ-cont':{
            display:'block',
            height: `425px !important`,
            [theme.breakpoints.down('sm')]: {
                height: '366px !important',
                borderRadius: 10
            }
        },
        '& h4':{
            color: 'rgba(0, 94, 106, 1)',
            display: '-webkit-box',
            '-webkit-line-clamp': 2,
            '-webkit-box-orient': 'vertical',
            overflow: 'hidden',
            [theme.breakpoints.down('sm')]: {
                fontSize: '16px',
                marginBottom: '5px'
            }
        },
        '& .post-meta':{
            marginBottom: 15,
            fontSize: 13,
            lineHeight: 1.2,
            display: 'block',
            '& .highlight':{
                color: 'rgb(0 94 106 / 85%)',
                textDecoration: 'underline'
            },
            '& .post-date':{
                fontWeight: 500
            },
            [theme.breakpoints.down('sm')]: {
                marginBottom: 5
            }
        }
    },
    featuredImage:{
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        height: 185,
        margin: '-22px -15px',
        width: 'calc(100% + 30px)',
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
        backgroundPosition: 'center',
        [theme.breakpoints.down('sm')]: {
            width: 'calc(100% + 8px)',
            height: '150px',
            margin: `-4px -4px`,
            borderRadius: 10,
            borderBottomLeftRadius: 0,
            borderBottomRightRadius: 0,

        }
    },
    categories:{
        margin: '35px 0 5px',
        padding: 0,
        listStyle: 'none',
        display:'flex',
        '& li':{
            '&:first-child':{
                marginLeft: 0
            },
            margin: 5,
            padding: '4px 7px',
            fontSize: 12,
            lineHeight: 1.2,
            textTransform: 'uppercase',
            backgroundColor: '#ececec',
            borderRadius: 2,
            fontWeight: 500,
            color: '#323232'
        },
        [theme.breakpoints.down('sm')]: {
            margin: '5px 0 5px',
        }
    },
    truncate: {
        width: '100%',
        height: 50,
        display: '-webkit-box',
        '-webkit-line-clamp': 3,
        '-webkit-box-orient': 'vertical',
        overflow: 'hidden',
        marginBottom:5,
        [theme.breakpoints.down('sm')]: {
            height: 59,
            fontSize: 12,
        }
    },
    footerLink:{
        padding: '5px 0',
        color: '#005e6a',
        fontWeight: 500,
        width: 100,
        [theme.breakpoints.down('sm')]: {
            fontSize:12,
        }
    },
    title:{
        padding:0,
        color:'#000'
    }
}))

const BlogItem = ({data}) => {
    const router = useRouter()
    const classes = useStyles();
    const {category_data, title, feature_img, seo_description, alias, created_at} = data

    return ( 
        <div className={`${classes.root} single-prod-cont`}>
            <div className="component-produ-cont" >
                <div className={`${classes.featuredImage} img-placeholder`} style={{
                    backgroundImage:`url(${RootImgUrl}${feature_img})`,
                }}></div>
                <ul className={classes.categories}>
                    { map(category_data, category =><li key={category._id}>{category.category_name}</li>) }
                </ul>
                <h4 title={title}>
                    <Blink to = {`/blog/${alias}`} className={`${classes.title}`}>
                        {title}
                    </Blink>
                </h4>
                <span className="post-meta">by &nbsp;
                    <span className="highlight">osudpotro</span>,  
                    <span className="post-date"> {moment(created_at).format('MMM DD, YYYY, HH:MM A')} </span>
                </span>
                <p className={classes.truncate}>{seo_description}</p>
                <Blink to = {`/blog/${alias}`} className={classes.footerLink}>
                    Read More  
                </Blink>
            </div>
        </div>
     );
}
 
export default BlogItem;