import React, { useEffect, useState } from 'react';
import { Order } from '../../../../types/Order';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar } from '@fortawesome/free-solid-svg-icons';
import { setOrderStatus } from '../../../../services/order.service';
import { toast } from 'react-toastify';
import Spinner from '../../../Spinner';

interface LicenseEditProps {
    open: boolean;
    onClose: () => void;
    orderData: Order | undefined;
    fetchData: () => Promise<void>;
}

const OrderView: React.FC<LicenseEditProps> = ({ open, orderData, onClose, fetchData }) => {
    if (!orderData) return null;

    const getTrackStatus = (status: string) => {
        if (status.toLowerCase() === "pending")
            return false;
        return true;
    }

    const [isStatusSelectOpen, setStatusSelectOpen] = useState<boolean>(false);
    const [isUpdateDoing, setUpdateDoing] = useState<boolean>(false);
    const [status, setStatusValue] = useState<string>(orderData.status);
    const [trackNum, setTrackNum] = useState<string>(orderData.track_num);

    useEffect(() => {
        setStatusSelectOpen(false);
        setUpdateDoing(false);
    }, []);

    useEffect(() => {
        setStatusValue(orderData.status);
        setTrackNum(orderData.track_num);
    }, [orderData]);

    console.log(status);

    const handleUpdate = async () => {
        // if (orderData.status === status.toLocaleLowerCase()) {
        //     return;
        // }

        try {
            setUpdateDoing(true);

            const status_low = status.toLowerCase();

            const body = {
                status: status_low,
                track_num: status_low === 'pending' ?  '' : trackNum
            }

            await setOrderStatus(orderData._id, body);
            await fetchData();
            toast.success("Status updated successfully");
        } catch (err) {
            console.log('Error while updating order status', err);
            toast.success("Status update failed");
        } finally {
            setUpdateDoing(false);
        }
    }

    return (
        <div className={`${open ? '' : 'hidden'} fixed z-40 flex justify-center items-center inset-0 w-full h-full bg-black/50`}>
            <div className="relative p-4 w-full max-w-xl max-h-full">
                <div className="relative bg-white rounded-lg shadow-sm dark:bg-gray-700">
                    <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t dark:border-gray-600 border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Order #<span className="font-bold">{orderData["_id"]}</span>
                        </h3>
                        <button
                            type="button"
                            className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ms-auto inline-flex justify-center items-center dark:hover:bg-gray-600 dark:hover:text-white"
                            onClick={() => onClose()}
                        >
                            <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6" />
                            </svg>
                            <span className="sr-only">Close modal</span>
                        </button>
                    </div>
                    <form className="p-4 md:p-5">
                        <div className="grid gap-4 mb-4 grid-cols-2">
                            <div className="col-span-2 sm:col-span-1">
                                <label htmlFor="owner" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Owner</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 start-0 flex items-center ps-3.5 pointer-events-none">
                                        <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 16">
                                            <path d="m10.036 8.278 9.258-7.79A1.979 1.979 0 0 0 18 0H2A1.987 1.987 0 0 0 .641.541l9.395 7.737Z" />
                                            <path d="M11.241 9.817c-.36.275-.801.425-1.255.427-.428 0-.845-.138-1.187-.395L0 2.6V14a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V2.5l-8.759 7.317Z" />
                                        </svg>
                                    </div>
                                    <input
                                        value={orderData.email}
                                        type="text"
                                        id="owner"
                                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full ps-10 p-2 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                                        readOnly />
                                </div>
                            </div>
                            <div className="col-span-2 sm:col-span-1">
                                <label htmlFor="created_at" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Created At</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 start-0 flex items-center ps-3.5 pointer-events-none">
                                        <FontAwesomeIcon icon={faCalendar} />
                                    </div>
                                    <input
                                        value={orderData.created_at}
                                        type="text"
                                        id="created_at"
                                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full ps-10 p-2 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" readOnly />
                                </div>
                            </div>
                        </div>
                        <div className="font-bold mt-6 mb-2">Shipping Information</div>
                        <hr className="h-px my-4 bg-gray-300 border-0 dark:bg-gray-700"></hr>
                        <div className="grid gap-4 mb-2 grid-cols-2">
                            <div className="col-span-1 sm:col-span-1">
                                <label htmlFor="name" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Name</label>
                                <input
                                    value={orderData.shipping_info.name}
                                    type="text"
                                    id="name"
                                    className="block w-full p-2 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 text-xs focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" readOnly />
                            </div>
                            <div className="col-span-1 sm:col-span-1">
                                <label htmlFor="email" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Email</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 start-0 flex items-center ps-3.5 pointer-events-none">
                                        <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 16">
                                            <path d="m10.036 8.278 9.258-7.79A1.979 1.979 0 0 0 18 0H2A1.987 1.987 0 0 0 .641.541l9.395 7.737Z" />
                                            <path d="M11.241 9.817c-.36.275-.801.425-1.255.427-.428 0-.845-.138-1.187-.395L0 2.6V14a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V2.5l-8.759 7.317Z" />
                                        </svg>
                                    </div>
                                    <input
                                        value={orderData.shipping_info.email}
                                        type="text"
                                        id="email"
                                        className="bg-gray-50 border border-gray-300 text-gray-900 text-xs rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full ps-10 p-2 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" readOnly />
                                </div>
                            </div>
                        </div>
                        <div className="grid gap-4 mb-2 grid-cols-3">
                            <div className="col-span-1 sm:col-span-1">
                                <label htmlFor="city" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">City</label>
                                <input
                                    value={orderData.shipping_info.city}
                                    type="text"
                                    id="city"
                                    className="block w-full p-2 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 text-xs focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" readOnly />
                            </div>
                            <div className="col-span-1 sm:col-span-1">
                                <label htmlFor="state" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">State</label>
                                <input
                                    value={orderData.shipping_info.state}
                                    type="text"
                                    id="state"
                                    className="block w-full p-2 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 text-xs focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" readOnly />
                            </div>
                            <div className="col-span-1 sm:col-span-1">
                                <label htmlFor="zip" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Zip</label>
                                <input
                                    value={orderData.shipping_info.zip}
                                    type="text"
                                    id="zip"
                                    className="block w-full p-2 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 text-xs focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" readOnly />
                            </div>
                        </div>
                        <div className="grid gap-4 mb-2 grid-cols-2">
                            <div className="col-span-1 sm:col-span-1">
                                <label htmlFor="address" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Address</label>
                                <input
                                    value={orderData.shipping_info.address}
                                    type="text"
                                    id="address"
                                    className="block w-full p-2 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 text-xs focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" readOnly />
                            </div>
                            <div className="col-span-1 sm:col-span-1">
                                <label htmlFor="country" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Country</label>
                                <input
                                    value={orderData.shipping_info.country}
                                    type="text"
                                    id="country"
                                    className="block w-full p-2 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 text-xs focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" readOnly />
                            </div>
                        </div>
                        <div className="font-bold mt-6 mb-2">Product Information</div>
                        <hr className="h-px my-4 bg-gray-300 border-0 dark:bg-gray-700"></hr>
                        <div className="relative overflow-x-auto">
                            <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                                <thead className="text-xs text-gray-700 uppercase bg-blue-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th scope="col" className="px-6 py-3">Product name</th>
                                        <th scope="col" className="px-6 py-3">Quantity</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orderData.products.map((product, idx) => 
                                        <tr key={`product${idx}`} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 border-gray-200">
                                            <td className="px-6 py-4">{product.name}</td>
                                            <td className="px-6 py-4">{product.quantity}</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <div className="font-bold mt-6 mb-2">Tracking Information</div>
                        <hr className="h-px my-4 bg-gray-300 border-0 dark:bg-gray-700"></hr>
                        <div className="flex">
                            <button
                                type="button"
                                className="shrink-0 z-10 inline-flex items-center py-2.5 px-4 text-sm font-medium text-center text-gray-900 bg-gray-100 border border-e-0 border-gray-300 dark:border-gray-700 dark:text-white rounded-s-lg hover:bg-gray-200 focus:ring-4 focus:outline-none focus:ring-gray-300 dark:bg-gray-600 dark:hover:bg-gray-700 dark:focus:ring-gray-800"
                                onClick={() => setStatusSelectOpen(true)}
                            >
                                {status}
                                <svg className="w-2.5 h-2.5 ms-2.5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 10 6">
                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 4 4 4-4" />
                                </svg>
                            </button>
                            {
                                isStatusSelectOpen && <div
                                    className={`absolute z-10 bg-white divide-y divide-gray-100 rounded-lg shadow-sm w-44 dark:bg-gray-700`}
                                >
                                    <ul className="py-2 text-sm text-gray-700 dark:text-gray-200">
                                        {["Pending", "Processing", "Delivered"].map((value, idx) => <li key={`status${idx}`}>
                                            <span
                                                className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white hover:cursor-pointer"
                                                onClick={() => {
                                                    setStatusValue(value);
                                                    setStatusSelectOpen(false);
                                                }}
                                            >{value}</span>
                                        </li>)}
                                    </ul>
                                </div>
                            }
                            <div className="relative w-full">
                                <input
                                    type="text"
                                    className="block p-2.5 w-full z-20 text-sm text-gray-900 bg-gray-50 rounded-e-lg rounded-s-gray-100 rounded-s-2 border border-gray-300 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:border-blue-500"
                                    placeholder="Tracking number"
                                    readOnly={!getTrackStatus(status)}
                                    onChange={(e) => setTrackNum(e.target.value)}
                                    value={trackNum}
                                />
                            </div>
                        </div>
                        <div className="flex justify-end items-center p-4 md:p-5 border-t border-gray-200 rounded-b dark:border-gray-600">
                            <button
                                type="button"
                                className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800 flex gap-x-2"
                                onClick={handleUpdate}
                                disabled={isUpdateDoing}
                            >
                                {isUpdateDoing && <Spinner />}Update</button>
                            <button
                                type="button"
                                className="py-2.5 px-5 ms-3 text-sm font-medium text-gray-900 focus:outline-none bg-white rounded-lg border border-gray-200 hover:bg-gray-100 hover:text-blue-700 focus:z-10 focus:ring-4 focus:ring-gray-100 dark:focus:ring-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:text-white dark:hover:bg-gray-700"
                                onClick={() => onClose()}
                            >Cancel</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default OrderView;