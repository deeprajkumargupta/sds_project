import { Link } from 'react-router-dom';
import { Award, Download, ShieldCheck, Calendar } from 'lucide-react';
import { useMyCertificates } from '../hooks/useCertificates';
import { certificateService } from '../services/certificateService';
import { useToast } from '../../../context/ToastContext';
import { formatDate, getErrorMessage } from '../../../utils/format';
import { Loader } from '../../../components/ui/Loader';
import { EmptyState } from '../../../components/ui/EmptyState';

export const MyCertificatesPage = () => {
  const { certificates, loading } = useMyCertificates();
  const toast = useToast();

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

  if (loading) return <Loader text="Loading your certificates..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Certificates</h1>
        <p className="text-sm text-slate-500">Download your official PDF certificates and open their public verification links</p>
      </div>

      {certificates.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No certificates published yet"
          description="Attend completed events and once the admin approves and publishes your certificate, it will appear here."
          action={<Link to="/events" className="btn-primary">Browse Events</Link>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {certificates.map((cert) => (
            <div key={cert._id} className="card p-5 flex flex-col justify-between gap-4 border-t-4 border-t-indigo-600">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                    <ShieldCheck className="w-3 h-3" /> Verified
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-3">{cert.eventId?.title || 'Event Certificate'}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{cert.eventId?.collegeId?.name}</p>
                <p className="text-xs font-mono text-indigo-700 mt-2">{cert.certificateId}</p>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Issued {formatDate(cert.publishedAt || cert.generatedAt)}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                <button onClick={() => handleDownload(cert)} className="btn-primary text-xs flex-1">
                  <Download className="w-4 h-4" />
                  Download PDF
                </button>
                <Link to={`/verify/${cert.certificateId}`} className="btn-secondary text-xs">
                  Verify
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
