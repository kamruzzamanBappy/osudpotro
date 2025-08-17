import fireApi from '../api';

const fetchBlogData = async ({ blogActions, dispatch }) => {
	return await fireApi.callGetApi('blog/get_all', {}).then( async (res) => {
		if (!res || !res.data) return;
		await dispatch(blogActions.setBlogData(res.data.data));
		return await res.data.data;
	});
};


export default { fetchBlogData };
