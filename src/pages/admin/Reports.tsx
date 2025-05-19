import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import Spinner from '../../components/Spinner';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

// Snapshot data interface
interface SnapshotData {
  total_users: number;
  active_subscriptions: number;
  total_income: number;
  total_orders: number;
  from_date?: string;
  to_date?: string;
}

type Period = 'today' | 'yesterday' | 'last_7_days' | 'last_1_month' | 'custom';

const Report: React.FC = () => {
  const [period, setPeriod] = useState<Period>('last_1_month');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [snapshot, setSnapshot] = useState<SnapshotData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchReportData = async () => {
    setLoading(true);
    const url = new URL(`${import.meta.env.VITE_APP_BACKEND_URL}/report/summary`);

    if (period === 'custom' && fromDate && toDate) {
      url.searchParams.append('period', 'custom');
      url.searchParams.append('from_date', fromDate);
      url.searchParams.append('to_date', toDate);
    } else {
      url.searchParams.append('period', period);
    }

    try {
      const response = await fetch(url.toString());
      const data: SnapshotData = await response.json();
      setSnapshot(data);
    } catch (error) {
      console.error('Failed to fetch report data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [fromDate, toDate, period]);

  const handlePeriodChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setPeriod(event.target.value as Period);
  };

  const handleDateChange = (event: React.ChangeEvent<HTMLInputElement>, type: 'from' | 'to') => {
    const value = event.target.value;
    if (type === 'from') setFromDate(value);
    else setToDate(value);
  };

  const renderSnapshot = () => {
    if (!snapshot) return null;

    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 bg-white shadow rounded flex flex-col items-center gap-y-2">
          <span><b>Total Revenue</b></span>
          <span className="font-bold text-xl text-red-500">${snapshot.total_income}</span>
        </div>
        <div className="p-4 bg-white shadow rounded flex flex-col items-center gap-y-2">
          <span><b>Total Orders</b></span>
          <span className="font-bold text-xl text-blue-500">{snapshot.total_orders}</span>
        </div>
        <div className="p-4 bg-white shadow rounded flex flex-col items-center gap-y-2">
          <span><b>Active Subscriptions</b></span>
          <span className="font-bold text-xl text-green-600">{snapshot.active_subscriptions}</span>
        </div>
        <div className="p-4 bg-white shadow rounded flex flex-col items-center gap-y-2">
          <span><b>Total Users</b></span>
          <span className="font-bold text-xl text-purple-600">{snapshot.total_users}</span>
        </div>
      </div>
    );
  };

  const renderChart = () => {
    if (!snapshot) return null;

    const data = {
      labels: ['Total Users', 'Active Subscriptions', 'Total Orders'],
      datasets: [
        {
          label: 'Summary Report',
          data: [
            snapshot.total_users,
            snapshot.active_subscriptions,
            snapshot.total_orders,
          ],
          borderColor: 'rgba(75,192,192,1)',
          backgroundColor: 'rgba(75,192,192,0.2)',
          tension: 0.3,
          fill: true,
        },
      ],
    };

    const options = {
      responsive: true,
      plugins: {
        legend: {
          display: true,
          position: 'top' as const,
        },
      },
      scales: {
        y: {
          ticks: {
            beginAtZero: true,
            stepSize: 1,
          },
        },
      },
    };

    return <Line data={data} options={options} />;
  };

  return (
    <div className="container p-4">

      {renderSnapshot()}

      <div className="my-4 flex gap-4 items-center flex-wrap">
        <label className="font-medium">Period:</label>
        <select
          className="text-sm rounded-lg font-semibold p-2 w-[160px] border border-gray-300"
          value={period}
          onChange={handlePeriodChange}
        >
          <option value="today">Today</option>
          <option value="yesterday">Yesterday</option>
          <option value="last_7_days">Last 7 Days</option>
          <option value="last_1_month">Last 1 Month</option>
          <option value="custom">Custom</option>
        </select>

        {period === 'custom' && (
          <>
            <label>From:</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => handleDateChange(e, 'from')}
              className="w-[160px] p-2 rounded border border-gray-300"
            />
            <label>To:</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => handleDateChange(e, 'to')}
              className="w-[160px] p-2 rounded border border-gray-300"
            />
          </>
        )}
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="flex items-center gap-x-2 mt-4">
            <Spinner />
            <p>Loading...</p>
          </div>
        ) : (
          renderChart()
        )}
      </div>
    </div>
  );
};

export default Report;
