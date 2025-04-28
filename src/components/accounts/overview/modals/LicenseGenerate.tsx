import React, { useEffect, useState } from 'react';
import { getAvailableEmailsByQuery } from '../../../../services/user.service';
import Spinner from '../../../Spinner';
import { toast } from 'react-toastify';

interface LicenseGenerateProps {
    open: boolean;
    isDoing: boolean;
    onClose: () => void;
    onGenerate: (email: string, mode: string) => void;
}

type OptionType = {
    label: string;
    value: string;
    durationInDays: number | null;
};

const options: OptionType[] = [
    { label: 'One day', value: 'day', durationInDays: 1 },
    { label: 'One month', value: 'month', durationInDays: 30 },
    { label: 'One year', value: 'year', durationInDays: 365 },
    { label: 'One Time', value: 'one-time', durationInDays: null },
];

const calculateExpireDate = (durationInDays: number | null) => {
    if (durationInDays === null) {
        return 'No expiration';
    }
    const now = new Date();
    now.setDate(now.getDate() + durationInDays);
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const LicenseGenerate: React.FC<LicenseGenerateProps> = ({ open, isDoing, onClose, onGenerate }) => {
    const [curLicenseMode, setCurLicenseMode] = useState<string>('one');  

    const [email, setEmail] = useState<string>(''); // State to hold the email
    const [suggestions, setSuggestions] = useState<string[]>([]); // State to hold email suggestions
    const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false); // Manage dropdown visibility
    const [selectedEmail, setSelectedEmail] = useState<string>(''); // Holds the selected email

    useEffect(() => {
        if (open) {
            setEmail('');
            setSuggestions([]);
            setIsDropdownOpen(false);
            setSelectedEmail('');
            setCurLicenseMode('day');
        } 
        // else {
        //     // Give time for fade-out before fully hiding
        //     const timer = setTimeout(() => {
        //         setIsVisible(false);
        //     }, 300); // should match transition duration
        //     return () => clearTimeout(timer);
        // }
    }, [open]);

    // Fetch email suggestions from the backend
    const fetchEmailSuggestions = async (query: string) => {
        if (query.trim() === '') {
            setSuggestions([]); // Clear suggestions if input is empty
            setIsDropdownOpen(false); // Hide dropdown
            return;
        }

        try {
            const data: string[] = await getAvailableEmailsByQuery(query);

            if (data.length > 0) {
                setSuggestions(data);
                setIsDropdownOpen(true);
            } else {
                setSuggestions([]);
                setIsDropdownOpen(false);
            }
        } catch (error) {
            console.error('Error fetching email suggestions:', error);
        }
    };

    const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const query = e.target.value;
        setEmail(query);
        fetchEmailSuggestions(query);
    };

    const handleEmailSelect = (selectedEmail: string) => {
        setEmail(selectedEmail); // Set the selected email
        setIsDropdownOpen(false); // Close dropdown after selection
        setSelectedEmail(selectedEmail); // Store the selected email
    };

    const handleGenerate = () => {
        if (!selectedEmail) {
            toast.warning("Select one email");
            return;
        }

        onGenerate(email, curLicenseMode);
    };

    return (
        <div className={`${open ? '' : 'hidden'} fixed z-50 flex justify-center items-center inset-0 w-full h-full bg-black/50`}>
            <div className="relative p-4 w-full max-w-md max-h-full">
                <div className="relative bg-white rounded-lg shadow-sm dark:bg-gray-700">
                    <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t dark:border-gray-600 border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Available Licenses
                        </h3>
                        <button type="button" className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm h-8 w-8 ms-auto inline-flex justify-center items-center dark:hover:bg-gray-600 dark:hover:text-white" onClick={() => onClose()}>
                            <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6" />
                            </svg>
                            <span className="sr-only">Close modal</span>
                        </button>
                    </div>
                    <div className="p-4 md:p-5">
                        <p className="text-gray-500 dark:text-gray-400">Assign License to (Email):</p>
                        <div className="relative">
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={email}
                                onChange={handleEmailChange}
                                className="mt-1 block w-full px-4 py-2 text-sm border border-gray-300 rounded-md dark:bg-gray-600 dark:text-white dark:border-gray-500"
                                placeholder="Search for email"
                                required
                            />

                            {/* Email Suggestions Dropdown */}
                            {isDropdownOpen && suggestions.length > 0 && (
                                <ul className="absolute w-full bg-white border border-gray-300 shadow-lg mt-1 rounded-md max-h-60 overflow-auto">
                                    {suggestions.map((suggestion, idx) => (
                                        <li
                                            key={idx}
                                            className="w-full px-4 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                                            onClick={() => handleEmailSelect(suggestion)}
                                        >
                                            {suggestion}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                    <div className="p-4 md:p-5">
                        <p className="text-gray-500 dark:text-gray-400 mb-4">Select your desired license:</p>
                        <ul className="space-y-4 mb-4">
                            {options.map((option, idx) => (
                                <li key={idx}>
                                    <input
                                        type="radio"
                                        id={`job-${idx}`}
                                        name="job"
                                        value={option.value}
                                        className="hidden peer"
                                        checked={curLicenseMode === option.value}
                                        onChange={() => setCurLicenseMode(option.value)}
                                        required
                                    />
                                    <label
                                        htmlFor={`job-${idx}`}
                                        className="inline-flex items-center justify-between w-full px-5 py-2 text-gray-900 bg-white border border-gray-200 rounded-lg cursor-pointer dark:hover:text-gray-300 dark:border-gray-500 dark:peer-checked:text-blue-500 peer-checked:border-blue-600 dark:peer-checked:border-blue-600 peer-checked:text-blue-600 hover:text-gray-900 hover:bg-gray-100 dark:text-white dark:bg-gray-600 dark:hover:bg-gray-500"
                                    >
                                        <div className="block">
                                            <div className="w-full text-lg font-semibold">{option.label}</div>
                                            <div className="w-full text-sm text-gray-500 dark:text-gray-400">
                                                Until: {calculateExpireDate(option.durationInDays)}
                                            </div>
                                        </div>
                                        <svg className="w-4 h-4 ms-3 rtl:rotate-180 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 10">
                                            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M1 5h12m0 0L9 1m4 4L9 9" />
                                        </svg>
                                    </label>
                                </li>
                            ))}
                        </ul>
                        <button
                            className="text-white inline-flex w-full justify-center bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800 flex gap-x-2"
                            onClick={handleGenerate}
                            disabled={isDoing}
                        >
                            {isDoing && <Spinner />} <span>Generate</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LicenseGenerate;
