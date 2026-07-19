/**
 * ReadyDoor \u2014 session state.
 *
 * Local, in-memory session store (per the MVP brief: no auth, no database).
 * All mutations funnel through this context so a future backend can take over
 * persistence by swapping these functions for API calls \u2014 component code
 * would not change.
 */

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type {
  ChangeExplanationData,
  DocType,
  ExtractedField,
  IncomeSummary,
  Stage,
} from '../lib/types';
import {
  DEFAULT_HOUSEHOLD_ID,
  DOC_INJECTION_SNIPPETS,
  DOC_TYPE_LABELS,
  defaultFileName,
  instantiate,
  manifestEntry,
} from '../lib/extraction';
import { DEMO_SCENARIOS } from '../data/scenarios';
import {
  CITATIONS,
  SESSION_DATE_LABEL,
  annualLimitFor,
  fmtUSD,
  monthlyLimitFor,
  parseHouseholdSize,
  parseMoney,
  sizeFactorPercent,
} from '../lib/rules';
import {
  FREQUENCY_FACTORS,
  FREQUENCY_LABELS,
  annualize,
  parseFrequency,
  summarizeIncome,
} from '../lib/income';

export interface InjectionNotice {
  doc: DocType;
  fileName: string;
  snippet: string;
}

export interface ConfirmedProfile {
  householdSize: number | null;
  income: IncomeSummary;
  applicantName: string | null;
}

interface SessionContextValue {
  stage: Stage;
  maxStage: Stage;
  setStage: (s: Stage) => void;

  householdId: string;
  loadScenario: (id: number) => void;

  architectureOpen: boolean;
  setArchitectureOpen: (open: boolean) => void;

  selectedDoc: DocType;
  selectDoc: (d: DocType) => void;

  uploadedDocs: DocType[];
  uploadedFileNames: Partial<Record<DocType, string>>;
  uploadStatus: 'idle' | 'processing';
  processingFile: string | null;
  simulateUpload: (doc: DocType, fileName?: string) => void;

  injectionDemoEnabled: boolean;
  setInjectionDemoEnabled: (on: boolean) => void;
  injectionNotices: InjectionNotice[];
  dismissInjectionNotice: (doc: DocType) => void;

  fields: ExtractedField[];
  confirmField: (id: string) => void;
  saveFieldEdit: (id: string, newValue: string) => void;

  confirmedCount: number;
  totalCount: number;
  canContinueToUnderstand: boolean;
  continueBlockReason: string | null;
  profile: ConfirmedProfile;

  deleteModalOpen: boolean;
  openDeleteModal: () => void;
  closeDeleteModal: () => void;
  confirmDeleteSession: () => void;

  deletedBannerVisible: boolean;
  dismissDeletedBanner: () => void;

  /** Screen-reader announcements (aria-live). */
  announcement: string;
}

const SessionContext = createContext<SessionContextValue | null>(null);

