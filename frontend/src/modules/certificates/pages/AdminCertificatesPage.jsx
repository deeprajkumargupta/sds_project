import { useState, useEffect, useCallback } from 'react';
import { Upload, Sparkles, CheckCircle2, XCircle, Ban, Download, ExternalLink, LayoutTemplate } from 'lucide-react';
import { eventService } from '../../events/services/eventService';
import { certificateService } from '../services/certificateService';
import { TemplateEditor } from '../components/TemplateEditor';
import { useToast } from '../../../context/ToastContext';
import { formatDateTime, getErrorMessage } from '../../../utils/format';
import { Badge } from '../../../components/ui/Badge';
import { Loader } from '../../../components/ui/Loader';

export const AdminCertificatesPage = () => {
  const toast = useToast();
  const [tab, setTab] = useState('review'); // templates | generate | review
  const [events, setEvents] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [savingLayout, setSavingLayout] = useState(false);

  const [uploadName, setUploadName] = useState('');
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const loadBase = useCallback(async () => {
    setLoading(true);
    try {
      const [evRes, tplRes] = await Promise.all([
        eventService.getEvents({ includeAll: 'true' }),
        certificateService.getTemplates(),
      ]);
      const evList = evRes.data.data || [];
      const tplList = tplRes.data.data || [];
      setEvents(evList);
      setTemplates(tplList);
      if (evList.length > 0 && !selectedEventId) setSelectedEventId(evList[0]._id);
      if (tplList.length > 0 && !selectedTemplateId) setSelectedTemplateId(tplList[0]._id);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [selectedEventId, selectedTemplateId, toast]);

  useEffect(() => {
    loadBase();
  }, [loadBase]);

  const loadCertificates = useCallback(async () => {
    if (!selectedEventId) return;
    try {
      const { data } = await certificateService.getEventCertificates(selectedEventId);
      setCertificates(data.data || []);
    } catch {}
  }, [selectedEventId]);

  useEffect(() => {
    loadCertificates();
  }, [loadCertificates]);

  const handleUploadTemplate = async (e) => {
    e.preventDefault();
    if (!uploadFile) return toast.error('Please choose a PNG, JPG, or PDF file.');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('name', uploadName);
      fd.append('template', uploadFile);
      const { data } = await certificateService.uploadTemplate(fd);
      toast.success('Template uploaded! Configure field placement below.');
      setUploadName('');
      setUploadFile(null);
      await loadBase();
      setEditingTemplate(data.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleSaveLayout = async (layout) => {
    if (!editingTemplate) return;
    setSavingLayout(true);
    try {
      const { data } = await certificateService.updateTemplate(editingTemplate._id, layout);
      toast.success('Template layout saved');
      setEditingTemplate(data.data);
      loadBase();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingLayout(false);
    }
  };

  const handleGenerate = async () => {
    if (!selectedEventId || !selectedTemplateId) {
      return toast.error('Select both an event and a template.');
    }
    setGenerating(true);
    try {
      const { data } = await certificateService.generateForEvent(selectedEventId, {
        templateId: selectedTemplateId,
      });
      toast.success(data.message);
      setTab('review');
      loadCertificates();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setGenerating(false);
    }
  };

  const handleAction = async (id, action) => {
    try {
      const { data } = await certificateService[action](id);
      toast.success(data.message);
      loadCertificates();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDownload = async (cert) => {
    try {
      const res = await certificateService.downloadCertificate(cert._id);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${cert.certificateId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Loader text="Loading Certificate Management..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Certificate Management</h1>
        <p className="text-sm text-slate-500">
          Upload templates, generate personalized PDFs, approve/publish certificates, and manage revocations
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'review', label: 'Approval Queue & Issued' },
          { id: 'generate', label: 'Batch Generate' },
          { id: 'templates', label: 'Templates & Visual Editor' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              tab === t.id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB: Templates */}
      {tab === 'templates' && (
        <div className="space-y-6">
          <form onSubmit={handleUploadTemplate} className="card p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Template Name *</label>
              <input
                required
                className="input-field"
                placeholder="e.g. Standard Merit Certificate"
                value={uploadName}
                onChange={(e) => setUploadName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">File (PNG, JPG, PDF) *</label>
              <input
                required
                type="file"
                accept=".png,.jpg,.jpeg,.pdf"
                className="input-field"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
              />
            </div>
            <button type="submit" disabled={uploading} className="btn-primary">
              <Upload className="w-4 h-4" />
              {uploading ? 'Uploading...' : 'Upload Template'}
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {templates.map((tpl) => (
              <button
                key={tpl._id}
                onClick={() => setEditingTemplate(tpl)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium ${
                  editingTemplate?._id === tpl._id
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <LayoutTemplate className="w-4 h-4" />
                {tpl.name}
                <span className="text-[11px] uppercase text-slate-400">({tpl.templateFileType})</span>
              </button>
            ))}
          </div>

          {editingTemplate ? (
            <TemplateEditor template={editingTemplate} onSave={handleSaveLayout} saving={savingLayout} />
          ) : (
            <div className="card p-8 text-center text-sm text-slate-500">
              Select a template above (or upload a new one) to open the drag-and-drop visual editor.
            </div>
          )}
        </div>
      )}

      {/* TAB: Generate */}
      {tab === 'generate' && (
        <div className="card p-6 max-w-2xl space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Automated Batch Generation</h2>
            <p className="text-xs text-slate-500 mt-1">
              Generates an individual PDF certificate with a unique ID and QR verification code for every eligible attended student who does not already have an active certificate.
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Select Event</label>
            <select className="input-field" value={selectedEventId} onChange={(e) => setSelectedEventId(e.target.value)}>
              {events.map((ev) => (
                <option key={ev._id} value={ev._id}>{ev.title} ({ev.status})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Select Certificate Template</label>
            <select className="input-field" value={selectedTemplateId} onChange={(e) => setSelectedTemplateId(e.target.value)}>
              {templates.map((tpl) => (
                <option key={tpl._id} value={tpl._id}>{tpl.name} ({tpl.templateFileType.toUpperCase()})</option>
              ))}
            </select>
          </div>
          <button onClick={handleGenerate} disabled={generating || templates.length === 0} className="btn-primary">
            <Sparkles className="w-4 h-4" />
            {generating ? 'Generating PDFs...' : 'Generate Certificates for Eligible Attendees'}
          </button>
          {templates.length === 0 && (
            <p className="text-xs text-amber-600">Upload a certificate template in the Templates tab first.</p>
          )}
        </div>
      )}

      {/* TAB: Approval Queue */}
      {tab === 'review' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-slate-700">Event:</label>
            <select className="input-field max-w-sm" value={selectedEventId} onChange={(e) => setSelectedEventId(e.target.value)}>
              {events.map((ev) => (
                <option key={ev._id} value={ev._id}>{ev.title}</option>
              ))}
            </select>
          </div>

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3">Certificate ID</th>
                    <th className="px-5 py-3">Recipient</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Generated</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {certificates.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                        No certificates generated for this event yet.
                      </td>
                    </tr>
                  ) : (
                    certificates.map((cert) => (
                      <tr key={cert._id}>
                        <td className="px-5 py-3 font-mono text-xs text-indigo-700">{cert.certificateId}</td>
                        <td className="px-5 py-3">
                          <p className="font-medium text-slate-900">{cert.recipientName}</p>
                          <p className="text-xs text-slate-500">{cert.studentId?.email}</p>
                        </td>
                        <td className="px-5 py-3">
                          <Badge variant={cert.status}>{cert.status.replace('_', ' ')}</Badge>
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-500">{formatDateTime(cert.generatedAt)}</td>
                        <td className="px-5 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <button onClick={() => handleDownload(cert)} title="Download PDF" className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100">
                              <Download className="w-4 h-4" />
                            </button>
                            {cert.status === 'published' && (
                              <a href={`/verify/${cert.certificateId}`} target="_blank" rel="noreferrer" title="Public Verification" className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50">
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            )}
                            {['generated', 'pending_approval', 'rejected'].includes(cert.status) && (
                              <button onClick={() => handleAction(cert._id, 'approve')} title="Approve & Publish" className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50">
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                            )}
                            {['generated', 'pending_approval'].includes(cert.status) && (
                              <button onClick={() => handleAction(cert._id, 'reject')} title="Reject" className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50">
                                <XCircle className="w-4 h-4" />
                              </button>
                            )}
                            {cert.status === 'published' && (
                              <button onClick={() => handleAction(cert._id, 'revoke')} title="Revoke" className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50">
                                <Ban className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
