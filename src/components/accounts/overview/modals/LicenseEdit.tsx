import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { AdminLicenseData } from '../../../../types/License';
import RevokeConfirm from './RevokeConfirm';
import { revokeLicense } from '../../../../services/license.service';

interface LicenseEditProps {
    open: boolean;
    onClose: () => void;
    licenseData: AdminLicenseData | undefined
    fetchData: () => Promise<void>;
}

const LicenseEdit: React.FC<LicenseEditProps> = ({ open, onClose, licenseData, fetchData }) => {
    const [isRevokeConfirm, setRevokeConfirm] = useState<boolean>(false);
    const [isRevokeDoing, setIsRevokeDoing] = useState<boolean>(false);

    const onRevoke = async () => {
        if (! licenseData) return;
        setIsRevokeDoing(true);
        try {
            await revokeLicense(licenseData._id);
            await fetchData();
            toast.success("Revoke successful");
        } catch {
            toast.error("Revoke failed")
        } finally {
            setIsRevokeDoing(false);
            setRevokeConfirm(false);
        }
    }

    if (! licenseData) return null;

    return (
        <React.Fragment>
            <div className={`${open ? '' : 'hidden'} fixed z-40 flex justify-center items-center inset-0 w-full h-full bg-black/50`}>
                <div className="relative p-4 w-full max-w-md max-h-full">
                    {/* <!-- Modal content --> */}
                    <div className="relative bg-white rounded-lg shadow-sm dark:bg-gray-700">
                        {/* <!-- Modal header --> */}
                        <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t dark:border-gray-600 border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                License
                            </h3>
                            <button
                                type="button"
                                className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ms-auto inline-flex justify-center items-center dark:hover:bg-gray-600 dark:hover:text-white"
                                onClick={() => onClose()}
                            >
                                <svg className="w-3 h-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6" />
                                </svg>
                                <span className="sr-only">Close modal</span>
                            </button>
                        </div>
                        {/* <!-- Modal body --> */}
                        <form className="p-4 md:p-5">
                            <div className="grid gap-4 mb-4 grid-cols-2">
                                <div className="col-span-2">
                                    <label htmlFor="name" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Device Name</label>
                                    <input type="text" name="name" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" value={licenseData.device_number} readOnly/>
                                </div>
                                <div className="col-span-2">
                                    <label htmlFor="owner" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Owner</label>
                                    <input type="text" name="owner" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" value={licenseData.email} readOnly/>
                                </div>
                                <div className="col-span-2">
                                    <label htmlFor="key" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Owner</label>
                                    <textarea rows={6} name="key" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" value={licenseData.license_key} readOnly/>
                                </div>
                                <div className="col-span-2 sm:col-span-1">
                                    <label htmlFor="created_at" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Created At</label>
                                    <input type="text" name="created_at" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" value={licenseData.create_date} readOnly/>
                                </div>
                                <div className="col-span-2 sm:col-span-1">
                                    <label htmlFor="expires_at" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Expires At</label>
                                    <input type="text" name="expires_at" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" value={licenseData.expire_date} readOnly/>
                                </div>
                            </div>
                            <div className="w-full flex justify-end items-center gap-x-2">
                                <button
                                    type="button"
                                    className="text-white inline-flex items-center bg-red-700 hover:bg-red-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800 gap-x-2"
                                    onClick={() => setRevokeConfirm(true)}
                                    disabled={licenseData.is_expired}
                                >
                                    Revoke
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
            <RevokeConfirm
                open={isRevokeConfirm}
                isDoing={isRevokeDoing}
                onClose={() => setRevokeConfirm(false)}
                onRevoke={() => onRevoke()}
            />
        </React.Fragment>
    );
};

export default LicenseEdit;