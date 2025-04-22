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