
import BlogItem from './BlogItem'

import {map} from 'lodash'
const Blogs = ({data}) => {
    return ( 
        map(data, (blog,key) => <BlogItem key={`blg_${key}`} data={blog} />)
    );
}
 
export default Blogs;