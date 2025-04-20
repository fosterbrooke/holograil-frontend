import { fetchAPI } from '../utils/api';

export const getLicenseByUser = async (user_email: string, mode: string = 'current') => {
  try {
    return await fetchAPI(
      `/subscriptions/licenses?user_email=${user_email}&mode=${mode}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          accept: 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Error fetching available licenses', error);
  }
};
