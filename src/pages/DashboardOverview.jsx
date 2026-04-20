import { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { getEventLogsApi } from '../api/events';
import { getSubscriptionsApi } from '../api/subscriptions';

const StatCard = ({ label, value, color, icon }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4">
    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-xs text-gray-500 font-medium">{label}</p>
      <p className="text-2xl font-bold text-gray-900 mt-0.5">
        {value === null ? (
          <span className="inline-block w-16 h-7 bg-gray-200 animate-pulse rounded" />
        ) : (
          value
        )}
      </p>
    </div>
  </div>
);

const buildChartData = (logs) => {
  const now = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    return {
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      date: d.toDateString(),
      count: 0,
    };
  });

  logs.forEach((log) => {
    const logDate = new Date(log.createdAt).toDateString();
    const day = days.find((d) => d.date === logDate);
    if (day) day.count += 1;
  });

  return days.map(({ label, count }) => ({ date: label, events: count }));
};

const DashboardOverview = () => {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loadingChart, setLoadingChart] = useState(true);

  useEffect(() => {
    // Fetch a large page to derive stats from event statuses
    Promise.all([
      getEventLogsApi(0, 200),
      getSubscriptionsApi(),
    ])
      .then(([eventsRes, subsRes]) => {
        const logs = eventsRes.data.content || eventsRes.data || [];
        const subs = subsRes.data.content || subsRes.data || [];

        setStats({
          totalPublished: eventsRes.data.totalElements ?? logs.length,
          delivered: logs.filter((e) => e.status === 'DELIVERED').length,
          failed: logs.filter((e) => e.status === 'FAILED').length,
          activeSubscriptions: subs.filter((s) => s.active).length,
        });

        setChartData(buildChartData(logs));
      })
      .catch(() => {
        setStats({ totalPublished: 0, delivered: 0, failed: 0, activeSubscriptions: 0 });
        setChartData(buildChartData([]));
      })
      .finally(() => setLoadingChart(false));
  }, []);

  const STAT_CARDS = [
    {
      label: 'Total Events Published',
      value: stats?.totalPublished ?? null,
      color: 'bg-blue-100 text-blue-600',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>,
    },
    {
      label: 'Delivered Successfully',
      value: stats?.delivered ?? null,
      color: 'bg-green-100 text-green-600',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>,
    },
    {
      label: 'Failed Events',
      value: stats?.failed ?? null,
      color: 'bg-red-100 text-red-600',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>,
    },
    {
      label: 'Active Subscriptions',
      value: stats?.activeSubscriptions ?? null,
      color: 'bg-purple-100 text-purple-600',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">Real-time event overview</p>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {STAT_CARDS.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Events Published — Last 7 Days</h2>
        {loadingChart ? (
          <div className="h-52 flex items-center justify-center">
            <div className="w-6 h-6 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
                labelStyle={{ fontWeight: 600 }}
              />
              <Line
                type="monotone"
                dataKey="events"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ r: 3, fill: '#3b82f6' }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default DashboardOverview;
