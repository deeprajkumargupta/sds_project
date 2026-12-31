import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, SearchX, Award, ArrowLeft } from 'lucide-react';
import { certificateService } from '../services/certificateService';
import { formatDate } from '../../../utils/format';
import { Loader } from '../../../components/ui/Loader';

export const VerifyCertificatePage = () => {
  const { certificateId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    certificateService
      .verify(certificateId)
      .then(({ data }) => setResult(data.data))
      .catch(() => setResult({ valid: false, statusLabel: 'CERTIFICATE NOT FOUND', certificate: null }))
      .finally(() => setLoading(false));
  }, [certificateId]);

  if (loading) return <Loader text="Verifying certificate authenticity..." />;

  const isValid = result?.valid;
  const isRevoked = result?.statusLabel === 'REVOKED CERTIFICATE';
  const cert = result?.certificate;

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg card p-8 text-center space-y-5">
        <div
          className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${
            isValid
              ? 'bg-emerald-100 text-emerald-600'
              : isRevoked
              ? 'bg-rose-100 text-rose-600'
              : 'bg-slate-100 text-slate-500'
          }`}
        >
          {isValid ? (
            <ShieldCheck className="w-9 h-9" />
          ) : isRevoked ? (
            <ShieldAlert className="w-9 h-9" />
          ) : (
            <SearchX className="w-9 h-9" />
          )}
        </div>

        <div>
          <span
            className={`inline-block rounded-full px-3 py-1 text-xs font-bold tracking-wide ${
              isValid
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : isRevoked
                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                : 'bg-slate-100 text-slate-700 border border-slate-200'
            }`}
          >
            {result?.statusLabel}
          </span>
          <h1 className="text-xl font-bold text-slate-900 mt-3">
            {isValid
              ? 'Official Certificate Verified'
              : isRevoked
              ? 'This Certificate Has Been Revoked'
              : 'No Valid Certificate Found'}
          </h1>
          <p className="text-xs font-mono text-slate-500 mt-1">ID: {certificateId}</p>
        </div>

        {cert && (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 text-left space-y-2.5 text-sm">
            <div className="flex items-center gap-2 text-indigo-700 font-semibold pb-2 border-b border-slate-200">
              <Award className="w-4 h-4" />
              <span>Certificate Details</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Recipient</span>
              <span className="font-semibold text-slate-900">{cert.recipientName}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Event</span>
              <span className="font-medium text-slate-900 text-right">{cert.eventName}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Institution</span>
              <span className="font-medium text-slate-900 text-right">{cert.collegeName}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Issue Date</span>
              <span className="font-medium text-slate-900">{formatDate(cert.issueDate)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Status</span>
              <span className="font-semibold capitalize text-slate-900">{cert.status}</span>
            </div>
          </div>
        )}

        <Link to="/" className="btn-secondary inline-flex">
          <ArrowLeft className="w-4 h-4" />
          Back to College Event Hub
        </Link>
      </div>
    </div>
  );
};
