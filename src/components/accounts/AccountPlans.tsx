import React from 'react';
import PurchasePlansComp from './plans/PurchasePlansComp';
import { pricingPlans } from '../../utils/stripe';

const AccountPlans: React.FC = () => {
  const subscriptions = [
    {
      id: 0,
      title: 'Daily License',
      price: 40,
      period: 'Daily',
      content: 'Unlimited 24hr access for one device',
      options: [],
    },
    {
      id: 1,
      title: 'Monthly License',
      price: 150,
      period: 'Monthly',
      content: 'Unlimited 30 days access for one device',
      options: [],
    },
    {
      id: 2,
      title: 'Yearly License',
      price: 1500,
      period: 'Yearly',
      content: 'Unlimited 365 days access for one device',
      options: [],
    },
    {
      id: 3,
      title: 'One Time Setup',
      price: 990,
      period: 'one time setup',
      content: '',
      options: [
        'Comprehensive training manual',
        '1-hour online meeting',
        'A Roller',
        '500 sheets',
        'App download',
        '3-month license key for 1 device',
        'Custom border file',
      ],
    },
  ];

  return (
    <div className="flex flex-col space-y-[44px] sm:mt-[93px]">
      {subscriptions.map((item, index) => (
        <PurchasePlansComp
          key={index}
          productId={10 + item.id}
          title={item.title}
          content={item.content}
          period={item.period}
          price={item.price}
          options={item.options}
          className=""
        />
      ))}
    </div>
  );
};

export default AccountPlans;
