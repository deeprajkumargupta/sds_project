import { useState, useRef } from 'react';
import { Save, QrCode, Move } from 'lucide-react';
import { getBackendUrl } from '../../../utils/api';

const SAMPLE_VALUES = {
  studentName: 'Aarav Sharma',
  eventName: 'Hackathon 2027',
  eventDate: 'January 14, 2027',
  certificateId: 'CERT-2027-A1B2C3',
  issueDate: 'January 20, 2027',
  collegeName: 'NIT & Design',
};

export const TemplateEditor = ({ template, onSave, saving }) => {
  const canvasRef = useRef(null);
  const [fields, setFields] = useState(template.fieldConfigurations || []);
  const [qrConfig, setQrConfig] = useState(
    template.qrConfiguration || { enabled: true, x: 0.85, y: 0.78, size: 0.12 }
  );
  const [selectedKey, setSelectedKey] = useState(fields[0]?.key || 'studentName');
  const [dragging, setDragging] = useState(null);

  const selectedField = fields.find((f) => f.key === selectedKey);

  const handlePointerMove = (e) => {
    if (!dragging || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.min(0.98, Math.max(0.02, (e.clientX - rect.left) / rect.width));
    const y = Math.min(0.98, Math.max(0.02, (e.clientY - rect.top) / rect.height));

    if (dragging === '__QR__') {
      setQrConfig((prev) => ({ ...prev, x: Number(x.toFixed(3)), y: Number(y.toFixed(3)) }));
    } else {
      setFields((prev) =>
        prev.map((f) => (f.key === dragging ? { ...f, x: Number(x.toFixed(3)), y: Number(y.toFixed(3)) } : f))
      );
    }
  };

  const updateSelected = (patch) => {
    setFields((prev) => prev.map((f) => (f.key === selectedKey ? { ...f, ...patch } : f)));
  };

  const isPdf = template.templateFileType === 'pdf';
  const fileUrl = getBackendUrl(template.templateFileUrl);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Visual Drag-and-Drop Canvas */}
      <div className="xl:col-span-2 card p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <Move className="w-4 h-4 text-indigo-600" />
            Drag placeholders to position them (normalized coordinates saved automatically)
          </p>
        </div>

        <div
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerUp={() => setDragging(null)}
          onPointerLeave={() => setDragging(null)}
          className="relative w-full aspect-[1.414/1] rounded-lg border-2 border-dashed border-slate-300 bg-slate-100 overflow-hidden select-none"
        >
          {isPdf ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-indigo-50 text-slate-500 p-6 text-center">
              <p className="font-semibold text-slate-700">PDF Template: {template.name}</p>
              <p className="text-xs mt-1">Normalized overlay canvas (A4 landscape ratio)</p>
            </div>
          ) : (
            <img src={fileUrl} alt={template.name} className="w-full h-full object-contain pointer-events-none" />
          )}

          {fields.map((f) => (
            <div
              key={f.key}
              onPointerDown={() => {
                setSelectedKey(f.key);
                setDragging(f.key);
              }}
              style={{
                left: `${f.x * 100}%`,
                top: `${f.y * 100}%`,
                transform: 'translate(-50%, -50%)',
                color: f.color,
                fontWeight: f.fontWeight,
                fontSize: `${Math.max(10, Math.round(f.fontSize * 0.55))}px`,
                fontFamily: f.fontFamily === 'Times' ? 'Georgia, serif' : 'sans-serif',
              }}
              className={`absolute cursor-move whitespace-nowrap rounded px-2 py-0.5 border transition ${
                selectedKey === f.key
                  ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/30'
                  : 'border-dashed border-slate-400/70 bg-white/50 hover:bg-white/80'
              }`}
            >
              {SAMPLE_VALUES[f.key] || f.label}
            </div>
          ))}

          {qrConfig.enabled && (
            <div
              onPointerDown={() => setDragging('__QR__')}
              style={{
                left: `${qrConfig.x * 100}%`,
                top: `${qrConfig.y * 100}%`,
                width: `${(qrConfig.size || 0.12) * 100}%`,
                aspectRatio: '1 / 1',
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute cursor-move bg-white/90 border-2 border-indigo-600 rounded flex flex-col items-center justify-center shadow"
            >
              <QrCode className="w-2/3 h-2/3 text-slate-900" />
            </div>
          )}
        </div>
      </div>

      {/* Field Controls Panel */}
      <div className="card p-5 space-y-5">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-2">Dynamic Fields</h3>
          <div className="flex flex-wrap gap-1.5">
            {fields.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setSelectedKey(f.key)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium border transition ${
                  selectedKey === f.key
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {selectedField && (
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <h4 className="text-xs font-semibold text-slate-500 uppercase">Style: {selectedField.label}</h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-600 mb-1">Font Size</label>
                <input
                  type="number"
                  min={8}
                  max={100}
                  className="input-field"
                  value={selectedField.fontSize}
                  onChange={(e) => updateSelected({ fontSize: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Weight</label>
                <select
                  className="input-field"
                  value={selectedField.fontWeight}
                  onChange={(e) => updateSelected({ fontWeight: e.target.value })}
                >
                  <option value="normal">Normal</option>
                  <option value="bold">Bold</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Font Family</label>
                <select
                  className="input-field"
                  value={selectedField.fontFamily}
                  onChange={(e) => updateSelected({ fontFamily: e.target.value })}
                >
                  <option value="Helvetica">Helvetica</option>
                  <option value="Times">Times</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Align</label>
                <select
                  className="input-field"
                  value={selectedField.align}
                  onChange={(e) => updateSelected({ align: e.target.value })}
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-600 mb-1">Text Color</label>
              <input
                type="color"
                className="h-9 w-full rounded border border-slate-300 cursor-pointer"
                value={selectedField.color}
                onChange={(e) => updateSelected({ color: e.target.value })}
              />
            </div>
          </div>
        )}

        <div className="space-y-3 border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-slate-500 uppercase">QR Verification Code</h4>
            <input
              type="checkbox"
              checked={qrConfig.enabled}
              onChange={(e) => setQrConfig({ ...qrConfig, enabled: e.target.checked })}
            />
          </div>
          {qrConfig.enabled && (
            <div>
              <label className="block text-xs text-slate-600 mb-1">QR Size ({Math.round(qrConfig.size * 100)}%)</label>
              <input
                type="range"
                min={0.06}
                max={0.22}
                step={0.01}
                className="w-full"
                value={qrConfig.size}
                onChange={(e) => setQrConfig({ ...qrConfig, size: Number(e.target.value) })}
              />
            </div>
          )}
        </div>

        <button
          onClick={() => onSave({ fieldConfigurations: fields, qrConfiguration: qrConfig })}
          disabled={saving}
          className="btn-primary w-full"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving Layout...' : 'Save Template Layout'}
        </button>
      </div>
    </div>
  );
};
