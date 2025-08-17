import dynamic from 'next/dynamic';
import { useSelector } from "react-redux";
import allActions from "../../actions";
import MetaDecorator from '../../components/MetaDecorator';
import { RootImgUrl } from "../../constants/const";
import { LayoutProvider } from "../../context/layoutContext";
import handleBlogData from "../../logicals/handleBlogData";
const BlogList = dynamic(() => import('../../components/Blogs'));


const { blogActions } = allActions

const Blogs = ({blogData}) => {

    blogData = useSelector((state) => state.blog.blogData)

    const seoData = {
        title: "Online Pharmacy | Buy Medicine Online In Bangladeshs | osudpotro",
        description: "Online Medicine orders: You can order medicines online with osudpotro and they will be delivered to you within 2-5 hours in Dhaka Cities",
        keywords: "pharmacy, online pharmacy, ordering medicines online",
        og_url: "/",
        og_imageUrl: `${RootImgUrl}carousal/online-pharmacy-dhaka-bangladesh-1617686212391.webp`
    }

    return (
        <>
            <MetaDecorator seo = {seoData} /> 
            <LayoutProvider layout="Main" orderFromPhone="false">
                <div className="container inner-page-structure-area blog-page pt-3 pt-md-5">
                    <div className="list-cont">
                        <div className="page-titile">
                            <h3 className="prod-listing-heading mb-2">Blogs</h3>
                            <div className="prod-list-description"></div>
                        </div>
                        <div className="all-prod-list-cont grid-list">
                            {blogData && blogData.length>0 && <BlogList data={blogData} />}
                        </div>
                    </div>
                </div>
            </LayoutProvider>
        </>
    )
}
    

Blogs.getInitialProps = async ({ store }) => {
    const blogApiData = {
        blogActions,
        dispatch: store.dispatch,
      };
      await handleBlogData.fetchBlogData(blogApiData)
    
      const { blog } = store.getState()
      return { blogData: blog.blogData }
};

export default Blogs;