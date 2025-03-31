import React from 'react';

const CheckoutSuccess: React.FC = () => {
    return <div className="flex flex-col items-center w-full p-12 gap-y-4">
        <h1 className="font-bold">Your payment was successful!</h1>
        <div>Check your email to get more details</div>
    </div>
}

export default CheckoutSuccess