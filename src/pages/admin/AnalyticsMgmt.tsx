import React, { useEffect, useState } from 'react';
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
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClock, faList } from '@fortawesome/free-solid-svg-icons';
import Spinner from '../../components/Spinner';
import { Pagination } from '../../components/accounts/overview/table/pagination';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

interface AnalyticsEvent {
  timestamp: string;
  ip_address: string;
  filename?: string;
  file_type: string;
  processing_time?: number;
  status: 'success' | 'error';
  error_message?: string;
  device_address: string;
}

interface UsageSummary {
  total_usage: number;
  average_time: number;
}

interface DailyUsage {
  date: string;
  count: number;
  average_time: number;
}

const pageSize = 10;
const periodOptions = ['today', 'yesterday', 'last_7_days', 'last_1_month'] as const;
type Period = typeof periodOptions[number];

const AnalyticsMgmt: React.FC = () => {
  const [events, setEvents] = useState<AnalyticsEvent[]>([]);
  const [errors, setErrors] = useState<AnalyticsEvent[]>([]);
  const [dailyUsage, setDailyUsage] = useState<DailyUsage[]>([]);
  const [summary, setSummary] = useState<UsageSummary | null>(null);
  const [period, setPeriod] = useState<Period>('last_7_days');
  const [loading, setLoading] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [view, setView] = useState<'success' | 'error'>('success');

  const startIndex = (page: number) => (page - 1) * pageSize;

  // Fetch charts & summary when period changes
useEffect(() => {
    const fetchUsageData = async () => {
      setLoading(true);
      try {
        const [summaryRes, dailyRes] = await Promise.all([
          fetch(`${import.meta.env.VITE_APP_BACKEND_URL}/analytics/usage/summary?period=${period}`).then(res => res.json()),
          fetch(`${import.meta.env.VITE_APP_BACKEND_URL}/analytics/usage/daily?period=${period}`).then(res => res.json()),
        ]);
        setSummary(summaryRes);
        setDailyUsage(dailyRes);
      } catch (err) {
        console.error('Failed to load usage data:', err);
      } finally {
        setLoading(false);
      }
    };
  
    fetchUsageData();
  }, [period]);
  
  // Fetch events based on current view when view changes
  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const endpoint =
          view === 'success'
            ? `${import.meta.env.VITE_APP_BACKEND_URL}/analytics/events`
            : `${import.meta.env.VITE_APP_BACKEND_URL}/analytics/errors`;
        const data = await fetch(endpoint).then(res => res.json());
        if (view === 'success') setEvents(data);
        else setErrors(data);
      } catch (err) {
        console.error(`Failed to load ${view} events:`, err);
      } finally {
        setLoading(false);
      }
    };
  
    fetchEvents();
  }, [view]);

  const renderLineCharts = () => {
    const labels = dailyUsage.map(d => new Date(d.date).getDate().toString());

    const baseOptions = {
      responsive: true,
      plugins: { legend: { display: true, position: 'top' as const } },
      scales: {
        x: {
          type: 'category' as const,
          title: { display: true, text: 'Day' },
          ticks: { autoSkip: true, maxTicksLimit: 10 },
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

    const usageData = {
      labels,
      datasets: [{
        label: 'Total Usage',
        data: dailyUsage.map(d => d.count),
        borderColor: 'rgba(75, 192, 192, 1)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.3,
        fill: true,
      }],
    };

    const avgTimeData = {
      labels,
      datasets: [{
        label: 'Average Time (s)',
        data: dailyUsage.map(d => d.average_time),
        borderColor: 'rgba(255, 99, 132, 1)',
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        tension: 0.3,
        fill: true,
      }],
    };

    return (
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-2">Total Usage Chart</h2>
          <Line data={usageData} options={baseOptions} />
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-2">Average Processing Time</h2>
          <Line data={avgTimeData} options={baseOptions} />
        </div>
      </div>
    );
  };

  const renderTable = () => {
    const data = view === 'success' ? events : errors;
    const sliced = data.slice(startIndex(currentPage), startIndex(currentPage) + pageSize);
  
    return (
      <div className="my-6">
        <h2 className="text-xl font-semibold mb-2 flex items-center gap-2">
          <FontAwesomeIcon icon={faList} /> {view === 'success' ? 'Successful Usage Events' : 'Error Logs'}
        </h2>
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="w-full text-sm text-left text-gray-700">
            <thead className="text-xs uppercase bg-gray-100">
              <tr>
                <th className="px-4 py-2">Timestamp</th>
                <th className="px-4 py-2">IP</th>
                {view === 'success' && <th className="px-4 py-2">Filename</th>}
                <th className="px-4 py-2">Type</th>
                {view === 'success' && <th className="px-4 py-2">Time (s)</th>}
                <th className="px-4 py-2">Device</th>
                {view === 'error' && <th className="px-4 py-2">Error</th>}
              </tr>
            </thead>
            <tbody>
              {sliced.length === 0 ? (
                <tr>
                  <td colSpan={view === 'success' ? 6 : 5} className="text-center py-4 text-gray-500">
                    No data available
                  </td>
                </tr>
              ) : (
                sliced.map((e, i) => (
                  <tr key={i} className="border border-gray-200">
                    <td className="px-4 py-2 whitespace-nowrap">{new Date(e.timestamp).toLocaleString()}</td>
                    <td className="px-4 py-2">{e.ip_address}</td>
                    {view === 'success' && <td className="px-4 py-2">{e.filename}</td>}
                    <td className="px-4 py-2">{e.file_type}</td>
                    {view === 'success' && <td className="px-4 py-2">{e.processing_time?.toFixed(2)}</td>}
                    <td className="px-4 py-2">{e.device_address}</td>
                    {view === 'error' && <td className="px-4 py-2 text-red-600">{e.error_message}</td>}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={currentPage}
          totalItems={data.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>
    );
  };

  return (
    <div className="p-4">
      <div className="flex items-center gap-4 mb-4 flex-wrap">
        <label className="font-medium">Period:</label>
        <select
          className="border border-gray-300 p-2 rounded"
          value={period}
          onChange={(e) => setPeriod(e.target.value as Period)}
        >
          {periodOptions.map(option => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>

        <div className="flex items-center gap-4">
          <label>
            <input
              type="radio"
              value="success"
              checked={view === 'success'}
              onChange={() => { setView('success'); setCurrentPage(1); }}
              className="mr-1"
            />
            Success
          </label>
          <label>
            <input
              type="radio"
              value="error"
              checked={view === 'error'}
              onChange={() => { setView('error'); setCurrentPage(1); }}
              className="mr-1"
            />
            Error
          </label>
        </div>

        {summary && (
          <div className="text-sm text-gray-700 ml-4">
            <strong>Total Usage:</strong> {Math.round(summary.total_usage)} | <strong>Avg Time:</strong> {summary.average_time.toFixed(2)}s
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex gap-2 items-center">
          <Spinner /> <p>Loading...</p>
        </div>
      ) : (
        <>
          {renderLineCharts()}
          {renderTable()}
        </>
      )}
    </div>
  );
};

export default AnalyticsMgmt;
