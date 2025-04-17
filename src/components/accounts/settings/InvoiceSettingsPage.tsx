import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../../redux/store';
import { getInvoicesByUser } from '../../../services/invoice.service';
import { Link } from 'react-router-dom';
import { fetchAPI } from '../../../utils/api';

interface Invoice {
  user_id: string;
  invoice_url: string;
  created_at: Date;
}

const InvoiceSettingsPage: React.FC = () => {
  const user = useSelector((state: RootState) => state.user.user); // Get user from Redux store
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  useEffect(() => {
    const getInvoices = async () => {
      const result = await getInvoicesByUser(user?.id || '')
      setInvoices(result);
    }

    getInvoices();
  }, []);

  const handleDownload = async (receiptUrl: string) => {
    try {
      const response = await fetchAPI(
        `/invoice/generate-receipt-pdf?receipt_url=${encodeURIComponent(receiptUrl)}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            accept: 'application/json',
          },
        }
      );

      console.log(response);
      const blob = await response.blob();  // Get the PDF as a blob
      const pdfUrl = window.URL.createObjectURL(blob);  // Create a URL for the blob

      const link = document.createElement('a');
      link.href = pdfUrl;
      link.download = 'receipt.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error fetching PDF:', error);
    }
  }

  const handlePrint = (receiptUrl: string) => {

  };

  return (
    <div className="flex flex-col">
      {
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
      }
    </div>
  );
};

export default InvoiceSettingsPage;
