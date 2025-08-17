import { SET_BLOG_DATA} from './types'

const setBlogData = (blogData) => {
    return {
        type: SET_BLOG_DATA,
        payload: blogData
    }
}

export default { setBlogData }