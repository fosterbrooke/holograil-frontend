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
    const [fromDate, setFromDate] = useState<string>('');
    const [toDate, setToDate] = useState<string>('');

    const [currentPage, setCurrentPage] = useState(1);
    const [columns, setColumns] = useState<{ header: string; accessor: string }[]>([]);
    const [initialData, setInitialData] = useState<Invoice[]>([]);
    const [data, setData] = useState<Invoice[]>([]);

    const startIndex = (currentPage - 1) * pageSize;
    const currentData = data.slice(startIndex, startIndex + pageSize);

    useEffect(() => {
        setCurrentPage(1); // reset pagination when switching tabs
        setData([]);
        fetchData();
    }, []);

    useEffect(() => {
        filterData();
    }, [fromDate, toDate, initialData]);

    const filterData = () => {
        if (!fromDate && !toDate) {
            setData(initialData);
            return;
        }

        const filtered = initialData.filter((invoice) => {
            const invoiceDate = new Date(invoice.created_at).toISOString().split('T')[0];
            const from = fromDate || '0000-01-01';
            const to = toDate || '9999-12-31';
            return invoiceDate >= from && invoiceDate <= to;
        });

        setData(filtered);
        setCurrentPage(1);
    };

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
            setInitialData(response);
            setData(response);
        } catch (error) {
            console.error("Error fetching data:", error);
            toast.error("Error fetching data");
            setInitialData([]);
            setData([]);
        } finally {
            setLoading(false);
        }
    }

    const handleDownload = async (receiptUrl: string) => {
        const endpoint = `${import.meta.env.VITE_APP_BACKEND_URL}/invoice/generate-receipt-pdf`;
        toast.info("Invoice is downloading now...")
        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    accept: 'application/json',
                },
                body: JSON.stringify({
                    receipt_url: receiptUrl,
                })
            });

            const blob = await response.blob();  // Get the PDF as a blob
            const pdfUrl = window.URL.createObjectURL(blob);  // Create a URL for the blob

            const link = document.createElement('a');
            link.href = pdfUrl;
            link.download = 'receipt.pdf';
            document.body.appendChild(link);
            link.click();

            // Clean up
            link.remove();
            window.URL.revokeObjectURL(pdfUrl);

            toast.success("Invoice downloaded successfully");
        } catch (error) {
            console.error('Error fetching PDF:', error);
            toast.error('Fetching error for the invoice downloading');
        }
    }

    return (
        <div className="w-full mt-4">
            <div className="flex items-center gap-x-4">
                <input
                    type="date"
                    className="w-[160px] bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full ps-2 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                    placeholder="Select date"
                    value={fromDate}
                    onChange={(e) => {
                        setFromDate(e.target.value);
                    }}
                />
                <span>-</span>
                <input
                    type="date"
                    value={toDate}
                    onChange={(e) => {
                        setToDate(e.target.value);
                    }}
                    className="w-[160px] bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full ps-2 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" placeholder="Select date" />
            </div>
            <div className="relative overflow-x-auto sm:rounded-lg mt-4">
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
                                                onClick={() => handleDownload(invoiceRow.invoice_url)}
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
        </div >
    );
};

export default InvoicesMgmt;
