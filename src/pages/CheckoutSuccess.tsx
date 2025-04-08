import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setCartItems } from '../redux/cartSlice';

const CheckoutSuccess: React.FC = () => {
    const dispatch = useDispatch();

    useEffect(() => {
        localStorage.removeItem("cart_items");
        dispatch(setCartItems([]));
    }, [])

    return <div className="flex flex-col items-center w-full p-12 gap-y-4">
        <h1 className="font-bold">Your payment was successful!</h1>
        <div>Check your email to get more details</div>
    </div>
}

export default CheckoutSuccess