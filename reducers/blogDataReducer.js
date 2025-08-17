import {
    SET_BLOG_DATA,
} from '../actions/types'

const defaultState = {
    blogData: []
}

const blog = (state = defaultState, action) => {
    switch (action.type) {
        case SET_BLOG_DATA:
            return { ...state, blogData: action.payload }
        default:
            return state
    }
}

export default blog