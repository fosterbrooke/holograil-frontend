import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../../redux/store';
import { getInvoicesByUser } from '../../../services/invoice.service';
import { Link } from 'react-router-dom';
import { fetchAPI } from '../../../utils/api';
import Spinner from '../../Spinner';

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
      {/* {
        invoices.map((invoice: Invoice, idx: number) =>
          <div
            key={idx}
            className="flex justify-between py-4"
          >
            <div><span>{idx + 1}</span></div>
            <div className="underline">
              <Link to={invoice.invoice_url} target='_blank'>
                {new Date(invoice.created_at).toUTCString()}
              </Link>
            </div>
            <div className="flex gap-x-2">
              <button onClick={() => handleDownload(invoice.invoice_url)}>
                <img width="16" height="16" src="https://img.icons8.com/?size=100&id=365&format=png&color=000000"></img>
              </button>
              <button onClick={() => handlePrint(invoice.invoice_url)}>
                <img width="16" height="16" src="https://img.icons8.com/?size=100&id=10338&format=png&color=000000"></img>
              </button>
            </div>
          </div>
        )
      } */}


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
                <tr className="bg-white dark:bg-gray-800">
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
                      <button onClick={() => handleDownload(invoice.invoice_url)}>
                        <img width="16" height="16" src="https://img.icons8.com/?size=100&id=365&format=png&color=000000"></img>
                      </button>
                      <button onClick={() => handlePrint(invoice.invoice_url)}>
                        <img width="16" height="16" src="https://img.icons8.com/?size=100&id=10338&format=png&color=000000"></img>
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
