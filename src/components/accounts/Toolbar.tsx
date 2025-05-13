import React, { useEffect, useState } from 'react';
import Avatar from './Avatar';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { hideHeader } from '../../redux/userSlice';
import { getCartItemsCount } from '../../redux/cartSlice';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell, faCartShopping } from '@fortawesome/free-solid-svg-icons';
import { RootState } from '../../redux/store';
import { getNotificationById, getNotificationForAdmin } from '../../services/notification.service';
import { setNotifications, selectUnreadCount } from '../../redux/notificationSlice';

const Toolbar: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const totalCount = useSelector(getCartItemsCount);
  const user = useSelector((state: RootState) => state.user.user);
  const unreadCount = useSelector(selectUnreadCount);

  const [isLargeScreen, setIsLargeScreen] = useState(window.innerWidth >= 1024);

  useEffect(() => {
    const fetchNotifications = async () => {
      if (user?.id) {
        try {
          const data = user.role === 'user'
            ? await getNotificationById(user.id)
            : await getNotificationForAdmin();

          dispatch(setNotifications(data));
        } catch (error) {
          console.error('Failed to fetch notifications:', error);
        }
      }
    };

    fetchNotifications();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsLargeScreen(window.innerWidth >= 1024);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="flex text-custom-gray2">
      <div className="flex items-center ml-[55px]">
        <ul className={`flex mr-[40px] gap-x-2 text-[20px] ${isLargeScreen ? '' : 'text-white'}`}>
          {/* Cart Icon */}
          <li className="relative cursor-pointer w-8 h-8 flex justify-center items-center">
            <FontAwesomeIcon
              icon={faCartShopping}
              onClick={() => {
                dispatch(hideHeader());
                navigate('/shipping');
              }}
            />
            {totalCount > 0 && (
              <div className="absolute top-0 right-0 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center -mt-1 -mr-1">
                {totalCount}
              </div>
            )}
          </li>

          {/* Notification Bell Icon */}
          <li className="relative w-8 h-8 flex items-center justify-center cursor-pointer">
            <FontAwesomeIcon
              icon={faBell}
              className={`text-[20px] ${isLargeScreen ? '' : 'text-white'}`}
              onClick={() => navigate('/accounts/settings/notifications')}
            />
            {unreadCount > 0 && (
              <div className="absolute top-0 right-0 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center -mt-1 -mr-1">
                {unreadCount}
              </div>
            )}
          </li>
        </ul>
        <Avatar />
      </div>
    </div>
  );
};

export default Toolbar;
