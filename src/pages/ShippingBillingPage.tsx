import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import countries from 'i18n-iso-countries';
import enLocale from 'i18n-iso-countries/langs/en.json';

countries.registerLocale(enLocale); // You must register the locale before using it

import ProductItem from '../components/accounts/products/ProductItem';
import RoundButton from '../components/RoundButton';
import { getAllItemsLicense, removeItem, setShippingFee } from '../redux/cartSlice';
import { CartItem } from '../types/Cart';
import { RootState } from '../redux/store';
import handlePurchase, { PurchaseRequestBody } from '../utils/stripe';
import { useTermsModal } from '../components/terms-and-conditions/TermsModalContext';
import TermsCheckModal from '../components/terms-and-conditions/TermsCheckModal';
import { getShippingFee } from '../services/shipping.service';
import Spinner from '../components/Spinner';
import ShippingSelect from '../components/shipping/Select';

interface BillingInfoItemProps {
  label: string;
  value: string;
  readOnly?: boolean;
  className?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const BillingInfoItem: React.FC<BillingInfoItemProps> = ({
  label,
  value,
  className,
  readOnly,
  onChange,
}) => {
  return (
    <div
      className={`sm:py-[18px] py-2 flex items-center sm:px-[32px] px-[24px] space-x-[24px] ${className}`}
    >
      <label
        htmlFor={label.toLowerCase()}
        className="sm:w-[120px] w-[60px] sm:text-[24px] text-[12px] font-semibold text-right"
      >
        {label}
      </label>
      <input
        type="text"
        id={label.toLowerCase()}
        value={value}
        onChange={onChange}
        className="bg-transparent sm:text-[24px] text-[12px] rounded-[10px] font-semibold p-2 w-[50%]"
        placeholder={label}
        readOnly={readOnly}
      />
    </div>
  );
};

const countryList = Object.values(countries.getNames('en', { select: 'official' }));

const ShippingBillingPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    items: cart_items,
    totalCartPrice,
    shipping_fee,
    totalPrice,
  } = useSelector((state: RootState) => state.cart);
  const { user } = useSelector((state: RootState) => state.user);
  const isAllCartItemsLicense = useSelector(getAllItemsLicense);

  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [city, setCity] = useState<string>('');
  const [state, setState] = useState<string>('');
  const [zip, setZip] = useState<string>('');
  const [country, setCountry] = useState<string>('');

  const { openTermsModal } = useTermsModal();

  const handleRemove = (id: number) => {
    dispatch(removeItem(id));
  };

  const validateForm = () => {
    if (
      !name ||
      !email ||
      !address ||
      !city ||
      !state ||
      !zip ||
      !country ||
      shipping_fee <= 0
    ) {
      return false;
    }
    return true;
  };

  const handleConfirmTerm = async () => {
    if (user) {
      try {
        const body: PurchaseRequestBody = {
          email: user.email,
          shipping_fee: shipping_fee,
          products: cart_items.map(item => ({
            price_id: item.stripe_price_id,
            quantity: item.quantity,
          })),
        }

        if (!isAllCartItemsLicense) {
          body.shipping_info = {
            name, email, address, city, state, zip, country,
          };
        }

        await handlePurchase('one-payment', body);
      } catch (err) {
        console.error('Error processing payment:', err);
        alert('An error occurred. Please try again.');
      }
    } else {
      navigate('/signin');
    }
  }

  const handleCheckout = async (
    e: React.FormEvent<HTMLFormElement> | React.MouseEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();

    if (!isAllCartItemsLicense && !validateForm()) {
      alert('Complete the form');
    }
    else {
      openTermsModal();
    }
  };

  useEffect(() => {
    // If either value is empty, skip
    if (isAllCartItemsLicense) {
      dispatch(setShippingFee(0));
    } else {
      if (!zip || !country) return;

      const delayDebounce = setTimeout(async () => {
        const { fee } = await getShippingFee(zip, country, cart_items);
        dispatch(setShippingFee(fee));
      }, 800);

      // Cancel the timeout if user types again
      return () => clearTimeout(delayDebounce);
    }
  }, [zip, country, cart_items]);

  return (
    <div className="flex justify-center w-screen">
      <div className="sm:bg-custom-white bg-white max-w-[1440px] w-full flex items-center flex-col">
        <img
          src="/big_logo.png"
          className="hidden lg:flex my-16 w-[348px] h-[60px]"
        />
        <div className="w-full flex sm:space-x-[48px] lg:flex-row flex-col px-[8%] mb-12 mt-4">
          {
            !isAllCartItemsLicense &&
            <div className="w-full lg:w-[70%] rounded-[10px] lg:px-0">
              <div className="font-bold sm:text-[20px] text-[16px] text-black">
                SHIPPING & BILLING INFORMATION
              </div>
              <div className="w-full mt-[24px] bg-white rounded-[10px] shadow-custom-multiple">
                <BillingInfoItem
                  label="Name"
                  value={name}
                  readOnly={isAllCartItemsLicense}
                  onChange={(e) => setName(e.target.value)}
                />
                <hr className=" border-custom-white border" />
                <BillingInfoItem
                  label="Email"
                  value={email}
                  readOnly={isAllCartItemsLicense}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <hr className=" border-custom-white border" />
                <BillingInfoItem
                  label="Address"
                  value={address}
                  readOnly={isAllCartItemsLicense}
                  onChange={(e) => setAddress(e.target.value)}
                />
                <hr className=" border-custom-white border" />
                <BillingInfoItem
                  label="City"
                  value={city}
                  readOnly={isAllCartItemsLicense}
                  onChange={(e) => setCity(e.target.value)}
                />
                <hr className="border-custom-white border" />
                <div className="w-full flex items-center">
                  <BillingInfoItem
                    className="pr-0 w-2/3"
                    label="State"
                    value={state}
                    readOnly={isAllCartItemsLicense}
                    onChange={(e) => setState(e.target.value)}
                  />
                  <div
                    className={`py-[18px] flex items-center sm:px-[32px] sm:pr-6 space-x-[24px]`}
                  >
                    <label
                      htmlFor="zip"
                      className="max-w-[60px] sm:text-[24px] text-[12px] font-semibold text-right"
                    >
                      Zip
                    </label>
                    <input
                      type="text"
                      id={zip.toLowerCase()}
                      value={zip}
                      onChange={(e) => setZip(e.target.value)}
                      className="bg-transparent sm:text-[24px] text-[12px] rounded-[10px] font-semibold p-2 sm:max-w-[100px] max-w-[70px]"
                      placeholder="zip"
                      readOnly={isAllCartItemsLicense}
                    />
                  </div>
                </div>
                <hr className=" border-custom-white border" />
                <div
                  className={`sm:py-[18px] py-2 flex items-center sm:px-[32px] px-[24px] space-x-[24px]`}
                >
                  <label
                    htmlFor="Country"
                    className="sm:w-[120px] w-[60px] sm:text-[24px] text-[12px] font-semibold text-right"
                  >
                    Country
                  </label>
                  <ShippingSelect
                    value={country}
                    data={countryList}
                    onChange={(e) => setCountry(e.target.value)}
                  />
                </div>
              </div>
            </div>
          }
          <div className="sm:mt-[54px] mt-16 flex flex-col flex-grow flex-shrink-1">
            <div className="w-full flex-grow flex-shrink-1 rounded-[10px] flex flex-col sm:space-y-6 space-y-2 bg-white shadow-custom-multiple py-8 px-[21px] items-center mb-16">
              <div className={`max-w-[420px] w-full flex justify-between font-bold ${!isAllCartItemsLicense ? "" : "px-8"}`}>
                <div className="text-start text-primary font-bold sm:text-[30px] text-[16px]">
                  Items
                </div>
                <button
                  className="flex items-center gap-x-2"
                  onClick={() => history.back()}
                >
                  <img width="16" height="16" src="https://img.icons8.com/?size=100&id=11511&format=png&color=000000" />
                  <span className="text-[16px]">Back</span>
                </button>
              </div>
              <hr className="max-w-[420px] w-full flex-shrink-1 text-primary" />
              <div className="max-w-[420px] w-full flex flex-col sm:space-y-6 space-y-2">
                {cart_items &&
                  cart_items.length > 0 &&
                  cart_items.map((product: CartItem, index: number) => (
                    <ProductItem
                      key={index}
                      icon={product.icon}
                      quantity={product.quantity}
                      name={product.name}
                      price={product.price}
                      onRemove={() => handleRemove(product.product_id)}
                    />
                  ))}
              </div>
              <hr className="max-w-[420px] w-full flex-shrink-1 text-primary" />
              <div className="max-w-[420px] w-full flex justify-between items-center sm:text-[20px] text-[12px] text-[#404040] p-2">
                <div>Subtotal</div>
                <div className="font-bold text-black">
                  ${totalCartPrice.toFixed(2)}
                </div>
              </div>
              <div className="max-w-[420px] w-full flex justify-between items-center sm:text-[20px] text-[12px] text-[#404040] p-2">
                <div>Shipping Fee</div>
                {
                  (isAllCartItemsLicense && shipping_fee === 0 ||
                    !isAllCartItemsLicense && shipping_fee > 0) ?
                    <div className="font-bold text-black">
                      ${shipping_fee.toFixed(2)}
                    </div>
                    : <Spinner />
                }

              </div>
              <hr className="max-w-[420px] w-full flex-shrink-1 text-primary" />
              <div className="max-w-[420px] w-full flex justify-between items-center font-bold sm:text-[24px] text-[12px] p-2 text-black">
                <div>Total</div>
                {
                  (isAllCartItemsLicense && shipping_fee === 0 ||
                    !isAllCartItemsLicense && shipping_fee > 0) ?
                    <div>${totalPrice.toFixed(2)}</div> : <Spinner />
                }

              </div>
              <div className="flex max-w-[420px] w-full px-[16px] pt-[17px]">
                <RoundButton
                  text="Checkout"
                  className="w-full rounded-[10px]"
                  onClick={handleCheckout}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <TermsCheckModal onConfirm={handleConfirmTerm} />
    </div>
  );
};

export default ShippingBillingPage;
