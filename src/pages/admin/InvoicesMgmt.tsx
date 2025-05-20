import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDownload, faSearch, faSort, faSortDown, faSortUp } from '@fortawesome/free-solid-svg-icons';
import { formatDate } from '../../utils/dateUtils';
import { Pagination } from '../../components/accounts/overview/table/pagination';
import { getAllInvoices } from '../../services/invoice.service';
import { Invoice } from '../../types/Invoice';

const pageSize = 10;

const InvoicesMgmt: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [search, setSearch] = useState<string>('');

  const [currentPage, setCurrentPage] = useState(1);
  const [columns, setColumns] = useState<{ header: string; accessor: keyof Invoice}[]>([]);
  const [initialData, setInitialData] = useState<Invoice[]>([]);
  const [data, setData] = useState<Invoice[]>([]);

  const [sortField, setSortField] = useState<keyof Invoice | ''>('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const startIndex = (currentPage - 1) * pageSize;
  const currentData = data.slice(startIndex, startIndex + pageSize);

  useEffect(() => {
    setCurrentPage(1);
    setData([]);
    fetchData();
  }, []);

  useEffect(() => {
    filterData();
  }, [fromDate, toDate, search, sortField, sortOrder, initialData]);

  const filterData = () => {
    let filtered = [...initialData];

    if (fromDate || toDate) {
      filtered = filtered.filter((invoice) => {
        const invoiceDate = new Date(invoice.created_at).toISOString().split('T')[0];
        const from = fromDate || '0000-01-01';
        const to = toDate || '9999-12-31';
        return invoiceDate >= from && invoiceDate <= to;
      });
    }

    if (search.trim()) {
      filtered = filtered.filter((invoice) =>
        invoice.email.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (sortField) {
      filtered.sort((a, b) => {
        const valA = a[sortField] ?? '';
        const valB = b[sortField] ?? '';
        return sortOrder === 'asc'
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      });
    }

    setData(filtered);
    setCurrentPage(1);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      let response = await getAllInvoices();

      response = response.map((invoice: Invoice) => ({
        ...invoice,
        created_at: formatDate(invoice.created_at),
      }));

      setColumns([
        { header: 'Email', accessor: 'email' },
        { header: 'Created At', accessor: 'created_at' },
      ]);

      setInitialData(response);
      setData(response);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Error fetching data');
      setInitialData([]);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (field: keyof Invoice) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleDownload = async (receiptUrl: string) => {
    const endpoint = `${import.meta.env.VITE_APP_BACKEND_URL}/invoice/generate-receipt-pdf`;
    toast.info('Invoice is downloading now...');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          accept: 'application/json',
        },
        body: JSON.stringify({ receipt_url: receiptUrl }),
      });

      const blob = await response.blob();
      const pdfUrl = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = pdfUrl;
      link.download = 'receipt.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(pdfUrl);

      toast.success('Invoice downloaded successfully');
    } catch (error) {
      console.error('Error fetching PDF:', error);
      toast.error('Fetching error for the invoice downloading');
    }
  };

  return (
    <div className="w-full mt-4">
      <div className="flex flex-wrap items-center gap-4 mb-4">
        <div className="relative">
          <input
            type="text"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full ps-4 p-2  dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
            placeholder="Search email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="absolute top-0 end-0 p-2 text-sm font-medium text-white bg-blue-700 rounded-e-lg border border-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800">
            <FontAwesomeIcon icon={faSearch} />
          </button>
        </div>
        <input
          type="date"
          className="w-[160px] bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg p-2.5"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
        />
        <span>-</span>
        <input
          type="date"
          className="w-[160px] bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg p-2.5"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
        />
      </div>

      <div className="relative overflow-x-auto sm:rounded-lg mt-2">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.accessor}
                  className="px-6 py-3 cursor-pointer"
                  onClick={() => handleSort(col.accessor)}
                >
                  <div className="flex items-center gap-2">
                    {col.header}
                    {['email', 'created_at'].includes(col.accessor) && (
                      <span>{sortField === col.accessor ? (sortOrder === 'asc' ? <FontAwesomeIcon icon={faSortUp} /> : <FontAwesomeIcon icon={faSortDown} />) : <FontAwesomeIcon icon={faSort} />}</span>
                    )}
                  </div>
                </th>
              ))}
              <th className="px-6 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length + 1} className="text-center py-4">
                  Loading...
                </td>
              </tr>
            ) : currentData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="text-center py-4">
                  No data available.
                </td>
              </tr>
            ) : (
              currentData.map((row, i) => (
                <tr key={i} className="bg-white border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-6 py-4">{row.email}</td>
                  <td className="px-6 py-4">{row.created_at}</td>
                  <td className="px-6 py-4">
                    <button type="button" onClick={() => handleDownload(row.invoice_url)}>
                      <FontAwesomeIcon icon={faDownload} />
                    </button>
                  </td>
                </tr>
              ))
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
