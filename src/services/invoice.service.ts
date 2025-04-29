import { fetchAPI } from '../utils/api';

export const getInvoicesByUser = async (user_id: string) => {
  try {
    return await fetchAPI(
      `/invoice/${user_id}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          accept: 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Error fetching available invoice', error);
  }
};

export const getAllInvoices = async () => {
  try {
    return await fetchAPI(
      `/invoice/admin/all`,
      {
        method: 'GET',
      }
    );
  } catch (error) {
    console.error('Error fetching available invoice', error);
  }
};
