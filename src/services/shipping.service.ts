import { CartItem } from '../types/Cart';
import { fetchAPI } from '../utils/api';
import countries from 'i18n-iso-countries';
import en from 'i18n-iso-countries/langs/en.json';
countries.registerLocale(en);

export const getShippingFee = async (
    zip: string, 
    countryName: string, 
    cart_items: CartItem[]
): Promise<{ fee: number }> => {
    try {
        const countryCode = countries.getAlpha2Code(countryName, 'en');

        return await fetchAPI('/shipping/rates', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                accept: 'application/json',
            },
            body: JSON.stringify({
                recipient: {
                    "postalCode": zip,
                    "countryCode": countryCode,
                },
                products: cart_items
                    .filter(item => item.key !== undefined)
                    .map(item => {
                        return {
                            name: item.key,
                            quantity: Number(item.quantity),
                        }
                    }),
            }),
        });
    } catch (error) {
        console.error('Error fetching shipping fee', error);
        return { fee: 0 }
    }
};
