import React, { useState } from 'react';
import { QUARTERS, YEARS, quarterLabel } from '../../constants/constants';
import { supabase } from '../../supabaseClient';
import { useToast } from '../Common/Toast';
import { OFFICIAL_25_SECTIONS_DATA, getQuarterEndingDate } from '../../constants/officialSectionsData';

// Robust CSV Line Parser handling quotes and commas
function parseCSVLine(text) {
  let row = [''];
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (inQuotes && text[i + 1] === '"') {
        row[row.length - 1] += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      row.push('');
    } else {
      row[row.length - 1] += c;
    }
  }
  return row.map(cell => cell.trim());
}

// Convert parsed CSV rows into standardized Rajbhasha Report objects
export function parseRajbhashaCSV(csvText, targetQuarter = 'Q2', targetYear = '2026') {
  if (!csvText || !csvText.trim()) return [];

  const rawLines = csvText.trim().split(/\r?\n/);
  const parsedRecords = [];

  for (let lineIndex = 0; lineIndex < rawLines.length; lineIndex++) {
    const line = rawLines[lineIndex].trim();
    if (!line) continue;

    const cells = parseCSVLine(line);

    // Skip header lines or lines without data
    if (cells.length < 15) continue;
    if (cells[0].includes('क्र.सं') || cells[1]?.includes('मुख्यालय') || cells[2]?.includes('हिंदी')) continue;
    if (line.includes('को समाप्त तिमाही') || line.includes('नोट :') || cells[1] === 'कुल' || cells[1]?.includes('महायोग')) continue;

    // Check if first cell is a number or section name exists
    const sno = parseInt(cells[0], 10);
    const sectionName = (cells[1] || '').replace(/^["']|["']$/g, '').trim();

    if (!sectionName) continue;

    const n = (idx) => {
      const v = parseFloat(cells[idx]);
      return Number.isNaN(v) ? 0 : v;
    };

    const cleanSecId = sectionName.replace(/[^a-zA-Z0-9\u0900-\u097F]/g, '_').slice(0, 15);
    const ackId = `RAJ-${targetYear}-${targetQuarter}-${sno || Math.floor(Math.random() * 900 + 100)}-${cleanSecId}`;

    parsedRecords.push({
      id: crypto.randomUUID(),
      ackId,
      section_name: sectionName,
      quarter: targetQuarter,
      year: String(targetYear),
      region: 'ख',
      status: 'SUBMITTED', // Historical old reports are approved/submitted
      officeNameAddress: 'कार्यालय प्रधान निदेशक लेखापरीक्षा, रेलवे, मुंबई - 400020',
      officerPhone: '022-22001122',
      officerEmail: 'hindi@railway.gov.in',

      // Part 3: Section 3(3)
      b1_s3_hindi_only: n(2),
      b1_s3_english_only: n(3),
      b1_s3_bilingual: n(4),
      b1_s3_total_issued: n(2) + n(3) + n(4),

      // Part 4: Rule 5
      b1_s4_total_received: n(5),
      b1_s4_hindi_reply: n(6),
      b1_s4_english_reply: n(7),
      b1_s4_no_reply_needed: n(8),

      // Part 5: Reg A English
      b1_s5_ka_total: n(10),
      b1_s5_ka_hindi_reply: n(11),
      b1_s5_ka_eng_reply: n(12),
      b1_s5_ka_no_reply: n(13),

      // Part 5: Reg B English Reply
      b1_s5_kha_total: n(14),
      b1_s5_kha_hindi_reply: n(15),
      b1_s5_kha_eng_reply: n(16),
      b1_s5_kha_no_reply: n(17),

      // Part 7: Notings
      b1_s7_hindi_pages: n(19),
      b1_s7_eng_pages: n(20),
      b1_s7_total_pages: n(21) || (n(19) + n(20)),

      // Part 6: Orig Letters Reg A
      b1_s6_ka_hindi: n(23),
      b1_s6_ka_english: n(24),
      b1_s6_ka_total: n(25) || (n(23) + n(24)),

      // Part 6: Orig Letters Reg B
      b1_s6_kha_hindi: n(26),
      b1_s6_kha_english: n(27),
      b1_s6_kha_total: n(28) || (n(26) + n(27)),

      // Standard metadata
      b1_cert_name: 'विभागीय नोडल अधिकारी',
      b1_cert_desig: 'वरिष्ठ लेखापरीक्षा अधिकारी (SAO)',
      b1_cert_agreed: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  return parsedRecords;
}

export const BulkReportImporterModal = ({
  isOpen = false,
  onClose,
  onSuccess,
  currentQuarter = 'Q2',
  currentYear = '2026'
}) => {
  const [quarter, setQuarter] = useState(currentQuarter);
  const [year, setYear] = useState(currentYear);
  const [csvText, setCsvText] = useState('');
  const [parsedList, setParsedList] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('paste'); // 'paste' | 'file' | 'demo'
  const { addToast } = useToast();

  if (!isOpen) return null;

  // Handle parsing CSV text
  const handleParse = (text) => {
    setCsvText(text);
    if (!text.trim()) {
      setParsedList([]);
      return;
    }
    const results = parseRajbhashaCSV(text, quarter, year);
    setParsedList(results);
  };

  // Handle file upload
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result || '';
      handleParse(content);
    };
    reader.readAsText(file);
  };

  // Handle loading the built-in official 25-section dataset
  const handleLoadOfficialDemo = () => {
    const records = OFFICIAL_25_SECTIONS_DATA.map((r, idx) => {
      const cleanSecId = r.section_name.replace(/[^a-zA-Z0-9\u0900-\u097F]/g, '_').slice(0, 15);
      return {
        id: crypto.randomUUID(),
        ackId: `RAJ-${year}-${quarter}-${r.sno || idx + 1}-${cleanSecId}`,
        section_name: r.section_name,
        quarter,
        year: String(year),
        region: 'ख',
        status: 'SUBMITTED',
        officeNameAddress: 'कार्यालय प्रधान निदेशक लेखापरीक्षा, रेलवे, मुंबई - 400020',
        officerPhone: '022-22001122',
        officerEmail: 'hindi@railway.gov.in',
        b1_s3_hindi_only: r.b1_s3_hindi_only,
        b1_s3_english_only: r.b1_s3_english_only,
        b1_s3_bilingual: r.b1_s3_bilingual,
        b1_s3_total_issued: r.b1_s3_hindi_only + r.b1_s3_english_only + r.b1_s3_bilingual,
        b1_s4_total_received: r.b1_s4_total_received,
        b1_s4_hindi_reply: r.b1_s4_hindi_reply,
        b1_s4_english_reply: r.b1_s4_english_reply,
        b1_s4_no_reply_needed: r.b1_s4_no_reply_needed,
        b1_s5_ka_total: r.b1_s5_ka_total,
        b1_s5_ka_hindi_reply: r.b1_s5_ka_hindi_reply,
        b1_s5_ka_eng_reply: r.b1_s5_ka_eng_reply,
        b1_s5_ka_no_reply: r.b1_s5_ka_no_reply,
        b1_s5_kha_total: r.b1_s5_kha_total,
        b1_s5_kha_hindi_reply: r.b1_s5_kha_hindi_reply,
        b1_s5_kha_eng_reply: r.b1_s5_kha_eng_reply,
        b1_s5_kha_no_reply: r.b1_s5_kha_no_reply,
        b1_s7_hindi_pages: r.b1_s7_hindi_pages,
        b1_s7_eng_pages: r.b1_s7_eng_pages,
        b1_s7_total_pages: r.b1_s7_total_pages,
        b1_s6_ka_hindi: r.b1_s6_ka_hindi,
        b1_s6_ka_english: r.b1_s6_ka_english,
        b1_s6_ka_total: r.b1_s6_ka_total,
        b1_s6_kha_hindi: r.b1_s6_kha_hindi,
        b1_s6_kha_english: r.b1_s6_kha_english,
        b1_s6_kha_total: r.b1_s6_kha_total,
        b1_cert_name: 'श्री भारत भूषण (STO)',
        b1_cert_desig: 'वरिष्ठ अनुवाद अधिकारी',
        b1_cert_agreed: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    });

    setParsedList(records);
    addToast?.(`30 सितम्बर ${year} के 25 अनुभागों का डेटा लोड किया गया!`, "success");
  };

  // Download Sample CSV Template
  const handleDownloadTemplate = () => {
    const headerLine = `"${getQuarterEndingDate(quarter, year)} को समाप्त तिमाही के लिए राजभाषा हिंदी के प्रगामी प्रयोग से संबंधित समेकित तिमाही प्रगति रिपोर्ट ",,,,,,,,,,,,,,,,,,,,,,,,,,,,,,`;
    const h1 = `क्र.सं. ,मुख्यालय/चर्चगेट व अधीनस्थ कार्यालय 'ख' क्षेत्र के सभी अनुभाग ,धारा 3(3) के दस्तावेज,,,हिन्दी में प्राप्त पत्रों की स्थिति (नियम 5)  ,,,,,क' क्षेत्र से अंग्रेजी में प्राप्त पत्रों की स्थिति,,,, 'ख' क्षेत्र से अंग्रेजी में प्राप्त पत्रों का जवाब,,,,,टिप्पणियों की स्थिति ,,,, 'क' क्षेत्र को भेजे गए मूल पत्रों की संख्या ,,,ख' क्षेत्र को भेजे गए मूल पत्रों की संख्या ,,,    ${quarterLabel(quarter).split('·')[1]?.trim() || quarter} ${year},`;
    const h2 = `,,हिंदी ,अंग्रेजी,द्विभाषी,कुल ,हिन्दी ,अंग्रेजी ,फाइल,कुल प्रतिशत,कुल ,हिन्दी ,अंग्रेजी ,फाइल,कुल ,हिन्दी ,अंग्रेजी ,फाइल,कुल प्रतिशत,हिन्दी,अंग्रेजी,कुल ,कुल प्रतिशत,हिन्दी ,अंग्रेजी ,कुल,हिन्दी ,अंग्रेजी ,कुल,क क्षेत्र प्रतिशत,ख क्षेत्र प्रतिशत`;

    const sampleRows = OFFICIAL_25_SECTIONS_DATA.map(r => [
      r.sno,
      `"${r.section_name}"`,
      r.b1_s3_hindi_only,
      r.b1_s3_english_only,
      r.b1_s3_bilingual,
      r.b1_s4_total_received,
      r.b1_s4_hindi_reply,
      r.b1_s4_english_reply,
      r.b1_s4_no_reply_needed,
      100,
      r.b1_s5_ka_total,
      r.b1_s5_ka_hindi_reply,
      r.b1_s5_ka_eng_reply,
      r.b1_s5_ka_no_reply,
      r.b1_s5_kha_total,
      r.b1_s5_kha_hindi_reply,
      r.b1_s5_kha_eng_reply,
      r.b1_s5_kha_no_reply,
      100,
      r.b1_s7_hindi_pages,
      r.b1_s7_eng_pages,
      r.b1_s7_total_pages,
      100,
      r.b1_s6_ka_hindi,
      r.b1_s6_ka_english,
      r.b1_s6_ka_total,
      r.b1_s6_kha_hindi,
      r.b1_s6_kha_english,
      r.b1_s6_kha_total,
      100,
      100
    ].join(','));

    const content = [headerLine, h1, h2, ...sampleRows].join('\r\n');
    const blob = new Blob(["\uFEFF" + content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Rajbhasha_Sample_Template_${quarter}_${year}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Save all parsed reports to Database and Local Storage
  const handleSaveToDatabase = async () => {
    if (parsedList.length === 0) {
      alert("कृपया पहले CSV डेटा पेस्ट या अपलोड करें।");
      return;
    }

    setIsProcessing(true);
    try {
      // 1. Update localStorage cache
      const stored = JSON.parse(localStorage.getItem('rajbhasha_reports_cache') || '[]');
      const existingList = Array.isArray(stored) ? stored : [];

      // Clean tombstone records for imported sections to make sure they are visible
      try {
        const deletedRaw = JSON.parse(localStorage.getItem('rajbhasha_deleted_report_ids') || '[]');
        const updatedDeleted = deletedRaw.filter(delId => !parsedList.some(p => p.id === delId || p.ackId === delId));
        localStorage.setItem('rajbhasha_deleted_report_ids', JSON.stringify(updatedDeleted));
      } catch (e) {}

      // Filter out existing reports for the same section/quarter/year
      const combined = [
        ...parsedList,
        ...existingList.filter(old => !parsedList.some(p => p.section_name === old.section_name && p.quarter === old.quarter && String(p.year) === String(old.year)))
      ];

      localStorage.setItem('rajbhasha_reports_cache', JSON.stringify(combined));

      // 2. Try saving to Supabase if connected
      try {
        const dbRows = parsedList.map(r => ({
          id: r.id,
          ack_id: r.ackId,
          section_name: r.section_name,
          quarter: r.quarter,
          year: r.year,
          region: r.region,
          status: r.status,
          office_name_address: r.officeNameAddress,
          officer_phone: r.officerPhone,
          officer_email: r.officerEmail,
          b1_s3_total_issued: r.b1_s3_total_issued,
          b1_s3_bilingual: r.b1_s3_bilingual,
          b1_s3_english_only: r.b1_s3_english_only,
          b1_s3_hindi_only: r.b1_s3_hindi_only,
          b1_s4_total_received: r.b1_s4_total_received,
          b1_s4_hindi_reply: r.b1_s4_hindi_reply,
          b1_s4_english_reply: r.b1_s4_english_reply,
          b1_s4_no_reply_needed: r.b1_s4_no_reply_needed,
          b1_s5_ka_total: r.b1_s5_ka_total,
          b1_s5_ka_hindi_reply: r.b1_s5_ka_hindi_reply,
          b1_s5_ka_eng_reply: r.b1_s5_ka_eng_reply,
          b1_s5_ka_no_reply: r.b1_s5_ka_no_reply,
          b1_s5_kha_total: r.b1_s5_kha_total,
          b1_s5_kha_hindi_reply: r.b1_s5_kha_hindi_reply,
          b1_s5_kha_eng_reply: r.b1_s5_kha_eng_reply,
          b1_s5_kha_no_reply: r.b1_s5_kha_no_reply,
          b1_s6_ka_hindi: r.b1_s6_ka_hindi,
          b1_s6_ka_english: r.b1_s6_ka_english,
          b1_s6_ka_total: r.b1_s6_ka_total,
          b1_s6_kha_hindi: r.b1_s6_kha_hindi,
          b1_s6_kha_english: r.b1_s6_kha_english,
          b1_s6_kha_total: r.b1_s6_kha_total,
          b1_s7_hindi_pages: r.b1_s7_hindi_pages,
          b1_s7_eng_pages: r.b1_s7_eng_pages,
          b1_s7_total_pages: r.b1_s7_total_pages,
          b1_cert_name: r.b1_cert_name,
          b1_cert_desig: r.b1_cert_desig,
          b1_cert_agreed: true,
          certificate_pdf_url: '',
        }));

        await supabase.from('reports').upsert(dbRows, { onConflict: 'ack_id' });
      } catch (remoteErr) {
        console.warn("Supabase remote upsert note:", remoteErr);
      }

      addToast?.(`🎉 ${parsedList.length} अनुभागों की पुरानी रिपोर्टें सफलतापूर्वक सुरक्षित की गईं!`, "success");
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error(err);
      addToast?.("रिपोर्ट सुरक्षित करने में त्रुटि: " + err.message, "error");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15, 23, 42, 0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ background: '#fff', borderRadius: 12, width: '100%', maxWidth: 900, maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', overflow: 'hidden' }}>
        
        {/* Modal Header */}
        <div style={{ padding: '16px 20px', background: '#1e3a8a', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 22 }}>📥</span>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>पुराने डेटा को एक्सेल / CSV से एक साथ लोड करें</h3>
              <div style={{ fontSize: 11.5, color: '#bfdbfe' }}>समस्त अनुभागों की पुरानी तिमाही रिपोर्टें 1-क्लिक में आयात करें</div>
            </div>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: 20, cursor: 'pointer', padding: '4px 8px' }}>✕</button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: 20, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
          
          {/* Target Quarter & Year Selection */}
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center', background: '#f8fafc', padding: '12px 16px', borderRadius: 8, border: '1px solid #e2e8f0' }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: '#1e293b' }}>
              🎯 किस तिमाही/वर्ष हेतु आयात करना है:
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <label style={{ fontSize: 12, fontWeight: 700 }}>तिमाही:</label>
              <select className="select" value={quarter} onChange={e => { setQuarter(e.target.value); if (csvText) handleParse(csvText); }} style={{ height: 32, fontSize: 12 }}>
                {QUARTERS.map(q => <option key={q.id} value={q.id}>{q.label}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <label style={{ fontSize: 12, fontWeight: 700 }}>वर्ष:</label>
              <select className="select" value={year} onChange={e => { setYear(e.target.value); if (csvText) handleParse(csvText); }} style={{ height: 32, fontSize: 12 }}>
                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleDownloadTemplate}
              style={{ marginLeft: 'auto', fontSize: 12, color: '#1e40af' }}
            >
              📄 नमूना CSV टेम्पलेट डाउनलोड करें
            </button>
          </div>

          {/* Quick Option Tabs */}
          <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid #cbd5e1', paddingBottom: 8 }}>
            <button
              type="button"
              onClick={() => setActiveTab('paste')}
              className={`btn btn-sm ${activeTab === 'paste' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ fontSize: 12.5 }}
            >
              📝 CSV टेक्स्ट पेस्ट करें
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('file')}
              className={`btn btn-sm ${activeTab === 'file' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ fontSize: 12.5 }}
            >
              📂 .CSV फाइल अपलोड करें
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('demo'); handleLoadOfficialDemo(); }}
              className={`btn btn-sm ${activeTab === 'demo' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ fontSize: 12.5, background: activeTab === 'demo' ? '#16a34a' : '#dcfce7', color: activeTab === 'demo' ? '#fff' : '#15803d', borderColor: '#16a34a' }}
            >
              ⚡ 30 सितम्बर 2026 के 25 अनुभाग ऑटो-लोड करें
            </button>
          </div>

          {/* Tab 1: Paste CSV */}
          {activeTab === 'paste' && (
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>
                एक्सेल या CSV से कॉपी किया गया डेटा यहाँ पेस्ट करें:
              </label>
              <textarea
                className="input"
                rows={6}
                value={csvText}
                onChange={e => handleParse(e.target.value)}
                placeholder="क्र.सं.,अनुभाग का नाम,हिंदी,अंग्रेजी,द्विभाषी,कुल,हिन्दी,अंग्रेजी,फाइल... (31 स्तम्भों का डेटा यहाँ पेस्ट करें)"
                style={{ width: '100%', fontFamily: 'monospace', fontSize: 11.5, padding: 8 }}
              />
            </div>
          )}

          {/* Tab 2: File Upload */}
          {activeTab === 'file' && (
            <div style={{ border: '2px dashed #94a3b8', borderRadius: 8, padding: 24, textAlign: 'center', background: '#f8fafc' }}>
              <span style={{ fontSize: 32 }}>📁</span>
              <div style={{ fontWeight: 700, fontSize: 14, margin: '8px 0 4px' }}>कंप्यूटर से .CSV फाइल चुनें</div>
              <div style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>Microsoft Excel से 'Save As CSV (Comma Delimited)' के रूप में सहेजी गई फाइल</div>
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                style={{ fontSize: 12 }}
              />
            </div>
          )}

          {/* Preview of Parsed Data */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontWeight: 800, fontSize: 13, color: '#0f172a' }}>
                डेटा पूर्वावलोकन (Preview):
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, color: parsedList.length > 0 ? '#15803d' : '#64748b' }}>
                {parsedList.length > 0 ? `✅ कुल ${parsedList.length} अनुभाग तैयार हैं` : 'कोई डेटा नहीं मिला'}
              </span>
            </div>

            {parsedList.length > 0 ? (
              <div style={{ maxHeight: 220, overflowY: 'auto', border: '1px solid #cbd5e1', borderRadius: 6 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11, textAlign: 'left' }}>
                  <thead style={{ background: '#f1f5f9', position: 'sticky', top: 0 }}>
                    <tr>
                      <th style={{ padding: '6px 8px', borderBottom: '1px solid #cbd5e1' }}>क्र.</th>
                      <th style={{ padding: '6px 8px', borderBottom: '1px solid #cbd5e1' }}>अनुभाग का नाम</th>
                      <th style={{ padding: '6px 8px', borderBottom: '1px solid #cbd5e1' }}>धारा 3(3) द्विभाषी</th>
                      <th style={{ padding: '6px 8px', borderBottom: '1px solid #cbd5e1' }}>नियम 5 प्राप्त</th>
                      <th style={{ padding: '6px 8px', borderBottom: '1px solid #cbd5e1' }}>नियम 5 हिन्दी</th>
                      <th style={{ padding: '6px 8px', borderBottom: '1px solid #cbd5e1' }}>टिप्पणियां हिन्दी</th>
                      <th style={{ padding: '6px 8px', borderBottom: '1px solid #cbd5e1' }}>मूल पत्राचार 'क'</th>
                      <th style={{ padding: '6px 8px', borderBottom: '1px solid #cbd5e1' }}>मूल पत्राचार 'ख'</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedList.map((r, idx) => (
                      <tr key={idx} style={{ background: idx % 2 === 0 ? '#fff' : '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '4px 8px' }}>{idx + 1}</td>
                        <td style={{ padding: '4px 8px', fontWeight: 600 }}>{r.section_name}</td>
                        <td style={{ padding: '4px 8px' }}>{r.b1_s3_bilingual}</td>
                        <td style={{ padding: '4px 8px' }}>{r.b1_s4_total_received}</td>
                        <td style={{ padding: '4px 8px' }}>{r.b1_s4_hindi_reply}</td>
                        <td style={{ padding: '4px 8px' }}>{r.b1_s7_hindi_pages}</td>
                        <td style={{ padding: '4px 8px' }}>{r.b1_s6_ka_hindi}</td>
                        <td style={{ padding: '4px 8px' }}>{r.b1_s6_kha_hindi}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ background: '#f8fafc', border: '1px dashed #cbd5e1', padding: 20, textAlign: 'center', borderRadius: 6, fontSize: 12, color: '#64748b' }}>
                कृपया ऊपर CSV डेटा पेस्ट करें, फाइल चुनें या <strong>"30 सितम्बर के 25 अनुभाग ऑटो-लोड करें"</strong> पर क्लिक करें।
              </div>
            )}
          </div>

        </div>

        {/* Modal Footer */}
        <div style={{ padding: '14px 20px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onClose}
            disabled={isProcessing}
            style={{ fontSize: 13 }}
          >
            रद्द करें
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSaveToDatabase}
            disabled={parsedList.length === 0 || isProcessing}
            style={{ fontSize: 13, fontWeight: 700, minWidth: 160 }}
          >
            {isProcessing ? 'सहेज रहे हैं...' : `💾 ${parsedList.length} रिपोर्टें डेटाबेस में दर्ज करें`}
          </button>
        </div>

      </div>
    </div>
  );
};
