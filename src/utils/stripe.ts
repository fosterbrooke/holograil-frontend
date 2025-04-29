import { fetchAPI } from './api';

export const pricingPlans = {
  onetime: 'price_1RBUZAJlIvt55eMlDhGBvT0b',
  year: 'price_1RBUYUJlIvt55eMltdp8wytu',
  month: 'price_1RBUXiJlIvt55eMlGGSZvrCu',
  day: 'price_1RBUXKJlIvt55eMlkkWohwFW',
};

interface LicensePurchaseItem {
  price_id: string;
  quantity: number;
}

interface ShippingAddress {
  name: string;
  email: string;
  address: string;
  city: string;
  state?: string;
  zip: string;
  country: string;
}

export interface PurchaseRequestBody {
  email: string;
  payment_method_id?: string;
  shipping_fee: number;
  shipping_info?: ShippingAddress;
  products: LicensePurchaseItem[];
}

async function handlePurchase(mode: string, data: PurchaseRequestBody) {
  try {
    const fetchURL = `/subscriptions/create-checkout-session/${mode}`;

    const session = await fetchAPI(fetchURL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify(data),
    });
    window.location.href = session.url; // Redirect to Stripe checkout
  } catch (error) {
    console.error('Error creating checkout session:', error);
  }
}

export default handlePurchase;
