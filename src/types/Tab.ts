export enum AdminDashboardTabStatus {
    REPORT = 'REPORT',
    ANALYTICS = 'ANALYTICS',
    USERS = 'USERS',
    LICENSES = 'LICENSES',
    INVOICES = 'INVOICES',
    ORDERS = 'ORDERS',
}

export interface TabItem {
    label: string;
    path: string;
    value: string;
}