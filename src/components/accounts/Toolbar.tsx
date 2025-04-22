import React, { useEffect, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import Avatar from './Avatar';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { hideHeader } from '../../redux/userSlice';
import { getCartItemsCount } from '../../redux/cartSlice';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell, faCartShopping } from '@fortawesome/free-solid-svg-icons';

const Toolbar: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const dispatch = useDispatch();

  const totalCount = useSelector(getCartItemsCount);

  const [isLargeScreen, setIsLargeScreen] = useState(window.innerWidth >= 1024);

  useEffect(() => {
    const handleResize = () => {
      setIsLargeScreen(window.innerWidth >= 1024); // Update state based on window width
    };

    window.addEventListener('resize', handleResize);

    // Cleanup listener on unmount
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="flex text-custom-gray2">
      {/* <div className="flex w-full">
        {(isLargeScreen ||
          (!isLargeScreen && pathname.startsWith('/accounts/overview'))) && (
            <div className="flex w-full lg:max-w-[450px] h-[45px] items-center flex-grow flex-shrink-0 bg-custom-white rounded-[10px] py-[13px]">
              <FaSearch size={16} className="mx-[16px]" />
              <input
                type="text"
                placeholder="Search"
                className="flex-grow outline-none border-none bg-transparent text-[16px] font-bold" // Styling for input
              />
            </div>
          )}
        {/* <div className="flex max-w-[230px] h-[45px] items-center flex-grow flex-shrink-0 bg-custom-white rounded-[10px] py-[13px] ml-[38px]">
          <FaRegCalendarMinus size={18} className="mx-[16px]" />
        </div> }
      </div> */}
      <div className="flex items-center ml-[55px]">
        <ul className={`flex mr-[40px] gap-x-2 text-[20px] ${isLargeScreen ? '' : 'text-white'}`}>
          <li className="relative cursor-pointer w-8 h-8 flex justify-center items-center">
            <FontAwesomeIcon 
              icon={faCartShopping}
              onClick={() => {
                dispatch(hideHeader());
                navigate('/shipping');
              }}
            />
            {totalCount ? <div className="absolute inline-flex items-center justify-center w-6 h-6 text-xs font-bold text-white bg-red-500 border-2 border-white rounded-full -top-2 -end-2 dark:border-gray-900">{totalCount}</div> : null}
          </li>
          <li className='w-8 h-8 flex items-center justify-center'>
            <FontAwesomeIcon icon={faBell} className={`text-[20px] ${isLargeScreen ? '' : 'text-white'}`} />
          </li>
        </ul>
        <Avatar />
      </div>
    </div>
  );
};

export default Toolbar;
