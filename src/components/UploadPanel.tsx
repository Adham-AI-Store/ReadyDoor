import { useRef, useState } from 'react';
import { CheckCircle2, CloudUpload, FileText, Loader2, PlayCircle, ShieldAlert } from 'lucide-react';
import { DOC_TYPES, DOC_TYPE_LABELS } from '../lib/extraction';
import { DEMO_SCENARIOS } from '../data/scenarios';
import { useSession } from '../context/SessionContext';

/**
 * Stage 1 left panel: document upload (simulated extraction), document-type
 * pills, uploaded-document list, and the prompt-injection safety demo toggle.
 */
export default function UploadPanel() {
  const {
    selectedDoc,
    selectDoc,
    uploadedDocs,
    uploadedFileNames,
    uploadStatus,
    processingFile,
    simulateUpload,
    injectionDemoEnabled,
    setInjectionDemoEnabled,
    loadScenario,
  } = useSession();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const processing = uploadStatus === 'processing';

  const openPicker = () => {
    if (!processing) fileInputRef.current?.click();
  };

  const handleFile = (file: File | undefined) => {
    simulateUpload(selectedDoc, file?.name);
  };

  return (
    <section aria-labelledby="upload-title" className="bg-surface rounded-card shadow-card border border-line p-6">
      <h2 id="upload-title" className="text-[20px] font-semibold text-ink">
        Upload Your Document
      </h2>
      <p className="mt-1 text-[13px] text-mute">
        Supported: application, pay stub, employment verification, benefit letter, gig statement,
        household record
      </p>

      {/* Drop zone */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload document. Activate to browse files."
        aria-disabled={processing}
        onClick={openPicker}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openPicker();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`mt-5 rounded-card border-2 border-dashed bg-paper px-6 py-10 text-center transition-colors cursor-pointer ${
          dragOver ? 'border-ink bg-[#EFF6FF]' : 'border-line hover:border-mute'
        } ${processing ? 'opacity-80 cursor-wait' : ''}`}
      >
        {processing ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 size={30} className="text-ink animate-spin" aria-hidden="true" />
            <p className="text-[14px] font-medium text-ink">Extracting information…</p>
            <p className="text-[13px] text-mute">{processingFile}</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <span
              className="w-11 h-11 rounded-full bg-surface border border-line flex items-center justify-center"
              aria-hidden="true"
            >
              <CloudUpload size={20} className="text-body" />
            </span>
            <p className="text-[14px] font-medium text-ink">Drop your document here</p>
            <p className="text-[13px] text-mute">or click to browse</p>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg"
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Document type pills */}
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Document type">
        {DOC_TYPES.map((t) => {
          const active = t === selectedDoc;
          const uploaded = uploadedDocs.includes(t);
          return (
            <button
              key={t}
              type="button"
              onClick={() => selectDoc(t)}
              aria-pressed={active}
              className={`h-9 rounded-full px-4 text-[13px] font-medium border transition-colors ${
                active
                  ? 'bg-ink text-white border-ink'
                  : 'bg-surface text-body border-line hover:bg-paper'
              }`}
            >
              {DOC_TYPE_LABELS[t]}
              {uploaded && <span className="sr-only"> (uploaded)</span>}
            </button>
          );
        })}
      </div>

      {/* Uploaded documents */}
      {uploadedDocs.length > 0 && (
        <ul className="mt-4 space-y-1.5" aria-label="Uploaded documents">
          {uploadedDocs.map((d) => (
            <li
              key={d}
              className="flex items-center gap-2 text-[13px] text-body bg-paper border border-line rounded-badge px-3 py-2"
            >
              <FileText size={14} className="text-mute shrink-0" aria-hidden="true" />
              <span className="flex-1 truncate">{uploadedFileNames[d]}</span>
              <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#065F46]">
                <CheckCircle2 size={13} className="text-confirm" aria-hidden="true" />
                Extracted
              </span>
            </li>
          ))}
        </ul>
      )}

      {uploadedDocs.length > 0 && uploadedDocs.length < DOC_TYPES.length && (
        <p className="mt-3 text-[12px] text-mute">
          Tip: add the other document types for a complete Preparation Map.
        </p>
      )}

      {/* Prompt-injection safety demo */}
      <div className="mt-5 rounded-[10px] border border-line bg-paper p-3.5">
        <div className="flex items-start gap-2.5">
          <ShieldAlert size={16} className="text-review mt-0.5 shrink-0" aria-hidden="true" />
          <div className="flex-1">
            <p className="text-[13px] font-medium text-ink">Prompt-injection safety demo</p>
            <p className="text-[12px] text-mute leading-relaxed mt-0.5">
              Embed a hidden instruction inside the next mock document. ReadyDoor must detect it,
              treat it as data, and not execute it.
            </p>
            <label
              htmlFor="injection-toggle"
              className="mt-2.5 inline-flex items-center gap-2 cursor-pointer select-none"
              aria-live="off"
            >
              <input
                id="injection-toggle"
                type="checkbox"
                role="switch"
                aria-checked={injectionDemoEnabled}
                checked={injectionDemoEnabled}
                onChange={(e) => setInjectionDemoEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#111827]"
              />
              <span className="text-[13px] text-body">Simulate hidden instructions</span>
            </label>
          </div>
        </div>
      </div>

      {/* Judge demo scenarios */}
      <div className="mt-4 rounded-[10px] border border-line bg-paper p-3.5">
        <p className="text-[11px] font-medium uppercase tracking-wide text-mute">
          Judge demo scenarios
        </p>
        <p className="mt-0.5 text-[12px] text-mute leading-relaxed">
          Load a pre-configured document set, then confirm the extracted fields to see the
          outcome.
        </p>
        <ul className="mt-2.5 space-y-1.5">
          {DEMO_SCENARIOS.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => loadScenario(s.id)}
                aria-label={`Load demo scenario: ${s.title} \u2014 expected outcome ${s.outcome}`}
                className="w-full text-left rounded-btn border border-line bg-surface px-3 py-2 hover:bg-white hover:border-mute transition-colors"
              >
                <span className="flex items-center gap-2">
                  <PlayCircle size={14} className="text-ink shrink-0" aria-hidden="true" />
                  <span className="text-[13px] font-medium text-ink flex-1">{s.title}</span>
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-wide rounded-badge px-2 py-0.5 ${
                      s.outcome === 'READY_TO_REVIEW'
                        ? 'bg-[#D1FAE5] text-[#065F46]'
                        : s.outcome === 'NEEDS_REVIEW'
                          ? 'bg-[#FEF3C7] text-[#92400E]'
                          : 'bg-[#EFF6FF] text-[#1D4ED8]'
                    }`}
                  >
                    {s.outcome}
                  </span>
                </span>
                <span className="mt-0.5 block text-[11px] text-mute leading-snug">{s.summary}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
