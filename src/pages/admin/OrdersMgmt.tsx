import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { formatDate } from '../../utils/dateUtils';
import { Pagination } from '../../components/accounts/overview/table/pagination';
import { Invoice } from '../../types/Invoice';
import OrderView from '../../components/accounts/overview/modals/OrderView';
import { Order } from '../../types/Order';
import { getAllOrders } from '../../services/order.service';

const pageSize = 10;

const OrdersMgmt: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [isOrderViewOpen, setOrderViewOpen] = useState<boolean>(false);
    const [selectedData, setSelectedData] = useState<Order>();

    const [currentPage, setCurrentPage] = useState(1);
    const [columns, setColumns] = useState<{ header: string; accessor: string }[]>([]);
    const [data, setData] = useState<Order[]>([]);


    const startIndex = (currentPage - 1) * pageSize;
    const currentData = data.slice(startIndex, startIndex + pageSize);

    useEffect(() => {
        setCurrentPage(1); // reset pagination when switching tabs
        setData([]);
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            let response = await getAllOrders();

            response = response.map((invoice: Invoice) => {
                return {
                    ...invoice,
                    created_at: formatDate(invoice.created_at)
                };
            });

            setColumns([
                { header: 'No', accessor: 'no' },
                { header: 'Email', accessor: 'email' },
                { header: 'Created At', accessor: 'created_at' },
                { header: 'Status', accessor: 'status' }
            ]);
            setData(response);
        } catch (error) {
            console.error("Error fetching data:", error);
            toast.error("Error fetching data");
            setData([]);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="w-full mt-4">
            <div className="relative overflow-x-auto sm:rounded-lg mt-2">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            {columns.map((col) => (
                                <th key={col.accessor} className="px-6 py-3">{col.header}</th>
                            ))}
                            <th className="px-6 py-3">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={columns.length + 2} className="text-center py-4">Loading...</td>
                            </tr>
                        ) : currentData.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length + 2} className="text-center py-4">No data available.</td>
                            </tr>
                        ) : (
                            currentData.map((row, i) => {
                                const orderRow = row as Order;

                                return (
                                    <tr key={i} className="bg-white border-b border-gray-200 hover:bg-gray-50">
                                        <td className="px-6 py-4">{i + 1}</td>
                                        <td className="px-6 py-4">{orderRow.email}</td>
                                        <td className="px-6 py-4">{orderRow.created_at}</td>
                                        <td className="px-6 py-4">
                                            {
                                                orderRow.status === "pending" &&
                                                <span className="text-sm font-medium me-2 px-2.5 py-0.5 rounded-md bg-yellow-100 text-yellow-800">{orderRow.status}</span>
                                            }
                                            {
                                                orderRow.status === "processing" &&
                                                <span className="text-sm font-medium me-2 px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-800">{orderRow.status}</span>
                                            }
                                            {
                                                orderRow.status === "delivered" &&
                                                <span className="text-sm font-medium me-2 px-2.5 py-0.5 rounded-md bg-green-100 text-green-800">{orderRow.status}</span>
                                            }
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                className="text-blue-600 hover:underline"
                                                onClick={() => {
                                                    setSelectedData(orderRow);
                                                    setOrderViewOpen(true);
                                                }}
                                            >Edit</button>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>

                <Pagination
                    currentPage={currentPage}
                    totalItems={data.length}
                    pageSize={pageSize}
                    onPageChange={setCurrentPage}
                />
            </div>

            <OrderView
                open={isOrderViewOpen}
                onClose={() => setOrderViewOpen(false)}
                orderData={selectedData as Order}
                fetchData={() => fetchData()}
            />
        </div>
    );
};

export default OrdersMgmt;
