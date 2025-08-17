import { ORDER_STATUS } from "../constants/const";

export const getOrderStatus = (status) => {
  let stat = ORDER_STATUS.filter((i) => i.status_value === status);
  return stat[0].status_name;
};
export const getIsShowCasingStatus = (order_data) => {
  if(!!order_data && order_data.length>0){
    let isShowcasing =  order_data.filter((i) => i.is_showcasing === 1);
    return isShowcasing.length>0;
  }
  return false;
};