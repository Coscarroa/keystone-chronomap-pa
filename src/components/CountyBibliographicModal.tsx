import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  BookOpen,
  Calendar,
  Landmark,
  GitBranch,
  Feather,
  Clock,
  Copy,
  Check,
  ExternalLink,
  Printer,
  ChevronDown,
} from 'lucide-react';
import {
  ALL_COUNTIES_LIST,
  CountyRecord,
  PA_COUNTIES_DATA,
} from '../data/paCountiesData';
import { getCountyBibliographicRecord } from '../data/paCountiesBibliographyData';
import AudioNarratorWidget from './AudioNarratorWidget';
import { useTranslation } from '../context/LanguageContext';

export interface CountyBibliographicModalProps {
  isOpen: boolean;
  county: CountyRecord | null;
  onClose: () => void;
  onSelectCounty: (county: CountyRecord) => void;
}

export const CountyBibliographicModal: React.FC<
  CountyBibliographicModalProps
> = ({ isOpen, county, onClose, onSelectCounty }) => {
  const { language, t } = useTranslation();
  const [copiedRefId, setCopiedRefId] = useState<string | null>(null);

  const activeCounty = county || ALL_COUNTIES_LIST[0];

  const record = useMemo(
    () => getCountyBibliographicRecord(activeCounty),
    [activeCounty]
  );

  const narrationScript = useMemo(() => {
    const idEn = record.identificacionArchivistica;
    const [p1En, p2En] = record.sintesisHistorica.en;
    const [p1Es, p2Es] = record.sintesisHistorica.es;

    return {
      en: `${idEn.countyName} County Historical and Bibliographic Record. FIPS Code ${idEn.fipsCode}. Founded on ${idEn.exactFoundingDate.en}. Parent jurisdiction: ${idEn.parentCounty.en}. County Seat: ${idEn.countySeat}. Etymology: ${idEn.etymologyOrigin.en} ${p1En} ${p2En}`,
      es: `Expediente Histórico y Bibliográfico del Condado de ${idEn.countyName}. Código FIPS ${idEn.fipsCode}. Fundado el ${idEn.exactFoundingDate.es}. Condado matriz: ${idEn.parentCounty.es}. Sede condal: ${idEn.countySeat}. Etimología: ${idEn.etymologyOrigin.es} ${p1Es} ${p2Es}`,
    };
  }, [record]);

  // Allow closing with the Escape key and stop speech when modal closes
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isEn = language === 'en';
  const {
    identificacionArchivistica,
    sintesisHistorica,
    hitosCronologicosClave,
    referenciasBibliograficas,
  } = record;

  const handleCopyCitation = async (refId: string, citationText: string) => {
    try {
      await navigator.clipboard.writeText(citationText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = citationText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedRefId(refId);
    window.setTimeout(() => {
      setCopiedRefId((prev) => (prev === refId ? null : prev));
    }, 2400);
  };

  const handlePrintDossier = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    window.print();
  };

  const handleClose = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    onClose();
  };

  return (
    <>
      {/* Interactive Screen Modal */}
      <div
        onClick={handleClose}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 backdrop-blur-md bg-black/80 no-print"
        role="dialog"
        aria-modal="true"
        aria-labelledby="county-bibliographic-modal-title"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-3xl max-h-[85vh] bg-[#0F1C30]/96 backdrop-blur-2xl border border-[#D4AF37]/65 rounded-2xl shadow-[0_30px_80px_rgba(0,0,0,0.92)] text-[#F8FAFC] flex flex-col overflow-hidden"
        >
          {/* Top Archival Accent Ribbon */}
          <div className="h-1.5 w-full bg-gradient-to-r from-[#1D4ED8] via-[#D4AF37] to-[#B22234] shrink-0" />

          {/* Dossier Header */}
          <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-[#09111E] via-[#0F1C30] to-[#1E3A8A]/45 border-b border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#D4AF37] font-semibold flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <span>
                  COMMONWEALTH ARCHIVE · COUNTY RECORD #
                  {identificacionArchivistica.fipsCode}
                </span>
              </div>

              <h2
                id="county-bibliographic-modal-title"
                className="mt-1 font-serif text-xl sm:text-2xl font-bold text-[#F8FAFC] tracking-tight"
              >
                {t.bibliographyModal.recordTitle(
                  identificacionArchivistica.countyName
                )}
              </h2>
            </div>

            {/* Right Controls: 67-County Quick Switcher Dropdown + Close X */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="relative">
                <select
                  value={activeCounty.name}
                  onChange={(e) => {
                    const nextCounty = PA_COUNTIES_DATA[e.target.value];
                    if (nextCounty) {
                      if (
                        typeof window !== 'undefined' &&
                        'speechSynthesis' in window
                      ) {
                        window.speechSynthesis.cancel();
                      }
                      onSelectCounty(nextCounty);
                    }
                  }}
                  aria-label={t.bibliographyModal.switchCountyAria}
                  className="appearance-none bg-[#09111E] hover:bg-[#1E3A8A]/45 border border-[#D4AF37]/60 rounded-xl pl-3 pr-8 py-1.5 text-xs font-semibold text-[#F8FAFC] focus:outline-none focus:ring-1 focus:ring-[#D4AF37] cursor-pointer"
                >
                  {ALL_COUNTIES_LIST.map((c) => (
                    <option
                      key={c.fips}
                      value={c.name}
                      className="bg-[#09111E] text-[#F8FAFC]"
                    >
                      {c.name} County ({c.founded})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#D4AF37] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label={t.bibliographyModal.closeBtn}
                className="p-2 rounded-xl bg-[#09111E] hover:bg-[#B22234] border border-slate-700 hover:border-[#D4AF37] text-[#94A3B8] hover:text-[#F8FAFC] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Archival Body */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
            {/* 4-Card Key Archival Metadata Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* 1. Founded Date */}
              <div className="bg-[#09111E]/90 border border-slate-700/80 rounded-xl p-3.5 space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#D4AF37] font-semibold flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>{t.bibliographyModal.metaFounded}</span>
                </div>
                <div className="font-serif text-sm sm:text-base font-bold text-[#F8FAFC]">
                  {identificacionArchivistica.exactFoundingDate[language]}
                </div>
              </div>

              {/* 2. Parent County */}
              <div className="bg-[#09111E]/90 border border-slate-700/80 rounded-xl p-3.5 space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#D4AF37] font-semibold flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>{t.bibliographyModal.metaParentCounty}</span>
                </div>
                <div className="text-xs sm:text-sm font-medium text-[#F8FAFC] leading-snug">
                  {identificacionArchivistica.parentCounty[language]}
                </div>
              </div>

              {/* 3. County Seat */}
              <div className="bg-[#09111E]/90 border border-slate-700/80 rounded-xl p-3.5 space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#D4AF37] font-semibold flex items-center gap-1.5">
                  <Landmark className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>{t.bibliographyModal.metaCountySeat}</span>
                </div>
                <div className="font-serif text-sm sm:text-base font-bold text-[#F8FAFC]">
                  {identificacionArchivistica.countySeat}, Pennsylvania
                </div>
              </div>

              {/* 4. Name Origin (Etymology) */}
              <div className="bg-[#09111E]/90 border border-slate-700/80 rounded-xl p-3.5 space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#D4AF37] font-semibold flex items-center gap-1.5">
                  <Feather className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>{t.bibliographyModal.metaEtymology}</span>
                </div>
                <div className="text-xs text-[#CBD5E1] leading-relaxed">
                  {identificacionArchivistica.etymologyOrigin[language]}
                </div>
              </div>
            </div>

            {/* Section 1: Historical Context & Significance + Web Speech Audio Narrator */}
            <section className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-[#D4AF37] font-bold flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
                  <span>{t.bibliographyModal.sec1HistoricalTitle}</span>
                </h3>

                <AudioNarratorWidget
                  script={narrationScript}
                  contextKey={`biblio-${identificacionArchivistica.fipsCode}`}
                  compact={true}
                  label={t.bibliographyModal.listenDossierBtn}
                />
              </div>

              <div className="bg-[#09111E]/85 border border-[#D4AF37]/30 rounded-xl p-4 space-y-3 text-xs sm:text-sm text-[#F8FAFC]/90 leading-relaxed">
                <p>{sintesisHistorica[language][0]}</p>
                <p>{sintesisHistorica[language][1]}</p>
              </div>
            </section>

            {/* Section 2: Key Local Chronology */}
            <section className="space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-[#D4AF37] font-bold flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>{t.bibliographyModal.sec2ChronologyTitle}</span>
              </h3>

              <div className="relative pl-5 border-l-2 border-[#D4AF37]/45 space-y-3">
                {hitosCronologicosClave.map((item, idx) => (
                  <div
                    key={idx}
                    className="relative bg-[#09111E]/85 border border-slate-800 rounded-xl p-3.5"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-[27px] top-4 w-3 h-3 rounded-full bg-[#1D4ED8] ring-2 ring-[#D4AF37]"
                    />
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-[#1E3A8A]/70 border border-[#D4AF37]/50 font-mono text-[11px] font-bold text-[#D4AF37]">
                        {item.year}
                      </span>
                      <h4 className="font-serif text-sm font-bold text-[#F8FAFC]">
                        {item.title[language]}
                      </h4>
                    </div>
                    <p className="text-xs text-[#94A3B8] mt-1.5 leading-relaxed">
                      {item.detail[language]}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 3: Documentary Sources & Citable Bibliography (APA 7th) */}
            <section className="space-y-3">
              <div className="space-y-1">
                <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-[#D4AF37] font-bold flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
                  <span>{t.bibliographyModal.sec3SourcesTitle}</span>
                </h3>
                <p className="text-xs text-[#94A3B8]">
                  {t.bibliographyModal.sec3SourcesSubtitle}
                </p>
              </div>

              <div className="space-y-2.5">
                {referenciasBibliograficas.map((ref) => {
                  const isCopied = copiedRefId === ref.id;
                  const citationStr = ref.apaCitation[language];

                  return (
                    <div
                      key={ref.id}
                      className="bg-[#09111E]/90 border border-slate-700/80 hover:border-[#D4AF37]/65 rounded-xl p-4 space-y-2.5 transition-all"
                    >
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div className="space-y-1 min-w-0 flex-1">
                          <span className="inline-block px-2 py-0.5 rounded bg-[#0F1C30] border border-[#D4AF37]/40 font-mono text-[10px] font-semibold text-[#D4AF37]">
                            {ref.badge[language]}
                          </span>
                          <h4 className="font-serif text-sm font-bold text-[#F8FAFC]">
                            {ref.title}
                          </h4>
                          <div className="text-xs text-[#94A3B8]">
                            {ref.authorOrInstitution} ({ref.year}) ·{' '}
                            {ref.publisherOrRepository}
                          </div>
                        </div>

                        <a
                          href={ref.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1.5 rounded-lg bg-[#0F1C30] hover:bg-[#1E3A8A] border border-slate-700 hover:border-[#D4AF37] text-[11px] font-mono text-[#D4AF37] hover:text-[#F8FAFC] flex items-center gap-1.5 transition-colors shrink-0"
                        >
                          <span>{ref.domainLabel}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>

                      {/* Formatted APA Citation Box + 1-Click Copy Button */}
                      <div className="bg-[#0F1C30]/90 border border-slate-800 rounded-lg p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="text-[11px] font-mono text-[#CBD5E1] leading-relaxed select-all">
                          {citationStr}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleCopyCitation(ref.id, citationStr)
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer ${
                            isCopied
                              ? 'bg-emerald-950/90 border-emerald-400 text-emerald-300'
                              : 'bg-[#1D4ED8] hover:bg-[#1E3A8A] border-[#D4AF37]/70 text-[#F8FAFC]'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-300" />
                              <span>{t.bibliographyModal.citationCopied}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-[#D4AF37]" />
                              <span>{t.bibliographyModal.copyApaBtn}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Modal Footer (Print Dossier / Save PDF + Close Dossier) */}
          <div className="px-5 sm:px-6 py-3.5 bg-[#09111E]/95 border-t border-slate-800/90 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={handlePrintDossier}
              className="px-4 py-2 rounded-xl bg-[#1E3A8A] hover:bg-[#1D4ED8] border border-[#D4AF37] text-xs font-semibold text-[#F8FAFC] flex items-center gap-2 transition-colors cursor-pointer shadow-md"
            >
              <Printer className="w-4 h-4 text-[#D4AF37]" />
              <span>{t.bibliographyModal.printDossierBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 rounded-xl bg-[#0F1C30] hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-[#CBD5E1] hover:text-[#F8FAFC] transition-colors cursor-pointer"
            >
              {t.bibliographyModal.closeBtn}
            </button>
          </div>
        </div>
      </div>

      {/* Clean Black-and-White Archival Print Layout (@media print) */}
      <div className="hidden print:block p-8 bg-white text-black font-serif space-y-6">
        <div className="border-b-2 border-black pb-4 flex items-start justify-between">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest">
              KEYSTONE CHRONOMAP · COMMONWEALTH ARCHIVE · COUNTY RECORD #
              {identificacionArchivistica.fipsCode}
            </div>
            <h1 className="text-2xl font-bold mt-1">
              {t.bibliographyModal.recordTitle(
                identificacionArchivistica.countyName
              )}
            </h1>
          </div>
          <div className="text-right text-xs font-mono">
            <div>FIPS: {identificacionArchivistica.fipsCode}</div>
            <div>
              {isEn ? 'Seat:' : 'Sede:'} {identificacionArchivistica.countySeat}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm border border-black p-4">
          <div>
            <strong>{t.bibliographyModal.metaFounded}:</strong>{' '}
            {identificacionArchivistica.exactFoundingDate[language]}
          </div>
          <div>
            <strong>{t.bibliographyModal.metaCountySeat}:</strong>{' '}
            {identificacionArchivistica.countySeat}, PA
          </div>
          <div className="col-span-2">
            <strong>{t.bibliographyModal.metaParentCounty}:</strong>{' '}
            {identificacionArchivistica.parentCounty[language]}
          </div>
          <div className="col-span-2">
            <strong>{t.bibliographyModal.metaEtymology}:</strong>{' '}
            {identificacionArchivistica.etymologyOrigin[language]}
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-base font-bold uppercase border-b border-black pb-1">
            {t.bibliographyModal.sec1HistoricalTitle}
          </h2>
          <p className="text-sm leading-relaxed">
            {sintesisHistorica[language][0]}
          </p>
          <p className="text-sm leading-relaxed">
            {sintesisHistorica[language][1]}
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="text-base font-bold uppercase border-b border-black pb-1">
            {t.bibliographyModal.sec2ChronologyTitle}
          </h2>
          <ul className="space-y-1.5 text-sm">
            {hitosCronologicosClave.map((m, idx) => (
              <li key={idx}>
                <strong>[{m.year}] {m.title[language]}:</strong>{' '}
                {m.detail[language]}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2">
          <h2 className="text-base font-bold uppercase border-b border-black pb-1">
            {t.bibliographyModal.sec3SourcesTitle} (APA)
          </h2>
          <ul className="space-y-2 text-xs font-mono">
            {referenciasBibliograficas.map((ref) => (
              <li key={ref.id}>{ref.apaCitation[language]}</li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
};

export default CountyBibliographicModal;
