import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDownload } from '@fortawesome/free-solid-svg-icons';
import { formatDate } from '../../utils/dateUtils';
import { Pagination } from '../../components/accounts/overview/table/pagination';
import { getAllInvoices } from '../../services/invoice.service';
import { Invoice } from '../../types/Invoice';

const pageSize = 10;

const InvoicesMgmt: React.FC = () => {
    const [loading, setLoading] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    const [columns, setColumns] = useState<{ header: string; accessor: string }[]>([]);
    const [data, setData] = useState<Invoice[]>([]);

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
            let response = await getAllInvoices();

            response = response.map((invoice: Invoice) => {
                return {
                    ...invoice,
                    created_at: formatDate(invoice.created_at)
                };
            });

            setColumns([
                { header: 'No', accessor: 'no' },
                { header: 'Email', accessor: 'email' },
                { header: 'Created At', accessor: 'created_at' }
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

    const handleDownload = () => {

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
                                const invoiceRow = row as Invoice;

                                return (
                                    <tr key={i} className="bg-white border-b border-gray-200 hover:bg-gray-50">
                                        <td className="px-6 py-4">{i + 1}</td>
                                        <td className="px-6 py-4">{invoiceRow.email}</td>
                                        <td className="px-6 py-4">{invoiceRow.created_at}</td>
                                        <td className="px-6 py-4">
                                            <button
                                                type="button"
                                                onClick={handleDownload}
                                            >
                                                <FontAwesomeIcon icon={faDownload} />
                                            </button>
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
        </div>
    );
};

export default InvoicesMgmt;
