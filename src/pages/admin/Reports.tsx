import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import Spinner from '../../components/Spinner';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

// Define types for the report data
interface ReportData {
  total_users: number;
  active_subscriptions: number;
  total_income: number;
}

// Define types for the component state
type Period = 'daily' | 'monthly' | 'yearly' | 'custom';

const Report: React.FC = () => {
  const [period, setPeriod] = useState<Period>('monthly'); // Default period to 'monthly'
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [reportData, setReportData] = useState<ReportData | null>(null); // Type the reportData state
  const [loading, setLoading] = useState<boolean>(false);

  // Fetch data from backend API
  const fetchReportData = async () => {
    setLoading(true);
    const url = new URL('http://localhost:8000/report/summary');  // Update your API endpoint accordingly

    // Add parameters based on the selected period
    if (period === 'custom' && fromDate && toDate) {
      url.searchParams.append('period', 'custom');
      url.searchParams.append('from_date', fromDate);
      url.searchParams.append('to_date', toDate);
    } else {
      url.searchParams.append('period', period);
    }

    try {
      const response = await fetch(url.toString());
      const data: ReportData = await response.json(); // Type the response data
      setReportData(data);
    } catch (error) {
      console.error('Failed to fetch report data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data when the period changes or when the custom date range is set
  useEffect(() => {
    fetchReportData();
  }, []); // This ensures the chart loads on page load by default

  // Fetch data when from or to date changes (for custom range)
  useEffect(() => {
    fetchReportData();
  }, [fromDate, toDate, period]);

  const handlePeriodChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setPeriod(event.target.value as Period); // Typecast to Period type
  };

  const handleDateChange = (event: React.ChangeEvent<HTMLInputElement>, type: 'from' | 'to') => {
    const value = event.target.value;
    if (type === 'from') {
      setFromDate(value);
    } else {
      setToDate(value);
    }
  };

  const renderChart = () => {
    if (!reportData) return null;

    const data = {
      labels: ['Total Users', 'Active Subscriptions', 'Total Income'], // This can be dynamic based on the report
      datasets: [
        {
          label: 'Summary Report',
          data: [
            reportData.total_users,
            reportData.active_subscriptions,
            reportData.total_income
          ],
          borderColor: 'rgba(75,192,192,1)',
          fill: false,
        }
      ],
    };

    const options = {
      scales: {
        y: {
          ticks: {
            stepSize: 1, // This ensures the y-axis will show integer values
            beginAtZero: true, // Optional: starts from zero
          },
        },
      },
    };

    return <Line data={data} options={options} />;
  };

  return (
    <div className="container p-4">
      <div className="my-4 flex gap-x-2 items-center">
        <label>Period:</label>
        <select
          className="text-sm rounded-[10px] font-semibold p-2 w-[120px] border border-1"
          value={period}
          onChange={handlePeriodChange}
        >
          <option value="daily">Daily</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
          <option value="custom">Custom</option>
        </select>
      </div>

      {period === 'custom' && (
        <div className="flex gap-x-2 items-center mb-4">
          <label>From Date:</label>
          <input
            type="date"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full ps-2 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500 w-32"
            placeholder="Select date"
            value={fromDate}
            onChange={(e) => handleDateChange(e, 'from')}
          />
          <label>To Date:</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => handleDateChange(e, 'to')}
            className="w-[160px] bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full ps-2 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500 w-32"
            placeholder="Select date"
          />
        </div>
      )}

      <div>
        {loading ? <div className="flex gap-x-2"><Spinner /><p>Loading...</p></div> : renderChart()}
      </div>
    </div>
  );
};

export default Report;
