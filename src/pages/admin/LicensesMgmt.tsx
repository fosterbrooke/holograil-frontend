import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useSelector } from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFilter, faPlus, faSearch } from '@fortawesome/free-solid-svg-icons';
import { formatDate } from '../../utils/dateUtils';
import { Pagination } from '../../components/accounts/overview/table/pagination';
import { AdminLicenseData } from '../../types/License';
import LicenseGenerate from '../../components/accounts/overview/modals/LicenseGenerate';
import { generateLicense, getLicenseByUser } from '../../services/license.service';
import LicenseEdit from '../../components/accounts/overview/modals/LicenseEdit';
import { RootState } from '../../redux/store';

interface LicenseFilter {
    search: string;
    isActive: boolean;
    isExpired: boolean;
}

const pageSize = 10;

const LicensesMgmt: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [isLicenseGenOpen, setLicenseGenOpen] = useState<boolean>(false);
    const [isGenDoing, setGenDoing] = useState<boolean>(false);
    const [isEditOpen, setEditOpen] = useState<boolean>(false);
    const [isFilterOpen, setFilterOpen] = useState<boolean>(false);
    const [selectedData, setSelectedData] = useState<AdminLicenseData>();

    const [currentPage, setCurrentPage] = useState(1);
    const [columns, setColumns] = useState<{ header: string; accessor: string }[]>([]);
    const [initialData, setInitialData] = useState<AdminLicenseData[]>([]);
    const [data, setData] = useState<AdminLicenseData[]>([]);

    const startIndex = (currentPage - 1) * pageSize;
    const currentData = data.slice(startIndex, startIndex + pageSize);

    const user = useSelector((state: RootState) => state.user.user);

    const [filter, setFilter] = useState<LicenseFilter>({
        search: '',
        isActive: true,
        isExpired: true,
    });

    useEffect(() => {
        setCurrentPage(1); // reset pagination when switching tabs
        setData([]);
        fetchData();
    }, []);

    useEffect(() => {
        let filtered = [...initialData];

        // Filter by search string (case insensitive)
        if (filter.search.trim()) {
            filtered = filtered.filter(item =>
                item.email.toLowerCase().includes(filter.search.toLowerCase())
            );
        }

        // Filter by status
        filtered = filtered.filter(item => {
            if (filter.isActive && item.status === 'Active') return true;
            if (filter.isExpired && item.status === 'Expired') return true;
            return false;
        });

        setCurrentPage(1); // reset pagination when filters change
        setData(filtered);
    }, [filter, initialData]);

    const fetchData = async () => {
        setLoading(true);
        try {
            let response;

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
            setData(response);
            setInitialData(response);
        } catch (error) {
            console.error("Error fetching data:", error);
            setData([]);
            setInitialData([]);
        } finally {
            setLoading(false);
        }
    }

    const handleGenerate = async (email: string, mode: string) => {
        try {
            setGenDoing(true);
            await generateLicense(email, mode);
            await fetchData();
            toast.success("License generated successfully");
        } catch (err) {
            toast.error("License generation failed");
            console.log('License generation failed', err);
        } finally {
            setGenDoing(false);
            setLicenseGenOpen(false);
        }
    }

    return (
        <div className="w-full mt-4">
            <div className="w-full flex justify-between">
                <div className="flex gap-x-2 px-2">
                    <div className="relative w-full">
                        <input
                            type="text"
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full ps-4 p-2  dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                            placeholder="Search ..."
                            required
                            onChange={e => setFilter({ ...filter, search: e.target.value })}
                        />
                        <button type="submit" className="absolute top-0 end-0 p-2 text-sm font-medium text-white bg-blue-700 rounded-e-lg border border-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800">
                            <FontAwesomeIcon icon={faSearch} />
                            <span className="sr-only">Search</span>
                        </button>
                    </div>
                    <div className="relative">
                        <button
                            className="flex gap-x-2 text-gray-900 bg-gray-50 hover:bg-gray-100 border border-gray-300 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-4 py-2 text-center inline-flex items-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
                            type="button"
                            onClick={() => setFilterOpen(!isFilterOpen)}
                        >
                            <FontAwesomeIcon icon={faFilter} />
                            <span>Filter</span>
                            <svg className="w-2.5 h-2.5 ms-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 10 6">
                                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 4 4 4-4" />
                            </svg>
                        </button>

                        {isFilterOpen && <div className="absolute z-10 w-48 bg-white rounded-lg shadow-md dark:bg-gray-700">
                            <ul className="p-3 space-y-1 text-sm text-gray-700 dark:text-gray-200">
                                <li>
                                    <div className="flex gap-x-2 items-center p-2 rounded-sm hover:bg-gray-100 dark:hover:bg-gray-600">
                                        <input
                                            checked={filter.isActive}
                                            id="checkbox-active"
                                            type="checkbox"
                                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-700 dark:focus:ring-offset-gray-700 focus:ring-2 dark:bg-gray-600 dark:border-gray-500"
                                            onChange={(e) => setFilter({ ...filter, isActive: e.target.checked })}
                                        />
                                        <label htmlFor="checkbox-active" className="text-sm font-medium me-2 px-2.5 py-0.5 rounded-md bg-green-100 text-green-800">Active</label>
                                    </div>
                                </li>
                                <li>
                                    <div className="flex gap-x-2 items-center p-2 rounded-sm hover:bg-gray-100 dark:hover:bg-gray-600">
                                        <input
                                            checked={filter.isExpired}
                                            id="checkbox-expired"
                                            type="checkbox"
                                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-700 dark:focus:ring-offset-gray-700 focus:ring-2 dark:bg-gray-600 dark:border-gray-500"
                                            onChange={(e) => setFilter({ ...filter, isExpired: e.target.checked })}
                                        />
                                        <label htmlFor="checkbox-expired" className="text-sm font-medium me-2 px-2.5 py-0.5 rounded-md bg-red-100 text-red-800">Expired</label>
                                    </div>
                                </li>
                            </ul>
                        </div>}
                    </div>
                </div>

                <button
                    type="button"
                    className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2 me-2 mb-2 dark:bg-blue-600 dark:hover:bg-blue-700 focus:outline-none dark:focus:ring-blue-800 flex items-center gap-x-2"
                    onClick={() => setLicenseGenOpen(true)}
                >
                    <FontAwesomeIcon icon={faPlus} />
                    <span>Generate</span>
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

            <LicenseEdit
                open={isEditOpen}
                onClose={() => setEditOpen(false)}
                licenseData={selectedData as AdminLicenseData}
                fetchData={() => fetchData()}
            />
            <LicenseGenerate
                open={isLicenseGenOpen}
                isDoing={isGenDoing}
                onClose={() => setLicenseGenOpen(false)}
                onGenerate={(email, mode) => handleGenerate(email, mode)}
            />
        </div>
    );
};

export default LicensesMgmt;
