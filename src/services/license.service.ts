import { LicenseTabStatus } from '../types/License';
import { fetchAPI } from '../utils/api';

export const getLicenseByUser = async (user_email: string, mode: string = LicenseTabStatus.CURRENT) => {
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


export const revokeLicense = async (license_id: string) => {
  try {
    return await fetchAPI(
      `/subscriptions/licenses`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          accept: 'application/json',
        },
        body: JSON.stringify({
          license_id,
          mode: 'revoke'
        })
      }
    );
  } catch (error) {
    console.error('Error revoking licenses', error);
  }
}

export const generateLicense = async (email: string, mode: string) => {
  console.log(email, mode);
  try {
    return await fetchAPI(
      `/subscriptions/licenses`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          accept: 'application/json',
        },
        body: JSON.stringify({
          email, mode
        })
      }
    );
  } catch (error) {
    console.error('Error creating licenses', error);
  }
}