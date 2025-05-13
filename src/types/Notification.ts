export interface Notification {
    _id: string;
    type: string;
    title: string;
    message?: string;
    recipient_id: string;
    metadata: object;
    is_read: boolean;
    is_done: boolean;
    created_at: string;   
}