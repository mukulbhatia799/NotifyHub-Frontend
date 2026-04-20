import { useState, useEffect, useCallback } from 'react';
import { getEventLogsApi, getEventByIdApi } from '../api/events';
import { formatDate } from '../utils/formatters';
import { SkeletonTable, EmptyState } from '../components/Skeleton';
import { useToast } from '../components/Toast';

const STATUS_STYLES = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  QUEUED: 'bg-blue-100 text-blue-700',
  DELIVERED: 'bg-green-100 text-green-700',
  FAILED: 'bg-red-100 text-red-700',
};

const StatusBadge = ({ status }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[status] || 'bg-gray-100 text-gray-600'}`}>
    {status}
  </span>
);

const DELIVERY_STYLES = {
  DELIVERED: 'text-green-600',
  FAILED: 'text-red-500',
  PENDING: 'text-yellow-600',
};

const SlideOver = ({ event, onClose }) => {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!event?.id) return;
    getEventByIdApi(event.id)
      .then(({ data }) => setDetail(data))
      .catch(() => setDetail(event))
      .finally(() => setLoading(false));
  }, [event?.id]);

  const payloadStr = (() => {
    const src = detail?.payload ?? event?.payload;
    if (!src) return '{}';
    try {
      return JSON.stringify(typeof src === 'string' ? JSON.parse(src) : src, null, 2);
    } catch {
      return String(src);
    }
  })();

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/20 z-40"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed right-0 top-0 h-full w-[480px] bg-white z-50 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">Event Detail</h2>
            <p className="text-xs text-gray-400 mt-0.5 font-mono">{event.id}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {loading ? (
            <div className="flex items-center justify-center h-24">
              <div className="w-6 h-6 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {/* Meta */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-gray-400">Event Type</p>
                  <p className="font-mono font-medium text-gray-800 mt-0.5">{event.eventType}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Tenant ID</p>
                  <p className="font-medium text-gray-800 mt-0.5">{event.tenantId}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Status</p>
                  <div className="mt-0.5"><StatusBadge status={event.status} /></div>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Created At</p>
                  <p className="text-gray-700 mt-0.5 text-xs">{formatDate(event.createdAt)}</p>
                </div>
              </div>

              {/* Payload */}
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Payload</p>
                <pre className="bg-gray-50 rounded-lg p-3 text-xs font-mono text-gray-700 overflow-x-auto border border-gray-200 whitespace-pre-wrap break-all">
                  {payloadStr}
                </pre>
              </div>

              {/* Notification Logs */}
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Notification Logs</p>
                {(detail?.notificationLogs || detail?.logs || []).length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-6">No notification logs</p>
                ) : (
                  <div className="space-y-2">
                    {(detail?.notificationLogs || detail?.logs || []).map((log, i) => (
                      <div key={i} className="border border-gray-200 rounded-lg p-3 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-gray-700">{log.channel}</span>
                          <span className={`text-xs font-medium ${DELIVERY_STYLES[log.deliveryStatus] || 'text-gray-500'}`}>
                            {log.deliveryStatus}
                          </span>
                        </div>
                        <div className="mt-1.5 flex gap-4 text-xs text-gray-400">
                          <span>Attempts: {log.attemptCount ?? 0}</span>
                          {log.lastAttemptAt && <span>Last: {formatDate(log.lastAttemptAt)}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

const EventLogs = () => {
  const { addToast } = useToast();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [selected, setSelected] = useState(null);

  const fetchLogs = useCallback(
    (p) => {
      setLoading(true);
      getEventLogsApi(p, 10)
        .then(({ data }) => {
          setLogs(data.content || data || []);
          setTotalPages(data.totalPages ?? 1);
        })
        .catch(() => addToast('Failed to load event logs', 'error'))
        .finally(() => setLoading(false));
    },
    [addToast]
  );

  useEffect(() => { fetchLogs(page); }, [page, fetchLogs]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Event Logs</h1>
        <p className="text-sm text-gray-500 mt-0.5">Browse and inspect published events</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Event Type</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Tenant ID</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Status</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Created At</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <SkeletonTable rows={3} cols={4} />
            ) : logs.length === 0 ? (
              <EmptyState message="No events found" />
            ) : (
              logs.map((log) => (
                <tr
                  key={log.id}
                  onClick={() => setSelected(log)}
                  className="hover:bg-blue-50 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 font-mono text-xs text-gray-700">{log.eventType}</td>
                  <td className="px-4 py-3 text-gray-600">{log.tenantId}</td>
                  <td className="px-4 py-3"><StatusBadge status={log.status} /></td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{formatDate(log.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <span className="text-xs text-gray-500">
              Page {page + 1} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {selected && (
        <SlideOver event={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
};

export default EventLogs;