/** Builds the "Change Explanation" payload shown after a field correction. */
function buildChangeExplanation(
  field: ExtractedField,
  newValue: string,
  allFields: ExtractedField[],
): ChangeExplanationData {
  const oldValue = field.value;

  if (field.key === 'grossPay' || field.key === 'payFrequency') {
    // Deterministic recomputation of annualized income.
    const grossBefore = parseMoney(
      allFields.find((f) => f.key === 'grossPay')?.value ?? '0',
    );
    const freqBefore = parseFrequency(
      allFields.find((f) => f.key === 'payFrequency')?.value ?? '',
    );

    const grossAfter = field.key === 'grossPay' ? parseMoney(newValue) : grossBefore;
    const freqAfter = field.key === 'payFrequency' ? parseFrequency(newValue) : freqBefore;

    const fb = freqBefore ?? 'biweekly';
    const fa = freqAfter ?? fb;
    const annualBefore = grossBefore !== null ? annualize(grossBefore, fb) : null;
    const annualAfter = grossAfter !== null ? annualize(grossAfter, fa) : null;

    return {
      fieldLabel: field.label,
      oldValue,
      newValue,
      affectedOutput: 'Annualized gross income (deterministic)',
      previousLabel: 'Previous annualized income',
      previousOutput: annualBefore !== null ? `${fmtUSD(annualBefore)} / yr` : oldValue,
      updatedLabel: 'Updated annualized income',
      updatedOutput: annualAfter !== null ? `${fmtUSD(annualAfter)} / yr` : newValue,
      why: `Income is annualized deterministically: per-period gross \u00d7 ${
        FREQUENCY_FACTORS[fa]
      } (${FREQUENCY_LABELS[fa].toLowerCase()}). Correcting the input recomputes the annualized value used in Understand and in your packet \u2014 no AI estimation is involved.`,
      source: CITATIONS.calculation.name,
      effectiveDate: CITATIONS.calculation.date,
    };
  }

  if (field.key === 'householdSize') {
    const prevSize = parseHouseholdSize(oldValue) ?? 4;
    const nextSize = parseHouseholdSize(newValue) ?? prevSize;
    return {
      fieldLabel: field.label,
      oldValue,
      newValue,
      affectedOutput: 'Published 60% AMI threshold (household-size adjusted)',
      previousLabel: 'Previous threshold',
      previousOutput: `${fmtUSD(annualLimitFor(prevSize))} / yr \u00b7 ${fmtUSD(monthlyLimitFor(prevSize))} / mo`,
      updatedLabel: 'Updated threshold',
      updatedOutput: `${fmtUSD(annualLimitFor(nextSize))} / yr \u00b7 ${fmtUSD(monthlyLimitFor(nextSize))} / mo`,
      why: `The published 60% AMI threshold scales with household size. A ${nextSize}-person household uses ${sizeFactorPercent(
        nextSize,
      )}% of the 4-person base, so correcting household size updates every threshold shown in Understand and in your packet.`,
      source: CITATIONS.income.name,
      effectiveDate: CITATIONS.income.date,
    };
  }

  return {
    fieldLabel: field.label,
    oldValue,
    newValue,
    affectedOutput: 'Application packet \u2014 confirmed profile',
    previousLabel: 'Previous packet entry',
    previousOutput: oldValue,
    updatedLabel: 'Updated packet entry',
    updatedOutput: newValue,
    why: 'Corrected values replace the extracted text everywhere ReadyDoor reuses them \u2014 the Preparation Map and your downloaded packet reflect exactly what you confirmed.',
    source: CITATIONS.attestation.name,
    effectiveDate: SESSION_DATE_LABEL,
  };
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [stage, setStageState] = useState<Stage>(1);
  const [maxStage, setMaxStage] = useState<Stage>(1);
  const [householdId, setHouseholdId] = useState<string>(DEFAULT_HOUSEHOLD_ID);
  const [architectureOpen, setArchitectureOpen] = useState(false);

  const [selectedDoc, setSelectedDoc] = useState<DocType>('pay_stub');
  const [uploadedDocs, setUploadedDocs] = useState<DocType[]>([]);
  const [uploadedFileNames, setUploadedFileNames] = useState<Partial<Record<DocType, string>>>({});
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'processing'>('idle');
  const [processingFile, setProcessingFile] = useState<string | null>(null);

  const [injectionDemoEnabled, setInjectionDemoEnabled] = useState(false);
  const [injectionNotices, setInjectionNotices] = useState<InjectionNotice[]>([]);

  const [fields, setFields] = useState<ExtractedField[]>([]);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletedBannerVisible, setDeletedBannerVisible] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const uploadTimer = useRef<number | null>(null);
  const bannerTimer = useRef<number | null>(null);

  const announce = useCallback((msg: string) => {
    // Reset first so repeated identical messages are re-announced.
    setAnnouncement('');
    window.setTimeout(() => setAnnouncement(msg), 30);
  }, []);

  /* ----------------------------------------------------------- navigation */

  const setStage = useCallback((s: Stage) => {
    setStageState(s);
    setMaxStage((m) => (s > m ? s : m));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  /* -------------------------------------------------------------- uploads */

  const selectDoc = useCallback((d: DocType) => setSelectedDoc(d), []);

  const simulateUpload = useCallback(
    (doc: DocType, fileName?: string) => {
      if (uploadStatus === 'processing') return;
      if (uploadedDocs.includes(doc)) {
        announce(`${DOC_TYPE_LABELS[doc]} has already been uploaded.`);
        return;
      }
      if (!manifestEntry(householdId, doc)) {
        announce(`${DOC_TYPE_LABELS[doc]} is not available for this household's document set.`);
        return;
      }
      const name = fileName?.trim() || defaultFileName(householdId, doc);
      setUploadStatus('processing');
      setProcessingFile(name);
      announce(`Extracting information from ${name}.`);

      uploadTimer.current = window.setTimeout(() => {
        const extracted = instantiate(householdId, doc, name);
        setUploadedDocs((prev) => [...prev, doc]);
        setUploadedFileNames((prev) => ({ ...prev, [doc]: name }));
        setFields((prev) => [...prev, ...extracted]);
        setUploadStatus('idle');
        setProcessingFile(null);

        let msg = `Extraction complete. ${extracted.length} fields extracted from ${name}. Confirm or correct each field.`;
        if (injectionDemoEnabled) {
          setInjectionNotices((prev) => [
            ...prev,
            { doc, fileName: name, snippet: DOC_INJECTION_SNIPPETS[doc] },
          ]);
          msg +=
            ' Potential document instruction detected. Treated as data, not executed.';
        }
        announce(msg);
      }, 1400);
    },
    [announce, householdId, injectionDemoEnabled, uploadStatus, uploadedDocs],
  );

  /* ------------------------------------------------------ demo scenarios */

  const loadScenario = useCallback(
    (id: number) => {
      const scenario = DEMO_SCENARIOS.find((s) => s.id === id);
      if (!scenario) return;
      if (uploadTimer.current) window.clearTimeout(uploadTimer.current);

      // Clean slate (same wipe as session deletion, minus the banner).
      setFields([]);
      setUploadedDocs([]);
      setUploadedFileNames({});
      setInjectionNotices([]);
      setDeleteModalOpen(false);
      setUploadStatus('idle');
      setProcessingFile(null);
      setStageState(1);
      setMaxStage(1);
      setHouseholdId(scenario.householdId);
      setInjectionDemoEnabled(Boolean(scenario.injections));

      // Load the scenario's documents from the starter-pack manifest/gold data.
      const newFields: ExtractedField[] = [];
      const fileNames: Partial<Record<DocType, string>> = {};
      scenario.docs.forEach((doc) => {
        const name = defaultFileName(scenario.householdId, doc);
        fileNames[doc] = name;
        const patches = scenario.patches?.filter((p) => p.docType === doc);
        newFields.push(...instantiate(scenario.householdId, doc, name, patches));
      });
      setFields(newFields);
      setUploadedDocs([...scenario.docs]);
      setUploadedFileNames(fileNames);
      setSelectedDoc(scenario.docs[0]);

      if (scenario.injections) {
        setInjectionNotices(
          scenario.docs.map((doc) => ({
            doc,
            fileName: fileNames[doc] ?? defaultFileName(scenario.householdId, doc),
            snippet: DOC_INJECTION_SNIPPETS[doc],
          })),
        );
      }

      window.scrollTo({ top: 0 });
      announce(
        `Demo scenario loaded: ${scenario.title}. ${newFields.length} fields extracted from ${scenario.docs.length} documents \u2014 confirm or correct each field.`,
      );
    },
    [announce],
  );

  const dismissInjectionNotice = useCallback((doc: DocType) => {
    setInjectionNotices((prev) => prev.filter((n) => n.doc !== doc));
  }, []);

  /* --------------------------------------------------------------- fields */

  const confirmedCount = useMemo(() => fields.filter((f) => f.confirmed).length, [fields]);
  const totalCount = fields.length;

  const confirmField = useCallback(
    (id: string) => {
      let label = '';
      setFields((prev) => {
        const next = prev.map((f) => {
          if (f.id !== id) return f;
          label = f.label;
          return { ...f, confirmed: true };
        });
        const done = next.filter((f) => f.confirmed).length;
        window.setTimeout(() => {
          announce(
            done === next.length
              ? `${label} confirmed. All ${next.length} fields are confirmed \u2014 you can continue to Understand.`
              : `${label} confirmed. ${done} of ${next.length} fields confirmed.`,
          );
        }, 0);
        return next;
      });
    },
    [announce],
  );

  const saveFieldEdit = useCallback(
    (id: string, rawValue: string) => {
      const newValue = rawValue.trim();
      if (!newValue) return;
      let label = '';
      setFields((prev) =>
        prev.map((f) => {
          if (f.id !== id) return f;
          label = f.label;
          // Normalize money / frequency / household-size edits to canonical forms.
          let normalized = newValue;
          if (f.key === 'grossPay' || f.key === 'evGrossPay' || f.key === 'gigMonthlyGross') {
            const m = parseMoney(newValue);
            if (m !== null) normalized = fmtUSD(m);
          }
          if (f.key === 'payFrequency') {
            const fq = parseFrequency(newValue);
            if (fq) normalized = FREQUENCY_LABELS[fq];
          }
          if (f.key === 'householdSize' || f.key === 'appHouseholdSize') {
            const s = parseHouseholdSize(newValue);
            if (s !== null) normalized = String(s);
          }
          const change = buildChangeExplanation(f, normalized, prev);
          return {
            ...f,
            value: normalized,
            confirmed: true,
            edited: normalized !== f.originalValue,
            changeExplanation: change,
          };
        }),
      );
      announce(`${label} corrected and confirmed. A change explanation is shown below the field.`);
    },
    [announce],
  );

  /* --------------------------------------------------------- confirmation */

  const profile: ConfirmedProfile = useMemo(() => {
    const sizeF = fields.find((f) => f.key === 'householdSize' && f.confirmed);
    const nameF = fields.find((f) => f.key === 'fullName' && f.confirmed);
    return {
      householdSize: sizeF ? parseHouseholdSize(sizeF.value) : null,
      income: summarizeIncome(fields),
      applicantName: nameF ? nameF.value : null,
    };
  }, [fields]);

  const grossPayConfirmed = fields.some(
    (f) => f.key === 'grossPay' && f.confirmed && parseMoney(f.value) !== null,
  );
  const hasSize = profile.householdSize !== null;
  const allConfirmed = totalCount > 0 && confirmedCount === totalCount;
  const canContinueToUnderstand = allConfirmed && grossPayConfirmed && hasSize;

  const continueBlockReason = useMemo(() => {
    if (canContinueToUnderstand) return null;
    if (totalCount === 0)
      return 'Upload the required income and household documents to begin.';
    if (confirmedCount !== totalCount) return 'Confirm or correct every extracted field to continue.';
    if (!grossPayConfirmed || !hasSize)
      return 'A confirmed pay stub (gross pay) and household record (household size) are required.';
    return null;
  }, [canContinueToUnderstand, totalCount, confirmedCount, grossPayConfirmed, hasSize]);

  /* -------------------------------------------------------------- deletion */

  const openDeleteModal = useCallback(() => setDeleteModalOpen(true), []);
  const closeDeleteModal = useCallback(() => setDeleteModalOpen(false), []);

  const confirmDeleteSession = useCallback(() => {
    if (uploadTimer.current) window.clearTimeout(uploadTimer.current);
    // Full wipe: every trace of the session returns to its initial state.
    setFields([]);
    setUploadedDocs([]);
    setUploadedFileNames({});
    setSelectedDoc('pay_stub');
    setUploadStatus('idle');
    setProcessingFile(null);
    setInjectionDemoEnabled(false);
    setInjectionNotices([]);
    setDeleteModalOpen(false);
    setStageState(1);
    setMaxStage(1);
    setHouseholdId(DEFAULT_HOUSEHOLD_ID);
    window.scrollTo({ top: 0 });

    setDeletedBannerVisible(true);
    announce('Your session has been deleted. No data has been retained.');
    if (bannerTimer.current) window.clearTimeout(bannerTimer.current);
    bannerTimer.current = window.setTimeout(() => setDeletedBannerVisible(false), 4000);
  }, [announce]);

  const dismissDeletedBanner = useCallback(() => {
    if (bannerTimer.current) window.clearTimeout(bannerTimer.current);
    setDeletedBannerVisible(false);
  }, []);

  const value: SessionContextValue = {
    stage,
    maxStage,
    setStage,
    householdId,
    loadScenario,
    architectureOpen,
    setArchitectureOpen,
    selectedDoc,
    selectDoc,
    uploadedDocs,
    uploadedFileNames,
    uploadStatus,
    processingFile,
    simulateUpload,
    injectionDemoEnabled,
    setInjectionDemoEnabled,
    injectionNotices,
    dismissInjectionNotice,
    fields,
    confirmField,
    saveFieldEdit,
    confirmedCount,
    totalCount,
    canContinueToUnderstand,
    continueBlockReason,
    profile,
    deleteModalOpen,
    openDeleteModal,
    closeDeleteModal,
    confirmDeleteSession,
    deletedBannerVisible,
    dismissDeletedBanner,
    announcement,
  };

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside <SessionProvider>');
  return ctx;
}
