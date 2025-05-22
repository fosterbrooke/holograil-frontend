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

interface TimeSeriesData {
  date: string;
  count?: number;
  income?: number;
}

interface SummaryStats {
  total_users: number;
  total_subscriptions: number;
  total_orders: number;
  total_income: number;
}

type Period = 'today' | 'yesterday' | 'last_7_days' | 'last_1_month';

const Report: React.FC = () => {
  const [period, setPeriod] = useState<Period>('last_7_days');
  const [loading, setLoading] = useState<boolean>(false);

  const [summaryStats, setSummaryStats] = useState<SummaryStats>({
    total_users: 0,
    total_subscriptions: 0,
    total_orders: 0,
    total_income: 0,
  });

  const [totalUsersData, setTotalUsersData] = useState<TimeSeriesData[]>([]);
  const [activeSubsData, setActiveSubsData] = useState<TimeSeriesData[]>([]);
  const [totalOrdersData, setTotalOrdersData] = useState<TimeSeriesData[]>([]);
  const [totalIncomeData, setTotalIncomeData] = useState<TimeSeriesData[]>([]);

  const fetchTimeSeries = async (
    endpoint: string,
    setState: (data: TimeSeriesData[]) => void
  ) => {
    const url = new URL(`${import.meta.env.VITE_APP_BACKEND_URL}/report/summary/${endpoint}`);
    url.searchParams.append('period', period);
    try {
      const response = await fetch(url.toString());
      const data = await response.json();
      setState(data);
    } catch (error) {
      console.error(`Failed to fetch ${endpoint}:`, error);
    }
  };

  const fetchAllCharts = async () => {
    setLoading(true);
    await Promise.all([
      fetchTimeSeries('total_users', setTotalUsersData),
      fetchTimeSeries('active_subscriptions', setActiveSubsData),
      fetchTimeSeries('total_orders', setTotalOrdersData),
      fetchTimeSeries('total_income', setTotalIncomeData),
    ]);
    setLoading(false);
  };

  const fetchSummaryStats = async () => {
    try {
      const url = new URL(`${import.meta.env.VITE_APP_BACKEND_URL}/report/summary/overview`);
      const response = await fetch(url.toString());
      const data = await response.json();
      setSummaryStats(data);
    } catch (error) {
      console.error("Failed to fetch summary stats", error);
    }
  };

  useEffect(() => {
    fetchSummaryStats();
  }, []);

  useEffect(() => {
    fetchAllCharts();
  }, [period]);

  const handlePeriodChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setPeriod(event.target.value as Period);
  };

  const renderLineChart = (
    title: string,
    data: TimeSeriesData[],
    key: 'count' | 'income',
    color: string
  ) => {
    const chartData = {
      labels: data.map((d) => new Date(d.date).getDate().toString()),
      datasets: [
        {
          label: title,
          data: data.map((d) => key === 'count' ? d.count ?? 0 : d.income ?? 0),
          borderColor: color,
          backgroundColor: color.replace('1)', '0.2)'),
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
        x: {
          type: 'category' as const,
          title: { display: true, text: 'Day' },
          ticks: {
            autoSkip: true,
            maxTicksLimit: 10,
          },
        },
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
            callback: (value: number | string) => {
              const num = typeof value === 'string' ? parseFloat(value) : value;
              return Number.isInteger(num) ? num : '';
            },
          },
        },
      },
    };

    return (
      <div className="my-6 bg-white p-4 rounded-lg shadow">
        <h2 className="text-lg font-semibold mb-2">{title}</h2>
        <Line data={chartData} options={options} />
      </div>
    );
  };

  return (
    <div className="container mx-auto p-4">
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
        </select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 shadow rounded flex flex-col items-center">
          <h3 className="text-sm font-medium text-gray-500">Total Users</h3>
          <p className="text-xl font-bold text-blue-700">{summaryStats.total_users}</p>
        </div>
        <div className="bg-white p-4 shadow rounded flex flex-col items-center">
          <h3 className="text-sm font-medium text-gray-500">Active Subscriptions</h3>
          <p className="text-xl font-bold text-green-700">{summaryStats.total_subscriptions}</p>
        </div>
        <div className="bg-white p-4 shadow rounded flex flex-col items-center">
          <h3 className="text-sm font-medium text-gray-500">Total Orders</h3>
          <p className="text-xl font-bold text-yellow-700">{summaryStats.total_orders}</p>
        </div>
        <div className="bg-white p-4 shadow rounded flex flex-col items-center">
          <h3 className="text-sm font-medium text-gray-500">Total Income</h3>
          <p className="text-xl font-bold text-red-700">${summaryStats.total_income.toFixed(2)}</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-x-2 mt-8">
          <Spinner />
          <p>Loading charts...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {renderLineChart('Total Users', totalUsersData, 'count', 'rgba(54, 162, 235, 1)')}
          {renderLineChart('Active Subscriptions', activeSubsData, 'count', 'rgba(75, 192, 75, 1)')}
          {renderLineChart('Total Orders', totalOrdersData, 'count', 'rgba(255, 159, 64, 1)')}
          {renderLineChart('Total Income', totalIncomeData, 'income', 'rgba(255, 99, 132, 1)')}
        </div>
      )}
    </div>
  );
};

export default Report;
