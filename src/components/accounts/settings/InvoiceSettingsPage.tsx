import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../../redux/store';
import { getInvoicesByUser } from '../../../services/invoice.service';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faDownload, faPrint } from "@fortawesome/free-solid-svg-icons";
import Spinner from '../../Spinner';

import { library } from "@fortawesome/fontawesome-svg-core";
library.add(faDownload);

interface Invoice {
  user_id: string;
  invoice_url: string;
  created_at: Date;
}

const InvoiceSettingsPage: React.FC = () => {
  const user = useSelector((state: RootState) => state.user.user); // Get user from Redux store
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    setIsLoading(true);

    const getInvoices = async () => {
      console.log(user?.id);
      const result = await getInvoicesByUser(user?.id || '')
      setInvoices(result);
      setIsLoading(false);
    }

    getInvoices();
  }, []);

  const handleDownload = async (receiptUrl: string) => {
    const endpoint = `${import.meta.env.VITE_APP_BACKEND_URL}/invoice/generate-receipt-pdf`;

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

      console.log(response);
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
    } catch (error) {
      console.error('Error fetching PDF:', error);
    }
  }

  const handlePrint = (receiptUrl: string) => {
    console.log(receiptUrl);
  };

  const getDateFormat = (data: Date) => {
    const date = new Date(data);
    const formatted = new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);

    return formatted;
  }

  return (
    <div className="flex flex-col">
      <div className="relative overflow-x-auto mt-4">
        <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
          <thead className="bg-white text-xs text-gray-900 uppercase dark:text-gray-400">
            <tr>
              <th scope="col" className="px-6 py-3">
                No
              </th>
              <th scope="col" className="px-6 py-3">
                Invoice
              </th>
              <th scope="col" className="px-6 py-3">
                Action
              </th>
            </tr>
          </thead>
          {
            isLoading ? <tbody>
              <tr className='w-full'>
                <th scope="row"></th>
                <td scope="row" className="px-6 py-6"><Spinner /></td>
                <td scope="row"></td>
              </tr>
            </tbody> :
              invoices.length > 0 ? invoices.map((invoice: Invoice, idx: number) =>
                <tr className="bg-white dark:bg-gray-800" key={idx}>
                  <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                    <span>{idx + 1}</span>
                  </th>
                  <td className="px-6 py-4">
                    <Link to={invoice.invoice_url} target='_blank' className='underline'>
                      {getDateFormat(invoice.created_at)}
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <span className="flex items-center gap-x-2">
                      <button onClick={() => handleDownload(invoice.invoice_url)} style={{fontSize: '16px'}}>
                        <FontAwesomeIcon icon={faDownload} />
                      </button>
                      <button onClick={() => handlePrint(invoice.invoice_url)} style={{fontSize: '16px'}}>
                        <FontAwesomeIcon icon={faPrint} />
                      </button>
                    </span>
                  </td>
                </tr>
              )
                : <tr className='w-full'>
                  <th scope="row"></th>
                  <td scope="row" className="px-6 py-6 text-center">
                    <span className="font-bold">No Data</span>
                  </td>
                  <td scope="row"></td>
                </tr>
          }
        </table>
      </div>

    </div>
  );
};

export default InvoiceSettingsPage;
