import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faCheck,
    faEye,
    faFileInvoice,
    faBox,
    faInfoCircle,
    faCreditCard,
} from '@fortawesome/free-solid-svg-icons';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../../redux/store';
import {
    markNotificationAsDone,
    markNotificationAsRead,
} from '../../../services/notification.service';
import {
    markAsRead,
    markAsDone,
} from '../../../redux/notificationSlice';
import { Pagination } from '../overview/table/pagination';
import { formatDate } from '../../../utils/dateUtils';

const getTypeIcon = (type: string) => {
    switch (type) {
        case 'license_purchase':
            return faFileInvoice;
        case 'product_order':
            return faBox;
        case 'order_status_update':
            return faInfoCircle;
        case 'payment_failed':
            return faCreditCard;
        default:
            return faInfoCircle;
    }
};

const NotificationMgmtPage: React.FC = () => {
    const dispatch = useDispatch();
    //   const { user } = useSelector((state: RootState) => state.user);
    const { notifications } = useSelector((state: RootState) => state.notification);

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    //   useEffect(() => {
    //     const fetchNotifications = async () => {
    //       if (user?.id) {
    //         try {
    //           const data = await getNotificationById(user.id);
    //           dispatch(setNotifications(data));
    //         } catch (error) {
    //           console.error('Failed to fetch notifications:', error);
    //         }
    //       }
    //     };

    //     fetchNotifications();
    //   }, [user, dispatch]);

    const handleMarkAsRead = async (id: string) => {
        try {
            await markNotificationAsRead(id);
            dispatch(markAsRead(id));
        } catch (error) {
            console.error('Failed to mark as read:', error);
        }
    };

    const handleMarkAsDone = async (id: string) => {
        try {
            await markNotificationAsDone(id);
            dispatch(markAsDone(id));
        } catch (error) {
            console.error('Failed to mark as done:', error);
        }
    };

    const paginatedNotifications = notifications.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    return (
        <div className="px-2 py-6 w-full">
            <div className="divide-y border rounded-md">
                {paginatedNotifications.map((n) => (
                    <div
                        key={n._id}
                        className={`relative grid grid-cols-[12px_1fr_auto] gap-4 px-4 py-2 items-center hover:bg-gray-50 transition-all group`}
                    >
                        {/* Blue dot cell */}
                        <div className="flex justify-center mt-1">
                            {!n.is_read && <span className="w-2 h-2 rounded-full bg-blue-500" />}
                        </div>

                        {/* Title & message */}
                        <div className={`transition-opacity duration-200 ${n.is_done ? 'opacity-50' : 'group-hover:opacity-40'}`}>
                            <div className="flex items-center gap-2 font-medium text-gray-900 text-xs">
                                <FontAwesomeIcon icon={getTypeIcon(n.type)} className="text-gray-500" />
                                {n.title}
                            </div>
                            <div className="text-xs text-gray-600 mt-1">{n.message}</div>
                        </div>

                        {/* Created at */}
                        <div className={`text-xs text-right transition-opacity duration-200 ${n.is_done ? 'opacity-50' : 'group-hover:opacity-40'}`}>
                            {formatDate(n.created_at)}
                        </div>

                        {/* Action buttons */}
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex space-x-3 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                            {!n.is_read && (
                                <button
                                    onClick={() => handleMarkAsRead(n._id)}
                                    className="text-blue-500 hover:text-blue-700"
                                    title="Mark as read"
                                >
                                    <FontAwesomeIcon icon={faEye} />
                                </button>
                            )}
                            {!n.is_done && (
                                <button
                                    onClick={() => handleMarkAsDone(n._id)}
                                    className="text-green-500 hover:text-green-700"
                                    title="Mark as done"
                                >
                                    <FontAwesomeIcon icon={faCheck} />
                                </button>
                            )}
                        </div>
                    </div>
                ))}

                {notifications.length === 0 && (
                    <div className="py-8 text-center text-gray-500 text-sm">
                        No notifications found.
                    </div>
                )}
            </div>

            {/* Pagination */}
            {notifications.length > pageSize && (
                <div className="mt-4">
                    <Pagination
                        currentPage={currentPage}
                        totalItems={notifications.length}
                        pageSize={pageSize}
                        onPageChange={setCurrentPage}
                    />
                </div>
            )}
        </div>
    );
};

export default NotificationMgmtPage;
