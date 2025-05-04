import React, { useEffect, useState } from 'react';
import { formatDate } from '../../utils/dateUtils';
import { exportUserDataAsCSV, getAllUsersByRole } from '../../services/user.service';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileExport } from '@fortawesome/free-solid-svg-icons';
import { Pagination } from '../../components/accounts/overview/table/pagination';

interface UserData {
    _id: string;
    first_name: string;
    last_name: string;
    email: string;
    created_at: string;
}

const pageSize = 10;

const UserMgmt: React.FC = () => {
    const [loading, setLoading] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    const [columns, setColumns] = useState<{ header: string; accessor: string }[]>([]);
    const [data, setData] = useState<UserData[]>([]);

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
            let response = await getAllUsersByRole();

            response = response.map((user: UserData) => {
                return { ...user, created_at: formatDate(user.created_at) };
            });

            setColumns([
                { header: 'First Name', accessor: 'first_name' },
                { header: 'Last Name', accessor: 'last_name' },
                { header: 'Email', accessor: 'email' },
                { header: 'Created At', accessor: 'created_at' }
            ]);
            setData(response);
        } catch (error) {
            console.error("Error fetching data:", error);
            setData([]);
        } finally {
            setLoading(false);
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

    return (
        <div className="w-full mt-4">
            <div className="w-full flex justify-end">
                <button
                    type="button"
                    className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2 dark:bg-blue-600 dark:hover:bg-blue-700 focus:outline-none dark:focus:ring-blue-800 flex items-center gap-x-2"
                    onClick={handleUserDataExport}
                >
                    <FontAwesomeIcon icon={faFileExport} />
                    <span>Export</span>
                </button>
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
                                                onClick={() => {}}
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
        </div>
    );
};

export default UserMgmt;
