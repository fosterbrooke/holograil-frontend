import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import RoundButton from '../../RoundButton';
import { getLicenseByUser } from '../../../services/license.service';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../redux/store';
import { User } from '../../../types/User';
import { License } from '../../../types/License';
import CopyComp from './CopyComp';
import Spinner from '../../Spinner';
import { setResourceTabActive, setResourceTabDisable } from '../../../redux/userSlice';

type ActiveTab = 'current' | 'past';

const SubscriptionTabs: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector(
    (state: RootState) => state.user.user
  ) as User | null;

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('current');
  const [subscriptionInfo, setSubScriptionInfo] = useState({
    current: [],
    past: [],
  });

  useEffect(() => {
    const fetchLicenses = async () => {
      if (user) {
        setIsLoading(true);

        const licenses = await getLicenseByUser(user.email);

        if (licenses.length > 0) {
          const nowtime = new Date();

          const newSubscriptionInfo = {
            current: licenses
              .filter(
                (license: License) => new Date(license.expire_date) > nowtime
              )
              .map((license: License) => ({
                device_number: license.device_number || 'Unknown Device',
                expire_date: new Date(license.expire_date),
                license_key: license.license_key,
              })),
            past: licenses
              .filter(
                (license: License) => new Date(license.expire_date) <= nowtime
              )
              .map((license: License) => ({
                device_number: license.device_number || 'Unknown Device',
                expire_date: new Date(license.expire_date),
                license_key: license.license_key,
              })),
          };

          dispatch(setResourceTabActive());
          setSubScriptionInfo(newSubscriptionInfo);
          
        } else {
          dispatch(setResourceTabDisable());
          setSubScriptionInfo({current: [], past: []});
        }
        setIsLoading(false);
      }
    };

    fetchLicenses();
  }, [user]);

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
  };

  const handleSubscribe = () => {
    navigate('/accounts/plans');
  };

  const currentData = subscriptionInfo[activeTab];

  return (
    <div className="mt-[25px]">
      {/* Tab Navigation */}
      <div className="w-full flex space-x-[80px]">
        <div className="flex w-full lg:max-w-[521px] flex-grow flex-shrink-1">
          {/* Your Subscriptions */}
          <div className="w-full">
            <div className="flex justify-between items-center w-full">
              <div className="font-semibold lg:text-[24px] text-[16px] text-primary lg:mt-[64px] mt-[15px] mb-[15px]">
                Your Subscriptions
              </div>
              <RoundButton
                text="+Add Subscription"
                className="rounded-full lg:hidden text-[12px] text-[10px] sm:px-[10px] px-2 py-[4px] h-[70%]"
                onClick={handleSubscribe}
              />
            </div>
            <div className="lg:m-0 mt-[12px]">
              <button onClick={() => handleTabChange('current')}>
                <div
                  className={`font-bold sm:text-[20px] text-[12px] ${activeTab === 'current' ? 'text-primary' : 'text-custom-gray2'}`}
                >
                  Current
                </div>
                <div
                  className={`sm:w-[130px] w-[80px] h-[2px] rounded-t-[2px] ${activeTab === 'current' ? 'bg-primary' : 'bg-custom-white'} sm:mt-[24px] mt-[8px]`}
                />
              </button>
              <button
                onClick={() => handleTabChange('past')}
                className="ml-[10px]"
              >
                <div
                  className={`font-bold sm:text-[20px] text-[12px] ${activeTab === 'past' ? 'text-primary' : 'text-custom-gray2'}`}
                >
                  Past
                </div>
                <div
                  className={`sm:w-[130px] w-[80px] h-[2px] rounded-t-[2px] ${activeTab === 'past' ? 'bg-primary' : 'bg-custom-white'} sm:mt-[24px] mt-[8px]`}
                />
              </button>
              <div className="bg-custom-white sm:w-[542px] h-[2px] mt-[-2px]" />
            </div>
            {isLoading && (
              <div className="sm:mt-[100px] mt-8 lg:w-[542px] w-full justify-center">
                <Spinner loading={isLoading} size="md" />
              </div>
            )}
            {!isLoading && currentData.length > 0 && (
              <div className="w-full">
                <div className="sm:mt-[31px] mt-4 lg:w-[542px] w-full">
                  {currentData.map((license: License, index) => (
                    <div key={index}>
                      <div
                        className={`flex items-center justify-between space-x-[15px] sm:text-[16px] text-[9px] rounded-[10px] text-[14px] sm:py-[23px] py-2 sm:px-[28px] px-4 ${activeTab === 'current' ? 'text-black' : 'text-black-50'} ${index % 2 == 0 ? 'bg-gray-300' : 'bg-custom-white'}`}
                      >
                        <img
                          src="/accounts/overview/airplay.svg"
                          className={`${activeTab === 'current' ? '' : 'grayscale'} sm:scale-100 scale-50`}
                        />
                        <div>
                          <div>{license.device_number}</div>
                          <div>
                            {activeTab === 'current' ? 'Expiry: ' : 'Expired: '}
                            {license.expire_date.toLocaleDateString()}
                          </div>
                        </div>
                        <div className="flex items-center">
                          LICENSE KEY: {license.license_key.slice(0, 5)}...
                          <CopyComp license={license.license_key} index={0} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {!isLoading && currentData.length === 0 && (
              <div className="flex flex-col items-center justify-center mt-[100px] mx-[10%]">
                <img src="/accounts/overview/no_data.png" />
                <div className="mt-[22px] max-w-[610px] text-center text-custom-gray2 sm:text-[20px] text-[12px]">
                  Currently you don’t have any subscriptions linked to your
                  account. Get started on a plan today!
                </div>
                <RoundButton
                  text="Subscribe Now"
                  className="mt-[44px] rounded-[10px] max-w-[282px] w-full"
                  onClick={handleSubscribe}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionTabs;
