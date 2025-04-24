import React, { useState, useEffect } from 'react';
import Tabs from '../components/accounts/overview/Tabs';
import { AdminDashboardTabStatus } from '../types/Tab';
import { Pagination } from '../components/accounts/overview/table/pagination';
import { getAllUsersByRole } from '../services/user.service';
import { getLicenseByUser } from '../services/license.service';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';

const pageSize = 5;

interface UserData {
  _id: string;
  first_name: string;
  last_name: string;
  email: string;
  created_at: string;
}

interface LicenseData {
  _id: string;
  license_key: string;
  create_date: string;
  expire_date: string;
  device_number: string;
  email: string;
  is_expired: boolean;
  status: 'Expired' | 'Active';
}

// Date formatting function using Intl.DateTimeFormat
const formatDate = (dateString: string) => {
  const date = new Date(dateString);

  const formatter = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    // hour: '2-digit',
    // minute: '2-digit',
    // second: '2-digit',
    // hour12: false,
  });
  let formattedDate = formatter.format(date);

  formattedDate = formattedDate.replace(',', '').replace(/\//g, '-').replace(/ /g, ' ');

  return formattedDate;
};

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminDashboardTabStatus>(AdminDashboardTabStatus.LICENSES);
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState<UserData[] | LicenseData[]>([]);
  const [columns, setColumns] = useState<{ header: string; accessor: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const user = useSelector((state: RootState) => state.user.user);


  useEffect(() => {
    fetchDataByTab(activeTab);
    setCurrentPage(1); // reset pagination when switching tabs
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

            response = response.map((license: LicenseData) => {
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
        // case AdminDashboardTabStatus.INVOICES:
        //   response = await axios.get('/api/invoices');
        //   setColumns([
        //     { header: 'Invoice ID', accessor: 'id' },
        //     { header: 'Amount', accessor: 'amount' },
        //     { header: 'Issued At', accessor: 'issuedAt' },
        //   ]);
        //   break;
        default:
          response = [];
      }

      console.log(response);

      setData(response);
    } catch (error) {
      console.error("Error fetching data:", error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const startIndex = (currentPage - 1) * pageSize;
  const currentData = data.slice(startIndex, startIndex + pageSize);

  return (
    <div>
      <Tabs
        tabs={[
          { label: 'Users', value: AdminDashboardTabStatus.USERS },
          { label: 'Licenses', value: AdminDashboardTabStatus.LICENSES },
          { label: 'Invoices', value: AdminDashboardTabStatus.INVOICES },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      <div className="w-full mt-4">
        <div className="relative overflow-x-auto sm:rounded-lg">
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
                          <a href="#" className="text-blue-600 hover:underline">Edit</a>
                        </td>
                      </tr>
                    );
                  }
            
                  else if (activeTab === AdminDashboardTabStatus.LICENSES) {
                    const licenseRow = row as LicenseData;
            
                    return (
                      <tr key={i} className="bg-white border-b border-gray-200 hover:bg-gray-50">
                        <td className="px-6 py-4">{licenseRow.email}</td>
                        <td className="px-6 py-4">{licenseRow.device_number}</td>
                        <td className="px-6 py-4">{licenseRow.create_date}</td>
                        <td className="px-6 py-4">{licenseRow.expire_date}</td>
                        <td className="px-6 py-4">
                          <span className={`text-sm font-medium me-2 px-2.5 py-0.5 rounded-md ${
                            licenseRow.status === 'Expired' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                          }`}>
                            {licenseRow.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <a href="#" className="text-blue-600 hover:underline">Edit</a>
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
    </div>
  );
};

export default AdminDashboard;
