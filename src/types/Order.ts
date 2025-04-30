export interface ShippingAddress {
    name: string;
    email: string;
    address: string;
    city: string;
    state: string;
    zip: string;
    country: string;
}

export interface OrderProduct {
    name: string;
    quantity: number;
}

export interface Order {
    _id: string;
    email: string;
    status: string;
    shipping_info: ShippingAddress;
    created_at: string;
    invoice_url: string;
    track_num: string;
    products: OrderProduct[];
}

export interface UpdateOrderStatusBody {
    status: string;
    track_num: string;
}