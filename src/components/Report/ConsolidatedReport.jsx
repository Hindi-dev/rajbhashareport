import React, { useEffect, useMemo, useState } from 'react';
import { QUARTERS, YEARS, DEFAULT_OFFICE_DETAILS, quarterLabel } from '../../constants/constants';
import { getCurrentQuarterYear } from '../../utils/helpers';
import { ComparativeMatrixReport } from './ComparativeMatrixReport';

const num = (v) => parseFloat(v) || 0;
const val = (v) => (v === undefined || v === null || v === '' ? '0' : v);
const pctOf = (part, total) => (num(total) > 0 ? `${Math.round((num(part) / num(total)) * 100)}%` : '-');

const STORAGE_OFFICE_KEY = 'rajbhasha_office_details_master';

export const ConsolidatedReport = ({ reports = [], selectedSections = [], sections = [], onBack }) => {
  const { quarter: currentQuarter, year: currentYear } = getCurrentQuarterYear(reports);
  const [quarter, setQuarter] = useState(currentQuarter);
  const [year, setYear] = useState(currentYear);
  const [excludedSections, setExcludedSections] = useState([]);
  const [showOfficeEdit, setShowOfficeEdit] = useState(false);
  const [activeViewMode, setActiveViewMode] = useState('matrix'); // 'matrix' | 'form'

  const [officeDetails, setOfficeDetails] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_OFFICE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return {
      officeNameAddress: DEFAULT_OFFICE_DETAILS?.officeNameAddress || 'कार्यालय प्रधान निदेशक लेखापरीक्षा, रेलवे, मुंबई - 400020',
      officerPhone: DEFAULT_OFFICE_DETAILS?.officerPhone || '022-22017242',
      officerEmail: DEFAULT_OFFICE_DETAILS?.officerEmail || 'pdarailwaymumbai@cag.gov.in',
    };
  });

  const updateOfficeDetails = (k, v) => {
    setOfficeDetails(prev => {
      const updated = { ...prev, [k]: v };
      try {
        localStorage.setItem(STORAGE_OFFICE_KEY, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const preselectedNames = useMemo(
    () => sections.filter(s => selectedSections.includes(s.id)).map(s => s.section_name),
    [sections, selectedSections]
  );

  const periodReports = useMemo(
    () => reports.filter(r => r.quarter === quarter && String(r.year) === String(year) && r.section_name),
    [reports, quarter, year]
  );

  const availableSections = useMemo(
    () => Array.from(new Set(periodReports.map(r => r.section_name))).sort((a, b) => String(a).localeCompare(String(b), 'hi')),
    [periodReports]
  );

  // Re-select sections whenever the period changes or available sections update.
  useEffect(() => {
    const useDashboardSelection = quarter === currentQuarter && String(year) === String(currentYear) && preselectedNames.length > 0;
    const keep = useDashboardSelection ? preselectedNames : availableSections;
    setExcludedSections(availableSections.filter(name => !keep.includes(name)));
  }, [quarter, year, currentQuarter, currentYear, preselectedNames, availableSections]);

  const filteredReports = useMemo(
    () => periodReports.filter(r => !excludedSections.includes(r.section_name)),
    [periodReports, excludedSections]
  );

  const agg = useMemo(() => {
    const totals = {};
    filteredReports.forEach(r => {
      Object.keys(r).forEach(key => {
        if (/^(b1_|b2_|b11_|b12_|b13_)/.test(key)) {
          const v = parseFloat(r[key]);
          if (!Number.isNaN(v)) totals[key] = (totals[key] || 0) + v;
        }
      });
    });
    return totals;
  }, [filteredReports]);

  const toggleSection = (name) => {
    setExcludedSections(prev => (prev.includes(name) ? prev.filter(s => s !== name) : [...prev, name]));
  };

  const selectedCount = availableSections.filter(name => !excludedSections.includes(name)).length;
  const isPart2Filled = quarter === 'Q4' && Boolean(agg.b2_s1_sub_total || agg.b2_s2i_off_total || agg.b2_s3_comp_total);

  return (
    <div style={{ maxWidth: activeViewMode === 'matrix' ? '100%' : 950, margin: '0 auto', transition: 'max-width 0.2s ease' }}>
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>← वापस डैशबोर्ड</button>
          <h2 style={{ fontSize: 18, fontWeight: 800, margin: 0, color: 'var(--ink)' }}>📑 समेकित प्रगति रिपोर्ट (Consolidated QPR)</h2>
        </div>

        {/* View Mode Segment Switcher */}
        <div style={{ display: 'inline-flex', background: '#f1f5f9', padding: 3, borderRadius: 8, border: '1px solid #cbd5e1' }}>
          <button
            type="button"
            onClick={() => setActiveViewMode('matrix')}
            style={{
              padding: '6px 14px',
              fontSize: 12.5,
              fontWeight: 700,
              borderRadius: 6,
              border: 'none',
              cursor: 'pointer',
              background: activeViewMode === 'matrix' ? '#1e3a8a' : 'transparent',
              color: activeViewMode === 'matrix' ? '#fff' : '#475569',
              boxShadow: activeViewMode === 'matrix' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
            }}
          >
            📊 तुलनात्मक सारणी प्रारूप (31 स्तम्भ)
          </button>
          <button
            type="button"
            onClick={() => setActiveViewMode('form')}
            style={{
              padding: '6px 14px',
              fontSize: 12.5,
              fontWeight: 700,
              borderRadius: 6,
              border: 'none',
              cursor: 'pointer',
              background: activeViewMode === 'form' ? '#1e3a8a' : 'transparent',
              color: activeViewMode === 'form' ? '#fff' : '#475569',
              boxShadow: activeViewMode === 'form' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
            }}
          >
            📑 अनुलग्नक-2 प्रपत्र (विवरणात्मक)
          </button>
        </div>

        <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>🖨️ PDF प्रिंट</button>
      </div>

      <div className="no-print card" style={{ marginBottom: 16 }}>
        <div className="card-body" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="field" style={{ minWidth: 200 }}>
            <label className="field-label">तिमाही</label>
            <select className="select" value={quarter} onChange={e => setQuarter(e.target.value)}>
              {QUARTERS.map(q => <option key={q.id} value={q.id}>{q.label}</option>)}
            </select>
          </div>
          <div className="field" style={{ minWidth: 140 }}>
            <label className="field-label">वर्ष</label>
            <select className="select" value={year} onChange={e => setYear(e.target.value)}>
              {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="no-print card" style={{ marginBottom: 16 }}>
        <div className="card-head" style={{ padding: '14px 18px' }}>
          <h3 className="card-title">🗂️ अनुभाग चुनें <span style={{ color: 'var(--ink-3)', fontWeight: 600, fontSize: 12 }}>({selectedCount}/{availableSections.length})</span></h3>
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setExcludedSections([])}>सभी चुनें</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setExcludedSections(availableSections)}>सभी हटाएँ</button>
          </div>
        </div>
        <div className="card-body" style={{ paddingTop: 14, paddingBottom: 14 }}>
          {availableSections.length === 0 ? (
            <div className="alert alert-danger">इस तिमाही/वर्ष के लिए कोई रिपोर्ट नहीं।</div>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {availableSections.map(sec => {
                const isSelected = !excludedSections.includes(sec);
                return (
                  <button type="button" key={sec} onClick={() => toggleSection(sec)}
                    className={`chip${isSelected ? ' is-active' : ''}`}>
                    {isSelected ? '✓ ' : '+ '}{sec}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* कार्यालय विवरण 1 - केवल राजभाषा अनुभाग समेकित रिपोर्ट तैयार/प्रिंट करते समय */}
      <div className="no-print card" style={{ marginBottom: 16 }}>
        <div className="card-head" style={{ padding: '12px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 18 }}>🏢</span>
            <h3 className="card-title" style={{ margin: 0, fontSize: 14 }}>
              कार्यालय विवरण 1 (समेकित रिपोर्ट प्रिंटिंग हेतु मुख्यालय विवरण)
            </h3>
            <span style={{ fontSize: 11, background: '#dcfce7', color: '#166534', padding: '2px 8px', borderRadius: 12, fontWeight: 700 }}>
              राजभाषा अनुभाग नियंत्रण
            </span>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setShowOfficeEdit(!showOfficeEdit)}
            style={{ fontSize: 12, fontWeight: 700 }}
          >
            {showOfficeEdit ? '✓ विवरण सहेजें' : '✏️ विवरण देखें / संपादित करें'}
          </button>
        </div>
        <div className="card-body" style={{ paddingTop: 10, paddingBottom: 14 }}>
          {showOfficeEdit ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
              <div className="field">
                <label className="field-label" style={{ fontWeight: 700 }}>कार्यालय का नाम और पूरा पता</label>
                <input
                  type="text"
                  className="input"
                  value={officeDetails.officeNameAddress}
                  onChange={e => updateOfficeDetails('officeNameAddress', e.target.value)}
                  placeholder="कार्यालय प्रधान निदेशक लेखापरीक्षा, रेलवे, मुंबई..."
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                <div className="field">
                  <label className="field-label" style={{ fontWeight: 700 }}>राजभाषा अधिकारी/प्रभारी का फोन नं.</label>
                  <input
                    type="text"
                    className="input"
                    value={officeDetails.officerPhone}
                    onChange={e => updateOfficeDetails('officerPhone', e.target.value)}
                    placeholder="022-22017242"
                  />
                </div>
                <div className="field">
                  <label className="field-label" style={{ fontWeight: 700 }}>अधिकारी की ई-मेल आईडी</label>
                  <input
                    type="email"
                    className="input"
                    value={officeDetails.officerEmail}
                    onChange={e => updateOfficeDetails('officerEmail', e.target.value)}
                    placeholder="pdarailwaymumbai@cag.gov.in"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div style={{ fontSize: 12.5, color: 'var(--ink-2)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 8 }}>
              <div><strong>कार्यालय:</strong> {officeDetails.officeNameAddress}</div>
              <div><strong>दूरभाष:</strong> {officeDetails.officerPhone}</div>
              <div><strong>ई-मेल:</strong> {officeDetails.officerEmail}</div>
            </div>
          )}
        </div>
      </div>

      {activeViewMode === 'matrix' ? (
        <ComparativeMatrixReport
          reports={filteredReports}
          quarter={quarter}
          year={year}
          officeDetails={officeDetails}
        />
      ) : (
        <div className="standard-doc">
        <div style={{ textAlign: 'center', marginBottom: 20, borderBottom: '2px solid #0f172a', paddingBottom: 14 }}>
          <div style={{ fontSize: 26 }}>🏛️</div>
          <h1 style={{ fontSize: 18, fontWeight: 800, margin: '4px 0', color: '#0f172a' }}>
            {officeDetails.officeNameAddress?.split(',')[0] || 'प्रधान निदेशक लेखापरीक्षा का कार्यालय, रेलवे, मुंबई'}
          </h1>
          <h2 style={{ fontSize: 15, fontWeight: 700, margin: '2px 0', color: 'var(--brand, #1e3a8a)' }}>
            राजभाषा के प्रगामी प्रयोग के संबंध में समेकित तिमाही प्रगति रिपोर्ट (समेकित QPR)
          </h2>
          <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>
            गृह मंत्रालय, राजभाषा विभाग (संशोधित प्रारूप अप्रैल 2025) · अनुलग्नक-2
          </div>
        </div>

        {/* कार्यालय विवरण 1 - केवल राजभाषा अनुभाग द्वारा समेकित रिपोर्ट प्रिंट करते समय प्रदर्शित */}
        <h4 style={{ fontSize: 13, fontWeight: 800, margin: '0 0 6px', color: '#0f172a' }}>
          कार्यालय विवरण 1 (मुख्यालय एवं राजभाषा संपर्क विवरण)
        </h4>
        <table style={{ width: '100%', marginBottom: 16 }}>
          <tbody>
            <tr>
              <td style={{ width: '25%', fontWeight: 700, background: 'var(--surface-2, #f8fafc)' }}>कार्यालय का नाम और पूरा पता</td>
              <td colSpan="3" style={{ fontWeight: 700, color: '#0f172a' }}>{officeDetails.officeNameAddress}</td>
            </tr>
            <tr>
              <td style={{ width: '25%', fontWeight: 700, background: 'var(--surface-2, #f8fafc)' }}>राजभाषा अधिकारी/प्रभारी का फोन नं.</td>
              <td style={{ width: '25%', fontWeight: 600 }}>{officeDetails.officerPhone}</td>
              <td style={{ width: '25%', fontWeight: 700, background: 'var(--surface-2, #f8fafc)' }}>अधिकारी की ई-मेल आईडी</td>
              <td style={{ width: '25%', fontWeight: 600 }}>{officeDetails.officerEmail}</td>
            </tr>
            <tr>
              <td style={{ fontWeight: 700, background: 'var(--surface-2, #f8fafc)' }}>तिमाही एवं वित्तीय वर्ष</td>
              <td><strong>{quarterLabel(quarter)} · वर्ष {year}</strong></td>
              <td style={{ fontWeight: 700, background: 'var(--surface-2, #f8fafc)' }}>समेकित अनुभाग</td>
              <td><strong>कुल {selectedCount} अनुभाग सम्मिलित</strong></td>
            </tr>
            <tr>
              <td style={{ fontWeight: 700, background: 'var(--surface-2, #f8fafc)' }}>कार्यालय का क्षेत्र</td>
              <td>क्षेत्र 'क', 'ख' एवं 'ग' (संयुक्त)</td>
              <td style={{ fontWeight: 700, background: 'var(--surface-2, #f8fafc)' }}>रिपोर्ट सृजन तिथि</td>
              <td>{new Date().toLocaleDateString('hi-IN')}</td>
            </tr>
          </tbody>
        </table>

        <h4>भाग-I (तिमाही आधार)</h4>
        <table>
          <tbody>
            <tr>
              <td style={{ width: '5%', textAlign: 'center', fontWeight: 'bold' }}>1.</td>
              <td style={{ width: '55%' }}>माननीय मंत्री जी को प्रस्तुत कुल फाइलें</td>
              <td style={{ width: '20%' }}>कुल: {val(agg.b1_s1_total_files)}</td>
              <td style={{ width: '20%' }}>हिंदी: {val(agg.b1_s1_hindi_files)}</td>
            </tr>
            <tr>
              <td style={{ textAlign: 'center', fontWeight: 'bold' }}>2.</td>
              <td>सचिव स्तर पर बैठकें व कागजात</td>
              <td>बैठकें: {val(agg.b1_s2_total_meetings)}<br />कागजात: {val(agg.b1_s2_total_docs)}</td>
              <td>हिंदी कार्यवाही: {val(agg.b1_s2_hindi_minutes)}<br />हिंदी कागजात: {val(agg.b1_s2_hindi_docs)}</td>
            </tr>
          </tbody>
        </table>

        <div style={{ marginBottom: 10 }}>
          <span className="field-title">3. धारा 3(3) जारी दस्तावेज:</span>
          <table>
            <thead><tr><th>(क) कुल</th><th>(ख) द्विभाषी</th><th>(ग) अंग्रेजी</th><th>(घ) हिंदी</th></tr></thead>
            <tbody>
              <tr>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s3_total_issued)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s3_bilingual)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s3_english_only)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s3_hindi_only)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={{ marginBottom: 10 }}>
          <span className="field-title">4. हिंदी में प्राप्त पत्र:</span>
          <table>
            <thead><tr><th>(क) कुल प्राप्त</th><th>(ख) उत्तर अपेक्षित नहीं</th><th>(ग) हिंदी/द्विभाषी उत्तर</th><th>(घ) अंग्रेजी उत्तर</th></tr></thead>
            <tbody>
              <tr>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s4_total_received)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s4_no_reply_needed)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s4_hindi_reply)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s4_english_reply)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={{ marginBottom: 10 }}>
          <span className="field-title">5 व 6. अंग्रेजी पत्रों के उत्तर एवं मूल पत्राचार:</span>
          <table>
            <thead>
              <tr>
                <th rowSpan="2">क्षेत्र</th>
                <th colSpan="4">अंग्रेजी पत्रों के उत्तर (मद 5)</th>
                <th colSpan="4">मूल पत्राचार (मद 6)</th>
              </tr>
              <tr>
                <th>प्राप्त</th><th>हिंदी</th><th>अंग्रेजी</th><th>उत्तर नहीं</th>
                <th>कुल</th><th>हिंदी</th><th>अंग्रेजी</th><th>हिंदी %</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ fontWeight: 'bold' }}>'क'</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s5_ka_total)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s5_ka_hindi_reply)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s5_ka_eng_reply)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s5_ka_no_reply)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s6_ka_total)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s6_ka_hindi)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s6_ka_english)}</td>
                <td style={{ textAlign: 'center' }}>{pctOf(agg.b1_s6_ka_hindi, agg.b1_s6_ka_total)}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 'bold' }}>'ख'</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s5_kha_total)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s5_kha_hindi_reply)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s5_kha_eng_reply)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s5_kha_no_reply)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s6_kha_total)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s6_kha_hindi)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s6_kha_english)}</td>
                <td style={{ textAlign: 'center' }}>{pctOf(agg.b1_s6_kha_hindi, agg.b1_s6_kha_total)}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 'bold' }}>'ग'</td>
                <td style={{ textAlign: 'center' }} colSpan="4">-</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s6_ga_total)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s6_ga_hindi)}</td>
                <td style={{ textAlign: 'center' }}>{val(agg.b1_s6_ga_english)}</td>
                <td style={{ textAlign: 'center' }}>{pctOf(agg.b1_s6_ga_hindi, agg.b1_s6_ga_total)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <table>
          <tbody>
            <tr>
              <td style={{ width: '5%', textAlign: 'center', fontWeight: 'bold' }}>7.</td>
              <td style={{ width: '25%' }}><strong>फाइल टिप्पण</strong></td>
              <td style={{ width: '70%' }}>कुल: {val(agg.b1_s7_total_pages)} | हिंदी: {val(agg.b1_s7_hindi_pages)} | अंग्रेजी: {val(agg.b1_s7_eng_pages)} | ई-ऑफिस: {val(agg.b1_s7_eoffice)}</td>
            </tr>
            <tr>
              <td style={{ textAlign: 'center', fontWeight: 'bold' }}>8.</td>
              <td><strong>हिंदी कार्यशालाएं</strong></td>
              <td>कार्यशालाएं: {val(agg.b1_s8_workshops)} | अधिकारी: {val(agg.b1_s8_officers)} | कर्मचारी: {val(agg.b1_s8_staff)}</td>
            </tr>
            <tr>
              <td style={{ textAlign: 'center', fontWeight: 'bold' }}>9.</td>
              <td><strong>रा.भा.का.स. बैठकें</strong></td>
              <td>अधीनस्थ समितियां: {val(agg.b1_s9_sub_office_cmtes)} | आयोजित: {val(agg.b1_s9_sub_office_meetings)}</td>
            </tr>
          </tbody>
        </table>

        {isPart2Filled && (
          <div className="page-break" style={{ marginTop: 20 }}>
            <h4>भाग-II (वार्षिक मूल्यांकन - Q4)</h4>
            <table>
              <tbody>
                <tr>
                  <td style={{ width: '5%', textAlign: 'center', fontWeight: 'bold' }}>1.</td>
                  <td style={{ width: '35%' }}><strong>नियम 10(4)</strong></td>
                  <td style={{ width: '60%' }}>कुल: {val(agg.b2_s1_sub_total)} | अधिसूचित: {val(agg.b2_s1_sub_notified)}</td>
                </tr>
                <tr>
                  <td style={{ textAlign: 'center', fontWeight: 'bold' }}>3.</td>
                  <td><strong>कंप्यूटर प्रशिक्षण</strong></td>
                  <td>कुल: {val(agg.b2_s3_comp_total)} | प्रशिक्षित: {val(agg.b2_s3_comp_trained)} | कार्यरत: {val(agg.b2_s3_comp_working)}</td>
                </tr>
                <tr>
                  <td style={{ textAlign: 'center', fontWeight: 'bold' }}>4.</td>
                  <td><strong>कंप्यूटर/लैपटॉप</strong></td>
                  <td>कुल: {val(agg.b2_s4_laptop_total)} | यूनिकोड: {val(agg.b2_s4_laptop_unicode)}</td>
                </tr>
                <tr>
                  <td style={{ textAlign: 'center', fontWeight: 'bold' }}>9.</td>
                  <td><strong>प्रकाशन</strong></td>
                  <td>कुल: {val(agg.b2_s9_pub_total)} | हिंदी: {val(agg.b2_s9_pub_hindi)} | अंग्रेजी: {val(agg.b2_s9_pub_eng)}</td>
                </tr>
                <tr>
                  <td style={{ textAlign: 'center', fontWeight: 'bold' }}>10.</td>
                  <td><strong>पुस्तकों पर व्यय</strong></td>
                  <td>कुल: ₹{val(agg.b2_s10_exp_total)} | हिंदी: ₹{val(agg.b2_s10_exp_hindi)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        <p style={{ margin: '15px 0 0', fontSize: '10.5pt' }}>
          नोट: यह समेकित रिपोर्ट {selectedCount} अनुभागों के {quarterLabel(quarter)} · {year} के आंकड़ों का योग है।
        </p>
      </div>
      )}
    </div>
  );
};
