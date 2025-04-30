import React, { useState, useEffect } from 'react';
import Tabs from '../components/accounts/overview/Tabs';
import { Pagination } from '../components/accounts/overview/table/pagination';
import { exportUserDataAsCSV, getAllUsersByRole } from '../services/user.service';
import { generateLicense, getLicenseByUser } from '../services/license.service';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import LicenseEdit from '../components/accounts/overview/modals/LicenseEdit';
import { AdminDashboardTabStatus } from '../types/Tab';
import { AdminLicenseData } from '../types/License';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDownload, faFileExport, faPlus } from '@fortawesome/free-solid-svg-icons';
import LicenseGenerate from '../components/accounts/overview/modals/LicenseGenerate';
import { toast } from 'react-toastify';
import { Invoice } from '../types/Invoice';
import { getAllInvoices } from '../services/invoice.service';
import { getAllOrders } from '../services/order.service';
import { Order } from '../types/Order';
import OrderView from '../components/accounts/overview/modals/OrderView';

const pageSize = 10;

interface UserData {
  _id: string;
  first_name: string;
  last_name: string;
  email: string;
  created_at: string;
}

// Date formatting function using Intl.DateTimeFormat
const formatDate = (dateString: string) => {
  const date = new Date(dateString);

  const formatter = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  let formattedDate = formatter.format(date);

  formattedDate = formattedDate.replace(',', '').replace(/\//g, '-').replace(/ /g, ' ');

  return formattedDate;
};

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminDashboardTabStatus>(AdminDashboardTabStatus.LICENSES);
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState<UserData[] | AdminLicenseData[] | Invoice[]>([]);
  const [columns, setColumns] = useState<{ header: string; accessor: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const user = useSelector((state: RootState) => state.user.user);

  const [isEditOpen, setEditOpen] = useState<boolean>(false);
  const [isLicenseGenOpen, setLicenseGenOpen] = useState<boolean>(false);
  const [selectedData, setSelectedData] = useState<AdminLicenseData | Order>();
  const [isGenDoing, setGenDoing] = useState<boolean>(false);
  const [isOrderViewOpen, setOrderViewOpen] = useState<boolean>(false);


  const startIndex = (currentPage - 1) * pageSize;
  const currentData = data.slice(startIndex, startIndex + pageSize);

  useEffect(() => {
    setCurrentPage(1); // reset pagination when switching tabs
    setData([]);
    fetchDataByTab(activeTab);
  }, [activeTab]);

  const fetchDataByTab = async (tab: AdminDashboardTabStatus) => {
    setLoading(true);
    try {
      let response;
      switch (tab) {
        case AdminDashboardTabStatus.USERS:
          response = await getAllUsersByRole();

          response = response.map((user: UserData) => {
            return { ...user, created_at: formatDate(user.created_at) };
          });

          setColumns([
            { header: 'First Name', accessor: 'first_name' },
            { header: 'Last Name', accessor: 'last_name' },
            { header: 'Email', accessor: 'email' },
            { header: 'Created At', accessor: 'created_at' }
          ]);
          break;
        case AdminDashboardTabStatus.LICENSES:
          if (user) {
            response = await getLicenseByUser(user?.email);

            response = response.map((license: AdminLicenseData) => {
              return {
                ...license,
                create_date: formatDate(license.create_date),
                expire_date: formatDate(license.expire_date),
                status: license.is_expired ? 'Expired' : "Active",
              };
            });

            setColumns([
              { header: 'Email', accessor: 'email' },
              { header: 'Device Name', accessor: 'device_number' },
              { header: 'Created Date', accessor: 'create_date' },
              { header: 'Expired Date', accessor: 'expire_date' },
              { header: 'Status', accessor: 'status' }
            ]);
          } else {
            response = [];
          }
          break;
        case AdminDashboardTabStatus.INVOICES:
          response = await getAllInvoices();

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
          break;
        case AdminDashboardTabStatus.ORDERS:
          response = await getAllOrders();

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
          break;
        default:
          response = [];
      }

      setData(response);
    } catch (error) {
      console.error("Error fetching data:", error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (email: string, mode: string) => {
    try {
      setGenDoing(true);
      await generateLicense(email, mode);
      await fetchDataByTab(activeTab);
      toast.success("License generated successfully");
    } catch (err) {
      toast.error("License generation failed");
      console.log('License generation failed', err);
    } finally {
      setGenDoing(false);
      setLicenseGenOpen(false);
    }
  }

  const handleUserDataExport = async () => {
    try {
      const response = await exportUserDataAsCSV();

      if (!response.ok) {
        throw new Error('Failed to download CSV');
      }

      const blob = await response.blob();
      const dataUrl = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = 'users_export.csv';  // Match backend filename
      document.body.appendChild(link);
      link.click();

      // Clean up
      document.body.removeChild(link);
      window.URL.revokeObjectURL(dataUrl);
    } catch (error) {
      console.error('Error fetching CSV:', error);
      // Optional: Show user-friendly error toast
    }
  }

  const handleDownload = () => {

  }

  return (
    <div>
      <Tabs
        tabs={[
          { label: 'Users', value: AdminDashboardTabStatus.USERS },
          { label: 'Licenses', value: AdminDashboardTabStatus.LICENSES },
          { label: 'Invoices', value: AdminDashboardTabStatus.INVOICES },
          { label: 'Orders', value: AdminDashboardTabStatus.ORDERS },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      <div className="w-full mt-4">
        <div className="w-full flex justify-end">
          {activeTab === AdminDashboardTabStatus.USERS && <button
            type="button"
            className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2 dark:bg-blue-600 dark:hover:bg-blue-700 focus:outline-none dark:focus:ring-blue-800 flex items-center gap-x-2"
            onClick={handleUserDataExport}
          >
            <FontAwesomeIcon icon={faFileExport} />
            <span>Export</span>
          </button>}
          {activeTab === AdminDashboardTabStatus.LICENSES && <button
            type="button"
            className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2 dark:bg-blue-600 dark:hover:bg-blue-700 focus:outline-none dark:focus:ring-blue-800 flex items-center gap-x-2"
            onClick={() => setLicenseGenOpen(true)}
          >
            <FontAwesomeIcon icon={faPlus} />
            <span>Generate</span>
          </button>}
        </div>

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
                  if (activeTab === AdminDashboardTabStatus.USERS) {
                    const userRow = row as UserData;

                    return (
                      <tr key={i} className="bg-white border-b border-gray-200 hover:bg-gray-50">
                        <td className="px-6 py-4">{userRow.first_name}</td>
                        <td className="px-6 py-4">{userRow.last_name}</td>
                        <td className="px-6 py-4">{userRow.email}</td>
                        <td className="px-6 py-4">{userRow.created_at}</td>
                        <td className="px-6 py-4">
                          <button
                            className="text-blue-600 hover:underline"
                            onClick={() => setEditOpen(true)}
                          >Edit</button>
                        </td>
                      </tr>
                    );
                  }

                  else if (activeTab === AdminDashboardTabStatus.LICENSES) {
                    const licenseRow = row as AdminLicenseData;

                    return (
                      <tr key={i} className="bg-white border-b border-gray-200 hover:bg-gray-50">
                        <td className="px-6 py-4">{licenseRow.email}</td>
                        <td className="px-6 py-4">{licenseRow.device_number}</td>
                        <td className="px-6 py-4">{licenseRow.create_date}</td>
                        <td className="px-6 py-4">{licenseRow.expire_date}</td>
                        <td className="px-6 py-4">
                          <span className={`text-sm font-medium me-2 px-2.5 py-0.5 rounded-md ${licenseRow.status === 'Expired' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                            }`}>
                            {licenseRow.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            className="text-blue-600 hover:underline"
                            onClick={() => {
                              setSelectedData(licenseRow);
                              setEditOpen(true);
                            }}
                          >Edit</button>
                        </td>
                      </tr>
                    );
                  }

                  else if (activeTab === AdminDashboardTabStatus.INVOICES) {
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
                  }

                  else if (activeTab === AdminDashboardTabStatus.ORDERS) {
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
                  }

                  return null;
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

      <LicenseEdit
        open={isEditOpen}
        onClose={() => setEditOpen(false)}
        licenseData={selectedData as AdminLicenseData}
        fetchData={() => fetchDataByTab(activeTab)}
      />
      <LicenseGenerate
        open={isLicenseGenOpen}
        isDoing={isGenDoing}
        onClose={() => setLicenseGenOpen(false)}
        onGenerate={(email, mode) => handleGenerate(email, mode)}
      />
      <OrderView
        open={isOrderViewOpen}
        onClose={() => setOrderViewOpen(false)}
        orderData={selectedData as Order}
        fetchData={() => fetchDataByTab(activeTab)}
      />
    </div>
  );
};

export default AdminDashboard;
