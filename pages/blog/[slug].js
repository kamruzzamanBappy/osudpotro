import { makeStyles } from '@material-ui/core';
import { map, truncate } from 'lodash';
import moment from 'moment';
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Cookies from 'universal-cookie';
import allActions from "../../actions";
import fireApi from "../../api";
import MetaDecorator from '../../components/MetaDecorator';
import { RootImgUrl } from "../../constants/const";
import { LayoutProvider } from "../../context/layoutContext";
import { parseCookies } from '../../helpers/functions';
const cookies = new Cookies();

const useStyles = makeStyles(theme => ({
    root:{

    },
    bodyRoot:{
        '& h1':{
            margin:'5px 0 15px',
            borderBottom: '1px solid #c9c7c7',
            padding: '5px 0 15px',
            [theme.breakpoints.down('sm')]: {
                fontSize: 24,
            }
        }
    },
    sideBarRoot:{

    },
    featuredImg:{
        border: '2px solid #efefef',    
        borderRadius: '9px',
        margin:'15px 0 30px',
    },
    categories:{
        margin:0,
        padding:0,
        listStyle:'none',
        display:'flex',
        '& li':{
            '&:first-child':{
                marginLeft: 0
            },
            margin: 5,
            padding: '7px 10px',
            fontSize: 16,
            lineHeight: 1.5,
            textTransform: 'uppercase',
            backgroundColor: '#ececec',
            borderRadius: 2,
            fontWeight: 500,
            color: '#323232'
        }
    },
    description:{
        fontSize:14,
        lineHeight:1.3,
        paddingBottom:15,
        '& a':{
            color:'#005c68',
            marginBottom: 15,
            display: 'inline-block',
            [theme.breakpoints.down('sm')]: {
                fontSize: 14,
            }
        },
        '& h2,& h3':{
            fontSize: 21,
        }
    }
}))

const fetchdataFromServer = async (apiData, authData, dispatch) => {
    if (!apiData.name) return;
    const blogData = await fireApi
      .callApiWithToken(
        apiData.name,
        apiData.params,
        authData.token,
        authData._id,
        dispatch,
        'get'
      )
      .then((res) => {
        if (!res || !res.data ) return;
      
        return res.data
      });
  
    return blogData;
};

const stripHtml = (html) =>{
    let doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || "";
 }

const Blog = ({ blogData, seoObj, router, query }) => {
    const classes = useStyles();
    const dispatch = useDispatch()
    const [blog,setBlog] = useState(blogData || null)
    const currentUser = useSelector((state) => state.login.currentUser)
    const [alias, setAlias] = useState("")

    return ( <>
        {seoObj !== null && <MetaDecorator seo = {seoObj} /> }
        <LayoutProvider layout="Main" orderFromPhone="false" >
            <div className={`${classes.root} container inner-page-structure-area pt-3 pt-md-5`}>
                <div className={classes.bodyRoot}>
                    {
                        !!blogData ? 
                        <>
                            <ul className={classes.categories}>
                                {map(blogData.category_data, ({_id,category_name}) => <li key={_id}>{category_name}</li>)}
                            </ul>
                            <h1>{blogData.title}</h1>
                            <p>by <span className="auth">osudpotro</span> | {moment(blogData.created_at).format('MMM DD, YYYY HH:mm a')}</p>
                            <img src={`${RootImgUrl}${blogData.feature_img}`} alt={blogData.title}
                            className={`${classes.featuredImg} img-fluid`} />
                            
                            <div className={classes.description} dangerouslySetInnerHTML={{__html: decodeURIComponent(blogData.text)}} />
                        </> : <></>
                    }                        
                    </div>
                <aside className={classes.sideBarRoot}>
                
                </aside>
            </div>
        </LayoutProvider>
    </> );
}
 
Blog.getInitialProps = async ({ store, query,req }) => {
    const { slug } = query
    let hostUrl = ""
    if (typeof window !== 'undefined') {
        hostUrl = window.location.origin;
    }else{
        hostUrl = req.protocol + "://" + req.headers.host 
    }
    let currentUser = store.getState().login.currentUser
    const apiData = { name: `blog/get_blog_alias`, params: { blog_alias: slug } }
  
    const authData = {
        token: cookies.get("token"),
        _id: cookies.get("user_id"),
    }

    if(!!req){
        const cookieItems = parseCookies(req)
        if(!!cookieItems.token){
          authData.token = cookieItems.token
          if(cookieItems.user_type === 'guest_user') authData._id = 101
        }
    }

    if(authData.token === undefined){
        const user = await fireApi
        .callApi("users/guest_login")
        .then( async ({ data }) => {
          store.dispatch(allActions.loginActions.currentUserToStore({...data.data,userType:"guest_user"}))
          return data.data;
        })
        const { login } = store.getState()
        authData.token = login.currentUser.token
        authData._id = 101
    }
    let blogData = await fetchdataFromServer(apiData, authData, store.dispatch)
    const errorStatus = !!blogData && blogData.status ? false : true

    if(!blogData || errorStatus){
        return {errorStatus, blogData:null, seoObj:null, itemAlias: '' }
    }else{
        blogData = blogData.data
        const newTxt = blogData.seo_description || stripHtml(blogData.text).replace(/(\r\n|\n|\r)/gm, "")
        const seoDescription = truncate(newTxt,{length: 160,separator: /,? +/})
        const seoObj = {
            title: blogData.title,
            description: seoDescription,
            keywords: blogData.tags,
            og_url: `${hostUrl}/blog/${blogData.alias}`,
            og_imageUrl: `${RootImgUrl}${blogData.feature_img}`
        }
        return { blogData, seoObj, itemAlias: slug }
    }
};
export default Blog;
