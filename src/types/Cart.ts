export interface Product {
  id: number;
  icon: string;
  name: string;
  key?: string;
  description: string;
  price: number;
  stripe_price_id: string;
}

export interface CartItem {
  product_id: number;
  price: number;
  quantity: number;
  icon: string;
  name: string;
  key?: string;
  description: string;
  stripe_price_id: string;
}
