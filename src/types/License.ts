export interface License {
  license_key: string;
  create_date: Date;
  expire_date: Date;
  device_number: string;
}

export enum LicenseTabStatus {
  CURRENT='CURRENT',
  PAST='PAST',
}

export interface AdminLicenseData {
  _id: string;
  license_key: string;
  create_date: string;
  expire_date: string;
  device_number: string;
  email: string;
  is_expired: boolean;
  status: 'Expired' | 'Active';
}