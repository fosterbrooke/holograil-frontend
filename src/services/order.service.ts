import { UpdateOrderStatusBody } from '../types/Order';
import { fetchAPI } from '../utils/api';

export const getAllOrders = async () => {
  try {
    return await fetchAPI(
      `/order/admin/all`,
      {
        method: 'GET',
      }
    );
  } catch (error) {
    console.error('Error fetching available invoice', error);
  }
};

export const setOrderStatus = async (order_id: string, data: UpdateOrderStatusBody) => {
  try {
    return await fetchAPI(
      `/order/${order_id}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          accept: 'application/json',
        },
        body: JSON.stringify(data),
      }
    );
  } catch (error) {
    console.error('Error fetching available invoice', error);
  }
}