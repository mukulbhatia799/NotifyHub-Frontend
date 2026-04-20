import { useState } from 'react';
import { publishEventApi } from '../api/events';
import { useToast } from '../components/Toast';
import { isValidJSON } from '../utils/formatters';

const EVENT_TYPES = ['ORDER_PLACED', 'PAYMENT_FAILED', 'USER_SIGNUP', 'CUSTOM'];
const CHANNELS = ['WEBSOCKET', 'EMAIL'];

const initialForm = {
  eventType: EVENT_TYPES[0],
  tenantId: '',
  payload: '',
  channels: ['WEBSOCKET'],
};

const PublishEvent = () => {
  const { addToast } = useToast();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.tenantId.trim()) e.tenantId = 'Tenant ID is required';
    if (!form.payload.trim()) e.payload = 'Payload is required';
    else if (!isValidJSON(form.payload)) e.payload = 'Must be valid JSON';
    if (form.channels.length === 0) e.channels = 'Select at least one channel';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setSubmitting(true);

    try {
      const { data } = await publishEventApi({
        eventType: form.eventType,
        tenantId: form.tenantId,
        payload: form.payload,
        channels: form.channels,
      });
      addToast(`Event published! ID: ${data.eventId || data.id}`, 'success');
      setForm(initialForm);
    } catch (err) {
      if (err.response?.status === 429) {
        addToast('Rate limit hit. Please wait a minute.', 'error');
      } else {
        addToast(err.response?.data?.message || 'Failed to publish event', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const toggleChannel = (ch) => {
    setForm((f) => ({
      ...f,
      channels: f.channels.includes(ch)
        ? f.channels.filter((c) => c !== ch)
        : [...f.channels, ch],
    }));
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Publish Event</h1>
        <p className="text-sm text-gray-500 mt-0.5">Send an event to subscribed channels</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Event Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Event Type</label>
            <select
              value={form.eventType}
              onChange={(e) => setForm((f) => ({ ...f, eventType: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {EVENT_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* Tenant ID */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tenant ID</label>
            <input
              type="text"
              value={form.tenantId}
              onChange={(e) => setForm((f) => ({ ...f, tenantId: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.tenantId ? 'border-red-400' : 'border-gray-300'
              }`}
              placeholder="e.g. tenant-123"
            />
            {errors.tenantId && <p className="text-xs text-red-500 mt-1">{errors.tenantId}</p>}
          </div>

          {/* Payload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Payload <span className="text-gray-400 font-normal">(JSON)</span>
            </label>
            <textarea
              rows={6}
              value={form.payload}
              onChange={(e) => setForm((f) => ({ ...f, payload: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y ${
                errors.payload ? 'border-red-400' : 'border-gray-300'
              }`}
              placeholder={'{\n  "orderId": "ORD-001",\n  "amount": 99.99\n}'}
            />
            {errors.payload && <p className="text-xs text-red-500 mt-1">{errors.payload}</p>}
          </div>

          {/* Channels */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Channels</label>
            <div className="flex gap-4">
              {CHANNELS.map((ch) => (
                <label key={ch} className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.channels.includes(ch)}
                    onChange={() => toggleChannel(ch)}
                    className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{ch}</span>
                </label>
              ))}
            </div>
            {errors.channels && <p className="text-xs text-red-500 mt-1">{errors.channels}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {submitting && (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}
            {submitting ? 'Publishing…' : 'Publish Event'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PublishEvent;
