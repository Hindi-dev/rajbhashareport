import React, { useState, useMemo, useRef, useEffect } from 'react';
import { QUARTERS, YEARS, quarterLabel } from '../../constants/constants';
import { BulkReportImporterModal } from './BulkReportImporterModal';
import { OFFICIAL_25_SECTIONS_DATA, getQuarterEndingDate, n, calcPct } from '../../constants/officialSectionsData';

export const ComparativeMatrixReport = ({
  reports = [],
  quarter = 'Q2',
  year = '2026',
  officeDetails = {}
}) => {
  const [useOfficialDemo, setUseOfficialDemo] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightTargets, setHighlightTargets] = useState(true);
  const [groupByDivisions, setGroupByDivisions] = useState(true);
  const [showImporter, setShowImporter] = useState(false);
  const [zoomLevel, setZoomLevel] = useState('fit'); // '100', '85', '75', 'fit'

  const containerRef = useRef(null);
  const [availableWidth, setAvailableWidth] = useState(1200);

  const quarterDateTitle = useMemo(() => getQuarterEndingDate(quarter, year), [quarter, year]);

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setAvailableWidth(containerRef.current.clientWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Compute effective scale factor for screen display
  const effectiveScale = useMemo(() => {
    if (zoomLevel === '100') return 1;
    if (zoomLevel === '85') return 0.85;
    if (zoomLevel === '75') return 0.75;
    // 'fit': target table width ~ 1240px
    if (availableWidth >= 1260) return 1;
    const factor = Math.max(0.65, Math.min(1, (availableWidth - 20) / 1260));
    return parseFloat(factor.toFixed(2));
  }, [zoomLevel, availableWidth]);

  // Combine real period reports or fallback to official dataset
  const rawRows = useMemo(() => {
    if (useOfficialDemo) {
      return OFFICIAL_25_SECTIONS_DATA;
    }

    const periodReports = reports.filter(r => r.quarter === quarter && String(r.year) === String(year) && r.section_name);
    if (periodReports.length > 0) {
      return periodReports.map((r, idx) => ({
        sno: idx + 1,
        group: r.section_name.includes('मंडल') || r.section_name.includes('अहमदाबाद') || r.section_name.includes('राजकोट') || r.section_name.includes('भावनगर')
          ? 'गुजरात मंडल'
          : (r.section_name.includes('रतलाम') || r.section_name.includes('अजमेर') ? 'रतलाम एवं अजमेर मंडल' : 'मुख्यालय / चर्चगेट'),
        section_name: r.section_name,
        b1_s3_hindi_only: n(r.b1_s3_hindi_only),
        b1_s3_english_only: n(r.b1_s3_english_only),
        b1_s3_bilingual: n(r.b1_s3_bilingual),
        b1_s4_total_received: n(r.b1_s4_total_received),
        b1_s4_hindi_reply: n(r.b1_s4_hindi_reply),
        b1_s4_english_reply: n(r.b1_s4_english_reply),
        b1_s4_no_reply_needed: n(r.b1_s4_no_reply_needed),
        b1_s5_ka_total: n(r.b1_s5_ka_total),
        b1_s5_ka_hindi_reply: n(r.b1_s5_ka_hindi_reply),
        b1_s5_ka_eng_reply: n(r.b1_s5_ka_eng_reply),
        b1_s5_ka_no_reply: n(r.b1_s5_ka_no_reply),
        b1_s5_kha_total: n(r.b1_s5_kha_total),
        b1_s5_kha_hindi_reply: n(r.b1_s5_kha_hindi_reply),
        b1_s5_kha_eng_reply: n(r.b1_s5_kha_eng_reply),
        b1_s5_kha_no_reply: n(r.b1_s5_kha_no_reply),
        b1_s7_hindi_pages: n(r.b1_s7_hindi_pages),
        b1_s7_eng_pages: n(r.b1_s7_eng_pages),
        b1_s7_total_pages: n(r.b1_s7_total_pages) || (n(r.b1_s7_hindi_pages) + n(r.b1_s7_eng_pages)),
        b1_s6_ka_hindi: n(r.b1_s6_ka_hindi),
        b1_s6_ka_english: n(r.b1_s6_ka_english),
        b1_s6_ka_total: n(r.b1_s6_ka_total) || (n(r.b1_s6_ka_hindi) + n(r.b1_s6_ka_english)),
        b1_s6_kha_hindi: n(r.b1_s6_kha_hindi),
        b1_s6_kha_english: n(r.b1_s6_kha_english),
        b1_s6_kha_total: n(r.b1_s6_kha_total) || (n(r.b1_s6_kha_hindi) + n(r.b1_s6_kha_english)),
      }));
    }

    return OFFICIAL_25_SECTIONS_DATA;
  }, [reports, quarter, year, useOfficialDemo]);

  // Filtered rows
  const displayRows = useMemo(() => {
    if (!searchTerm.trim()) return rawRows;
    const q = searchTerm.trim().toLowerCase();
    return rawRows.filter(r => (r.section_name || '').toLowerCase().includes(q));
  }, [rawRows, searchTerm]);

  // Helper to sum a group of rows
  const sumGroup = (rows) => {
    const acc = {
      b1_s3_hindi_only: 0, b1_s3_english_only: 0, b1_s3_bilingual: 0,
      b1_s4_total_received: 0, b1_s4_hindi_reply: 0, b1_s4_english_reply: 0, b1_s4_no_reply_needed: 0,
      b1_s5_ka_total: 0, b1_s5_ka_hindi_reply: 0, b1_s5_ka_eng_reply: 0, b1_s5_ka_no_reply: 0,
      b1_s5_kha_total: 0, b1_s5_kha_hindi_reply: 0, b1_s5_kha_eng_reply: 0, b1_s5_kha_no_reply: 0,
      b1_s7_hindi_pages: 0, b1_s7_eng_pages: 0, b1_s7_total_pages: 0,
      b1_s6_ka_hindi: 0, b1_s6_ka_english: 0, b1_s6_ka_total: 0,
      b1_s6_kha_hindi: 0, b1_s6_kha_english: 0, b1_s6_kha_total: 0,
    };
    rows.forEach(r => {
      Object.keys(acc).forEach(k => { acc[k] += n(r[k]); });
    });
    return acc;
  };

  // Grand Total
  const grandTotal = useMemo(() => sumGroup(displayRows), [displayRows]);

  // Grouping partitions
  const groups = useMemo(() => {
    if (!groupByDivisions) {
      return [{ groupName: 'समस्त अनुभाग', rows: displayRows, subtotal: grandTotal }];
    }
    const map = {};
    displayRows.forEach(r => {
      const g = r.group || 'अन्य अनुभाग';
      if (!map[g]) map[g] = [];
      map[g].push(r);
    });
    return Object.entries(map).map(([gName, gRows]) => ({
      groupName: gName,
      rows: gRows,
      subtotal: sumGroup(gRows)
    }));
  }, [displayRows, groupByDivisions, grandTotal]);

  // CSV Generation Function
  const generateCSVContent = () => {
    const titleLine = `"${quarterDateTitle} को समाप्त तिमाही के लिए राजभाषा हिंदी के प्रगामी प्रयोग से संबंधित समेकित तिमाही प्रगति रिपोर्ट ",,,,,,,,,,,,,,,,,,,,,,,,,,,,,,`;
    const h1 = `क्र.सं. ,मुख्यालय/चर्चगेट व अधीनस्थ कार्यालय 'ख' क्षेत्र के सभी अनुभाग ,धारा 3(3) के दस्तावेज,,,हिन्दी में प्राप्त पत्रों की स्थिति (नियम 5)  ,,,,,क' क्षेत्र से अंग्रेजी में प्राप्त पत्रों की स्थिति,,,, 'ख' क्षेत्र से अंग्रेजी में प्राप्त पत्रों का जवाब,,,,,टिप्पणियों की स्थिति ,,,, 'क' क्षेत्र को भेजे गए मूल पत्रों की संख्या ,,,ख' क्षेत्र को भेजे गए मूल पत्रों की संख्या ,,,    ${quarterLabel(quarter).split('·')[1]?.trim() || quarter} ${year},`;
    const h2 = `,,हिंदी ,अंग्रेजी,द्विभाषी,कुल ,हिन्दी ,अंग्रेजी ,फाइल,कुल प्रतिशत,कुल ,हिन्दी ,अंग्रेजी ,फाइल,कुल ,हिन्दी ,अंग्रेजी ,फाइल,कुल प्रतिशत,हिन्दी,अंग्रेजी,कुल ,कुल प्रतिशत,हिन्दी ,अंग्रेजी ,कुल,हिन्दी ,अंग्रेजी ,कुल,क क्षेत्र प्रतिशत,ख क्षेत्र प्रतिशत`;

    const csvLines = [titleLine, h1, h2];

    groups.forEach(g => {
      g.rows.forEach(r => {
        const line = [
          r.sno,
          `"${r.section_name}"`,
          r.b1_s3_hindi_only,
          r.b1_s3_english_only,
          r.b1_s3_bilingual,
          r.b1_s4_total_received,
          r.b1_s4_hindi_reply,
          r.b1_s4_english_reply,
          r.b1_s4_no_reply_needed,
          calcPct(r.b1_s4_hindi_reply + r.b1_s4_no_reply_needed, r.b1_s4_total_received),
          r.b1_s5_ka_total,
          r.b1_s5_ka_hindi_reply,
          r.b1_s5_ka_eng_reply,
          r.b1_s5_ka_no_reply,
          r.b1_s5_kha_total,
          r.b1_s5_kha_hindi_reply,
          r.b1_s5_kha_eng_reply,
          r.b1_s5_kha_no_reply,
          calcPct(r.b1_s5_kha_hindi_reply + r.b1_s5_kha_no_reply, r.b1_s5_kha_total),
          r.b1_s7_hindi_pages,
          r.b1_s7_eng_pages,
          r.b1_s7_total_pages,
          calcPct(r.b1_s7_hindi_pages, r.b1_s7_total_pages),
          r.b1_s6_ka_hindi,
          r.b1_s6_ka_english,
          r.b1_s6_ka_total,
          r.b1_s6_kha_hindi,
          r.b1_s6_kha_english,
          r.b1_s6_kha_total,
          calcPct(r.b1_s6_ka_hindi, r.b1_s6_ka_total),
          calcPct(r.b1_s6_kha_hindi, r.b1_s6_kha_total)
        ].join(',');
        csvLines.push(line);
      });

      if (groupByDivisions) {
        const s = g.subtotal;
        const subLine = [
          '',
          `कुल (${g.groupName})`,
          s.b1_s3_hindi_only,
          s.b1_s3_english_only,
          s.b1_s3_bilingual,
          s.b1_s4_total_received,
          s.b1_s4_hindi_reply,
          s.b1_s4_english_reply,
          s.b1_s4_no_reply_needed,
          calcPct(s.b1_s4_hindi_reply + s.b1_s4_no_reply_needed, s.b1_s4_total_received),
          s.b1_s5_ka_total,
          s.b1_s5_ka_hindi_reply,
          s.b1_s5_ka_eng_reply,
          s.b1_s5_ka_no_reply,
          s.b1_s5_kha_total,
          s.b1_s5_kha_hindi_reply,
          s.b1_s5_kha_eng_reply,
          s.b1_s5_kha_no_reply,
          calcPct(s.b1_s5_kha_hindi_reply + s.b1_s5_kha_no_reply, s.b1_s5_kha_total),
          s.b1_s7_hindi_pages,
          s.b1_s7_eng_pages,
          s.b1_s7_total_pages,
          calcPct(s.b1_s7_hindi_pages, s.b1_s7_total_pages),
          s.b1_s6_ka_hindi,
          s.b1_s6_ka_english,
          s.b1_s6_ka_total,
          s.b1_s6_kha_hindi,
          s.b1_s6_kha_english,
          s.b1_s6_kha_total,
          calcPct(s.b1_s6_ka_hindi, s.b1_s6_ka_total),
          calcPct(s.b1_s6_kha_hindi, s.b1_s6_kha_total)
        ].join(',');
        csvLines.push(subLine);
      }
    });

    // Grand total line
    const gt = grandTotal;
    const grandLine = [
      '',
      'महायोग (Grand Total)',
      gt.b1_s3_hindi_only,
      gt.b1_s3_english_only,
      gt.b1_s3_bilingual,
      gt.b1_s4_total_received,
      gt.b1_s4_hindi_reply,
      gt.b1_s4_english_reply,
      gt.b1_s4_no_reply_needed,
      calcPct(gt.b1_s4_hindi_reply + gt.b1_s4_no_reply_needed, gt.b1_s4_total_received),
      gt.b1_s5_ka_total,
      gt.b1_s5_ka_hindi_reply,
      gt.b1_s5_ka_eng_reply,
      gt.b1_s5_ka_no_reply,
      gt.b1_s5_kha_total,
      gt.b1_s5_kha_hindi_reply,
      gt.b1_s5_kha_eng_reply,
      gt.b1_s5_kha_no_reply,
      calcPct(gt.b1_s5_kha_hindi_reply + gt.b1_s5_kha_no_reply, gt.b1_s5_kha_total),
      gt.b1_s7_hindi_pages,
      gt.b1_s7_eng_pages,
      gt.b1_s7_total_pages,
      calcPct(gt.b1_s7_hindi_pages, gt.b1_s7_total_pages),
      gt.b1_s6_ka_hindi,
      gt.b1_s6_ka_english,
      gt.b1_s6_ka_total,
      gt.b1_s6_kha_hindi,
      gt.b1_s6_kha_english,
      gt.b1_s6_kha_total,
      calcPct(gt.b1_s6_ka_hindi, gt.b1_s6_ka_total),
      calcPct(gt.b1_s6_kha_hindi, gt.b1_s6_kha_total)
    ].join(',');
    csvLines.push(grandLine);

    const note = `"नोट : 'ख' से 'क' क्षेत्र को पत्राचार - 90 %, 'ख' से 'ख' क्षेत्र को पत्राचार - 90 %, 'क' से 'क' ,' ख' को पत्राचार-100%, टिप्पण - क क्षेत्र 80 %, ख क्षेत्र-55% (राजभाषा विभाग, गृह मंत्रालय, वार्षिक कार्यक्रम के अनुसार)",,,,,,,,,,,,,,,,,,,,,,,,,,,,,,`;
    csvLines.push(note);

    return csvLines.join('\r\n');
  };

  const handleDownloadCSV = () => {
    const csvData = generateCSVContent();
    const blob = new Blob(["\uFEFF" + csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Rajbhasha_Consolidated_Report_${quarter}_${year}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Download complete Microsoft Excel (.xls) configured for A4 Landscape with Fit-to-1-Page-Wide
  const handleDownloadExcel = () => {
    let rowsHtml = '';

    // Title Block
    rowsHtml += `
      <tr>
        <td colspan="31" style="font-size: 13pt; font-weight: bold; text-align: center; height: 35px; background-color: #f8fafc; border: 0.5pt solid #94a3b8;">
          "${quarterDateTitle} को समाप्त तिमाही के लिए राजभाषा हिंदी के प्रगामी प्रयोग से संबंधित समेकित तिमाही प्रगति रिपोर्ट "
        </td>
      </tr>
      <tr>
        <td colspan="31" style="font-size: 9.5pt; text-align: center; height: 22px; color: #475569; border: 0.5pt solid #94a3b8;">
          ${officeDetails?.officeNameAddress || 'कार्यालय प्रधान निदेशक लेखापरीक्षा, रेलवे, मुंबई - 400020'} · ${quarterLabel(quarter)} · ${year}
        </td>
      </tr>
      <tr style="height: 6px;"><td colspan="31"></td></tr>
    `;

    // Header Tier 1
    rowsHtml += `
      <tr style="background-color: #1e3a8a; color: #ffffff; font-weight: bold; text-align: center;">
        <th rowspan="2" style="border: 0.5pt solid #94a3b8; width: 32px;">क्र.सं.</th>
        <th rowspan="2" style="border: 0.5pt solid #94a3b8; width: 175px; text-align: left;">मुख्यालय/चर्चगेट व अधीनस्थ कार्यालय 'ख' क्षेत्र के सभी अनुभाग</th>
        <th colspan="3" style="border: 0.5pt solid #94a3b8; background-color: #312e81;">धारा 3(3) के दस्तावेज</th>
        <th colspan="5" style="border: 0.5pt solid #94a3b8; background-color: #1e40af;">हिन्दी में प्राप्त पत्रों की स्थिति (नियम 5)</th>
        <th colspan="4" style="border: 0.5pt solid #94a3b8; background-color: #0369a1;">क' क्षेत्र से अंग्रेजी में प्राप्त पत्रों की स्थिति</th>
        <th colspan="5" style="border: 0.5pt solid #94a3b8; background-color: #0e7490;">'ख' क्षेत्र से अंग्रेजी में प्राप्त पत्रों का जवाब</th>
        <th colspan="4" style="border: 0.5pt solid #94a3b8; background-color: #b45309;">टिप्पणियों की स्थिति</th>
        <th colspan="3" style="border: 0.5pt solid #94a3b8; background-color: #047857;">'क' क्षेत्र को भेजे गए मूल पत्र</th>
        <th colspan="3" style="border: 0.5pt solid #94a3b8; background-color: #0f766e;">'ख' क्षेत्र को भेजे गए मूल पत्र</th>
        <th colspan="2" style="border: 0.5pt solid #94a3b8; background-color: #4338ca;">प्रतिशत (${quarterLabel(quarter).split('·')[1]?.trim() || quarter} ${year})</th>
      </tr>
      <tr style="background-color: #f1f5f9; color: #0f172a; font-weight: bold; text-align: center;">
        <th style="border: 0.5pt solid #cbd5e1;">हिंदी</th>
        <th style="border: 0.5pt solid #cbd5e1;">अंग्रेजी</th>
        <th style="border: 0.5pt solid #cbd5e1;">द्विभाषी</th>
        <th style="border: 0.5pt solid #cbd5e1;">कुल</th>
        <th style="border: 0.5pt solid #cbd5e1;">हिन्दी</th>
        <th style="border: 0.5pt solid #cbd5e1;">अंग्रेजी</th>
        <th style="border: 0.5pt solid #cbd5e1;">फाइल</th>
        <th style="border: 0.5pt solid #cbd5e1;">कुल %</th>
        <th style="border: 0.5pt solid #cbd5e1;">कुल</th>
        <th style="border: 0.5pt solid #cbd5e1;">हिन्दी</th>
        <th style="border: 0.5pt solid #cbd5e1;">अंग्रेजी</th>
        <th style="border: 0.5pt solid #cbd5e1;">फाइल</th>
        <th style="border: 0.5pt solid #cbd5e1;">कुल</th>
        <th style="border: 0.5pt solid #cbd5e1;">हिन्दी</th>
        <th style="border: 0.5pt solid #cbd5e1;">अंग्रेजी</th>
        <th style="border: 0.5pt solid #cbd5e1;">फाइल</th>
        <th style="border: 0.5pt solid #cbd5e1;">कुल %</th>
        <th style="border: 0.5pt solid #cbd5e1;">हिन्दी</th>
        <th style="border: 0.5pt solid #cbd5e1;">अंग्रेजी</th>
        <th style="border: 0.5pt solid #cbd5e1;">कुल</th>
        <th style="border: 0.5pt solid #cbd5e1;">कुल %</th>
        <th style="border: 0.5pt solid #cbd5e1;">हिन्दी</th>
        <th style="border: 0.5pt solid #cbd5e1;">अंग्रेजी</th>
        <th style="border: 0.5pt solid #cbd5e1;">कुल</th>
        <th style="border: 0.5pt solid #cbd5e1;">हिन्दी</th>
        <th style="border: 0.5pt solid #cbd5e1;">अंग्रेजी</th>
        <th style="border: 0.5pt solid #cbd5e1;">कुल</th>
        <th style="border: 0.5pt solid #cbd5e1;">क क्षेत्र %</th>
        <th style="border: 0.5pt solid #cbd5e1;">ख क्षेत्र %</th>
      </tr>
    `;

    groups.forEach(g => {
      if (groupByDivisions) {
        rowsHtml += `
          <tr style="background-color: #e2e8f0; font-weight: bold; color: #1e3a8a;">
            <td colspan="31" style="border: 0.5pt solid #94a3b8; text-align: left; padding: 4px 8px;">
              📍 ${g.groupName} (${g.rows.length} अनुभाग)
            </td>
          </tr>
        `;
      }

      g.rows.forEach(r => {
        const rule5Pct = calcPct(r.b1_s4_hindi_reply + r.b1_s4_no_reply_needed, r.b1_s4_total_received);
        const regBPct = calcPct(r.b1_s5_kha_hindi_reply + r.b1_s5_kha_no_reply, r.b1_s5_kha_total);
        const notingsPct = calcPct(r.b1_s7_hindi_pages, r.b1_s7_total_pages);
        const origKaPct = calcPct(r.b1_s6_ka_hindi, r.b1_s6_ka_total);
        const origKhaPct = calcPct(r.b1_s6_kha_hindi, r.b1_s6_kha_total);

        rowsHtml += `
          <tr>
            <td style="border: 0.5pt solid #cbd5e1; text-align: center;">${r.sno}</td>
            <td style="border: 0.5pt solid #cbd5e1; text-align: left; padding-left: 4px; font-weight: 500;">${r.section_name}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s3_hindi_only}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s3_english_only}</td>
            <td style="border: 0.5pt solid #cbd5e1; font-weight: ${r.b1_s3_bilingual > 0 ? 'bold' : 'normal'};">${r.b1_s3_bilingual}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s4_total_received}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s4_hindi_reply}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s4_english_reply}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s4_no_reply_needed}</td>
            <td style="border: 0.5pt solid #cbd5e1; font-weight: bold;">${rule5Pct}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s5_ka_total}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s5_ka_hindi_reply}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s5_ka_eng_reply}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s5_ka_no_reply}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s5_kha_total}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s5_kha_hindi_reply}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s5_kha_eng_reply}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s5_kha_no_reply}</td>
            <td style="border: 0.5pt solid #cbd5e1; font-weight: bold;">${regBPct}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s7_hindi_pages}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s7_eng_pages}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s7_total_pages}</td>
            <td style="border: 0.5pt solid #cbd5e1; font-weight: bold;">${notingsPct}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s6_ka_hindi}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s6_ka_english}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s6_ka_total}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s6_kha_hindi}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s6_kha_english}</td>
            <td style="border: 0.5pt solid #cbd5e1;">${r.b1_s6_kha_total}</td>
            <td style="border: 0.5pt solid #cbd5e1; font-weight: bold;">${origKaPct}</td>
            <td style="border: 0.5pt solid #cbd5e1; font-weight: bold;">${origKhaPct}</td>
          </tr>
        `;
      });

      if (groupByDivisions) {
        const s = g.subtotal;
        rowsHtml += `
          <tr style="background-color: #f1f5f9; font-weight: bold; color: #1e3a8a;">
            <td style="border: 0.5pt solid #94a3b8;"></td>
            <td style="border: 0.5pt solid #94a3b8; text-align: left; padding-left: 4px;">कुल (${g.groupName})</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s3_hindi_only}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s3_english_only}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s3_bilingual}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s4_total_received}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s4_hindi_reply}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s4_english_reply}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s4_no_reply_needed}</td>
            <td style="border: 0.5pt solid #94a3b8;">${calcPct(s.b1_s4_hindi_reply + s.b1_s4_no_reply_needed, s.b1_s4_total_received)}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s5_ka_total}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s5_ka_hindi_reply}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s5_ka_eng_reply}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s5_ka_no_reply}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s5_kha_total}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s5_kha_hindi_reply}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s5_kha_eng_reply}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s5_kha_no_reply}</td>
            <td style="border: 0.5pt solid #94a3b8;">${calcPct(s.b1_s5_kha_hindi_reply + s.b1_s5_kha_no_reply, s.b1_s5_kha_total)}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s7_hindi_pages}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s7_eng_pages}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s7_total_pages}</td>
            <td style="border: 0.5pt solid #94a3b8;">${calcPct(s.b1_s7_hindi_pages, s.b1_s7_total_pages)}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s6_ka_hindi}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s6_ka_english}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s6_ka_total}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s6_kha_hindi}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s6_kha_english}</td>
            <td style="border: 0.5pt solid #94a3b8;">${s.b1_s6_kha_total}</td>
            <td style="border: 0.5pt solid #94a3b8;">${calcPct(s.b1_s6_ka_hindi, s.b1_s6_ka_total)}</td>
            <td style="border: 0.5pt solid #94a3b8;">${calcPct(s.b1_s6_kha_hindi, s.b1_s6_kha_total)}</td>
          </tr>
        `;
      }
    });

    // Grand Total Row
    const gt = grandTotal;
    rowsHtml += `
      <tr style="background-color: #cbd5e1; font-weight: 900; color: #0f172a;">
        <td style="border: 1pt solid #475569; text-align: center;">★</td>
        <td style="border: 1pt solid #475569; text-align: left; padding-left: 4px;">महायोग (Grand Total)</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s3_hindi_only}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s3_english_only}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s3_bilingual}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s4_total_received}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s4_hindi_reply}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s4_english_reply}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s4_no_reply_needed}</td>
        <td style="border: 1pt solid #475569; background-color: #dcfce7;">${calcPct(gt.b1_s4_hindi_reply + gt.b1_s4_no_reply_needed, gt.b1_s4_total_received)}%</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s5_ka_total}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s5_ka_hindi_reply}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s5_ka_eng_reply}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s5_ka_no_reply}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s5_kha_total}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s5_kha_hindi_reply}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s5_kha_eng_reply}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s5_kha_no_reply}</td>
        <td style="border: 1pt solid #475569; background-color: #dcfce7;">${calcPct(gt.b1_s5_kha_hindi_reply + gt.b1_s5_kha_no_reply, gt.b1_s5_kha_total)}%</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s7_hindi_pages}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s7_eng_pages}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s7_total_pages}</td>
        <td style="border: 1pt solid #475569; background-color: #dcfce7;">${calcPct(gt.b1_s7_hindi_pages, gt.b1_s7_total_pages)}%</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s6_ka_hindi}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s6_ka_english}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s6_ka_total}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s6_kha_hindi}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s6_kha_english}</td>
        <td style="border: 1pt solid #475569;">${gt.b1_s6_kha_total}</td>
        <td style="border: 1pt solid #475569; background-color: #dcfce7;">${calcPct(gt.b1_s6_ka_hindi, gt.b1_s6_ka_total)}%</td>
        <td style="border: 1pt solid #475569; background-color: #dcfce7;">${calcPct(gt.b1_s6_kha_hindi, gt.b1_s6_kha_total)}%</td>
      </tr>
    `;

    // Note
    rowsHtml += `
      <tr style="height: 10px;"><td colspan="31"></td></tr>
      <tr>
        <td colspan="31" style="font-size: 8pt; color: #475569; text-align: left; border: none;">
          नोट : 'ख' से 'क' क्षेत्र को पत्राचार - 90%, 'ख' से 'ख' क्षेत्र को पत्राचार - 90%, 'क' से 'क', 'ख' को पत्राचार - 100%, टिप्पण - क क्षेत्र 80%, ख क्षेत्र - 55% (राजभाषा विभाग, गृह मंत्रालय, वार्षिक कार्यक्रम के अनुसार)
        </td>
      </tr>
    `;

    const excelHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:x="urn:schemas-microsoft-com:office:excel"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta http-equiv="content-type" content="application/vnd.ms-excel; charset=UTF-8"/>
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>समेकित QPR</x:Name>
                <x:WorksheetOptions>
                  <x:Print>
                    <x:ValidPrinterInfo/>
                    <x:PaperSizeIndex>9</x:PaperSizeIndex>
                    <x:Orientation>Landscape</x:Orientation>
                    <x:FitWidth>1</x:FitWidth>
                    <x:FitHeight>99</x:FitHeight>
                  </x:Print>
                  <x:FitToPage/>
                  <x:PageSetup>
                    <x:Layout x:Orientation="Landscape"/>
                    <x:PageMargins x:Bottom="0.2" x:Left="0.12" x:Right="0.12" x:Top="0.2"/>
                  </x:PageSetup>
                  <x:Selected/>
                  <x:DoNotDisplayGridlines/>
                </x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
        <style>
          table { border-collapse: collapse; width: 100%; font-family: Calibri, 'Segoe UI', Arial, sans-serif; font-size: 8pt; }
          th, td { vertical-align: middle; }
        </style>
      </head>
      <body>
        <table>
          ${rowsHtml}
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(["\uFEFF" + excelHtml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Rajbhasha_Consolidated_A4_Landscape_${quarter}_${year}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyToClipboard = () => {
    const csvData = generateCSVContent();
    navigator.clipboard.writeText(csvData).then(() => {
      alert("✅ समेकित रिपोर्ट CSV प्रारूप में क्लिपबोर्ड पर कॉपी हो गई है!");
    });
  };

  // Color helper for compliance targets
  const getBadgeStyle = (valStr, target) => {
    if (!highlightTargets || valStr === 'अमान्य') return {};
    const num = parseFloat(valStr);
    if (Number.isNaN(num)) return {};
    if (num >= target) {
      return { backgroundColor: '#dcfce7', color: '#15803d', fontWeight: 'bold' };
    }
    if (num >= target * 0.8) {
      return { backgroundColor: '#fef3c7', color: '#b45309', fontWeight: 'bold' };
    }
    return { backgroundColor: '#fee2e2', color: '#b91c1c', fontWeight: 'bold' };
  };

  return (
    <div
      ref={containerRef}
      className="consolidated-matrix-view"
      style={{
        width: '100%',
        maxWidth: '100%',
        background: '#fff',
        borderRadius: 8,
        padding: '12px 10px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)'
      }}
    >
      {/* Action Toolbar */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12, borderBottom: '1px solid #e2e8f0', paddingBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 18 }}>📊</span>
          <span style={{ fontWeight: 800, fontSize: 15, color: '#1e293b' }}>
            समेकित विवरणी (A4 लैंडस्केप सारणी)
          </span>
          <span style={{ fontSize: 11, background: '#e0e7ff', color: '#3730a3', padding: '1px 7px', borderRadius: 10, fontWeight: 700 }}>
            {displayRows.length} अनुभाग
          </span>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Zoom / Scale Selector */}
          <div style={{ display: 'inline-flex', alignItems: 'center', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 6, padding: '2px 4px', fontSize: 11 }}>
            <span style={{ marginRight: 4, color: '#64748b', fontWeight: 600 }}>🔍 दृश्य:</span>
            {['100', '85', '75', 'fit'].map(z => (
              <button
                key={z}
                type="button"
                onClick={() => setZoomLevel(z)}
                style={{
                  border: 'none',
                  background: zoomLevel === z ? '#3b82f6' : 'transparent',
                  color: zoomLevel === z ? '#fff' : '#334155',
                  padding: '2px 6px',
                  borderRadius: 4,
                  fontWeight: zoomLevel === z ? 700 : 500,
                  fontSize: 11,
                  cursor: 'pointer'
                }}
              >
                {z === 'fit' ? 'स्क्रीन फिट' : `${z}%`}
              </button>
            ))}
          </div>

          <input
            type="text"
            className="input"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="🔍 खोजें..."
            style={{ width: 120, fontSize: 11.5, height: 28, padding: '2px 6px' }}
          />

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setGroupByDivisions(!groupByDivisions)}
            style={{ fontSize: 11.5, height: 28, padding: '2px 8px' }}
          >
            {groupByDivisions ? '📂 मंडलवार' : '📄 सरल'}
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setHighlightTargets(!highlightTargets)}
            style={{ fontSize: 11.5, height: 28, padding: '2px 8px' }}
          >
            {highlightTargets ? '🎯 लक्ष्य: चालू' : '🎯 लक्ष्य: बंद'}
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setUseOfficialDemo(!useOfficialDemo)}
            style={{ fontSize: 11.5, height: 28, padding: '2px 8px', background: useOfficialDemo ? '#e0f2fe' : undefined }}
            title="25 आधिकारिक अनुभागों और वर्तमान डेटा के बीच टॉगल करें"
          >
            {useOfficialDemo ? '✓ 25 अनुभाग' : '⚡ 25 अनुभाग लोड'}
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleCopyToClipboard}
            style={{ fontSize: 11.5, height: 28, padding: '2px 8px' }}
            title="Excel में पेस्ट करने हेतु कॉपी करें"
          >
            📋 कॉपी
          </button>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setShowImporter(true)}
            style={{ fontSize: 11.5, height: 28, padding: '2px 8px', background: '#4338ca' }}
            title="एक्सेल या CSV फाइल से पुराने समस्त अनुभागों का डेटा लोड करें"
          >
            📥 CSV लोड
          </button>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleDownloadCSV}
            style={{ fontSize: 11.5, height: 28, padding: '2px 8px', background: '#0284c7' }}
            title="CSV डाउनलोड करें"
          >
            📄 CSV
          </button>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleDownloadExcel}
            style={{ fontSize: 11.5, height: 28, padding: '2px 8px', background: '#16a34a', fontWeight: 700 }}
            title="A4 लैंडस्केप में फिट Excel (.xls) फाइल डाउनलोड करें"
          >
            📊 Excel (A4 लैंडस्केप)
          </button>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => window.print()}
            style={{ fontSize: 11.5, height: 28, padding: '2px 10px', background: '#d97706', fontWeight: 800 }}
            title="A4 लैंडस्केप प्रिंट या PDF के रूप में सहेजें"
          >
            🖨️ A4 प्रिंट / PDF
          </button>
        </div>
      </div>

      {/* Printable Title Block */}
      <div className="print-title-block" style={{ textAlign: 'center', marginBottom: 10 }}>
        <h2 style={{ fontSize: 14.5, fontWeight: 800, margin: '0 0 3px', color: '#0f172a' }}>
          "{quarterDateTitle} को समाप्त तिमाही के लिए राजभाषा हिंदी के प्रगामी प्रयोग से संबंधित समेकित तिमाही प्रगति रिपोर्ट "
        </h2>
        <div style={{ fontSize: 11, color: '#475569', fontWeight: 600 }}>
          {officeDetails?.officeNameAddress || 'कार्यालय प्रधान निदेशक लेखापरीक्षा, रेलवे, मुंबई - 400020'} · {quarterLabel(quarter)} · {year}
        </div>
      </div>

      {/* Main 31-Column Data Table Container with scaling */}
      <div
        className="table-responsive-container"
        style={{
          width: '100%',
          overflowX: effectiveScale === 1 ? 'auto' : 'hidden',
          border: '1px solid #cbd5e1',
          borderRadius: 4,
          transform: effectiveScale !== 1 ? `scale(${effectiveScale})` : 'none',
          transformOrigin: 'top left',
          marginBottom: effectiveScale !== 1 ? `-${Math.round((1 - effectiveScale) * 550)}px` : 0
        }}
      >
        <table
          className="consolidated-grid-table"
          style={{
            width: '100%',
            tableLayout: 'fixed',
            borderCollapse: 'collapse',
            fontSize: '10px',
            textAlign: 'center',
            lineHeight: 1.15
          }}
        >
          {/* Precise colgroup defining all 31 columns: Sum = 100.00% */}
          <colgroup>
            <col style={{ width: '2.5%' }} />  {/* 1. S.No */}
            <col style={{ width: '13.5%' }} /> {/* 2. Section Name */}
            {/* 3(3) Documents (3 cols) */}
            <col style={{ width: '2.75%' }} /> {/* 3. Hindi */}
            <col style={{ width: '2.75%' }} /> {/* 4. Eng */}
            <col style={{ width: '2.75%' }} /> {/* 5. Bilingual */}
            {/* Rule 5 (5 cols) */}
            <col style={{ width: '2.75%' }} /> {/* 6. Total */}
            <col style={{ width: '2.75%' }} /> {/* 7. Hindi */}
            <col style={{ width: '2.75%' }} /> {/* 8. Eng */}
            <col style={{ width: '2.75%' }} /> {/* 9. File */}
            <col style={{ width: '3.6%' }} />  {/* 10. Total % */}
            {/* Reg A English Received (4 cols) */}
            <col style={{ width: '2.75%' }} /> {/* 11. Total */}
            <col style={{ width: '2.75%' }} /> {/* 12. Hindi */}
            <col style={{ width: '2.75%' }} /> {/* 13. Eng */}
            <col style={{ width: '2.75%' }} /> {/* 14. File */}
            {/* Reg B English Reply (5 cols) */}
            <col style={{ width: '2.75%' }} /> {/* 15. Total */}
            <col style={{ width: '2.75%' }} /> {/* 16. Hindi */}
            <col style={{ width: '2.75%' }} /> {/* 17. Eng */}
            <col style={{ width: '2.75%' }} /> {/* 18. File */}
            <col style={{ width: '3.6%' }} />  {/* 19. Total % */}
            {/* Notings (4 cols) */}
            <col style={{ width: '2.75%' }} /> {/* 20. Hindi */}
            <col style={{ width: '2.75%' }} /> {/* 21. Eng */}
            <col style={{ width: '2.75%' }} /> {/* 22. Total */}
            <col style={{ width: '3.6%' }} />  {/* 23. Total % */}
            {/* Orig letters Reg A (3 cols) */}
            <col style={{ width: '2.75%' }} /> {/* 24. Hindi */}
            <col style={{ width: '2.75%' }} /> {/* 25. Eng */}
            <col style={{ width: '2.75%' }} /> {/* 26. Total */}
            {/* Orig letters Reg B (3 cols) */}
            <col style={{ width: '2.75%' }} /> {/* 27. Hindi */}
            <col style={{ width: '2.75%' }} /> {/* 28. Eng */}
            <col style={{ width: '2.75%' }} /> {/* 29. Total */}
            {/* Final Percentages (2 cols) */}
            <col style={{ width: '3.6%' }} />  {/* 30. Ka % */}
            <col style={{ width: '3.6%' }} />  {/* 31. Kha % */}
          </colgroup>

          <thead>
            {/* Header Tier 1 */}
            <tr style={{ background: '#1e3a8a', color: '#fff', fontSize: '9.5px', fontWeight: 700 }}>
              <th rowSpan="2" style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>क्र.सं.</th>
              <th rowSpan="2" style={{ border: '1px solid #94a3b8', padding: '3px 2px', textAlign: 'left', wordBreak: 'break-word' }}>
                मुख्यालय/चर्चगेट व अधीनस्थ कार्यालय 'ख' क्षेत्र के सभी अनुभाग
              </th>
              <th colSpan="3" style={{ border: '1px solid #94a3b8', padding: '3px 1px', background: '#312e81' }}>धारा 3(3) दस्तावेज</th>
              <th colSpan="5" style={{ border: '1px solid #94a3b8', padding: '3px 1px', background: '#1e40af' }}>हिन्दी पत्रों की स्थिति (नियम 5)</th>
              <th colSpan="4" style={{ border: '1px solid #94a3b8', padding: '3px 1px', background: '#0369a1' }}>क' क्षेत्र से अंग्रेजी पत्र</th>
              <th colSpan="5" style={{ border: '1px solid #94a3b8', padding: '3px 1px', background: '#0e7490' }}>'ख' क्षेत्र से अंग्रेजी जवाब</th>
              <th colSpan="4" style={{ border: '1px solid #94a3b8', padding: '3px 1px', background: '#b45309' }}>टिप्पणियों की स्थिति</th>
              <th colSpan="3" style={{ border: '1px solid #94a3b8', padding: '3px 1px', background: '#047857' }}>'क' क्षेत्र मूल पत्र</th>
              <th colSpan="3" style={{ border: '1px solid #94a3b8', padding: '3px 1px', background: '#0f766e' }}>'ख' क्षेत्र मूल पत्र</th>
              <th colSpan="2" style={{ border: '1px solid #94a3b8', padding: '3px 1px', background: '#4338ca' }}>
                {quarterLabel(quarter).split('·')[1]?.trim() || quarter} {year} (%)
              </th>
            </tr>

            {/* Header Tier 2 */}
            <tr style={{ background: '#f1f5f9', color: '#1e293b', fontSize: '9px', fontWeight: 700 }}>
              {/* 3(3) */}
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>हिंदी</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>अंग्रेजी</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>द्विभाषी</th>

              {/* Rule 5 */}
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>कुल</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>हिन्दी</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>अंग्रेजी</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>फाइल</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>कुल %</th>

              {/* Reg A English */}
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>कुल</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>हिन्दी</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>अंग्रेजी</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>फाइल</th>

              {/* Reg B English Reply */}
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>कुल</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>हिन्दी</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>अंग्रेजी</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>फाइल</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>कुल %</th>

              {/* Notings */}
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>हिन्दी</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>अंग्रेजी</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>कुल</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>कुल %</th>

              {/* Orig Reg A */}
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>हिन्दी</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>अंग्रेजी</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>कुल</th>

              {/* Orig Reg B */}
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>हिन्दी</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>अंग्रेजी</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>कुल</th>

              {/* Final % */}
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>क %</th>
              <th style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>ख %</th>
            </tr>
          </thead>

          <tbody>
            {groups.map((group, gIdx) => (
              <React.Fragment key={group.groupName || gIdx}>
                {groupByDivisions && (
                  <tr style={{ background: '#f8fafc', fontWeight: 800, textAlign: 'left' }}>
                    <td colSpan="31" style={{ border: '1px solid #cbd5e1', padding: '3px 6px', color: '#1e3a8a', fontSize: '10px', background: '#e2e8f0' }}>
                      📍 {group.groupName} ({group.rows.length} अनुभाग)
                    </td>
                  </tr>
                )}

                {group.rows.map((r, rIdx) => {
                  const rule5Pct = calcPct(r.b1_s4_hindi_reply + r.b1_s4_no_reply_needed, r.b1_s4_total_received);
                  const regBPct = calcPct(r.b1_s5_kha_hindi_reply + r.b1_s5_kha_no_reply, r.b1_s5_kha_total);
                  const notingsPct = calcPct(r.b1_s7_hindi_pages, r.b1_s7_total_pages);
                  const origKaPct = calcPct(r.b1_s6_ka_hindi, r.b1_s6_ka_total);
                  const origKhaPct = calcPct(r.b1_s6_kha_hindi, r.b1_s6_kha_total);

                  return (
                    <tr key={r.section_name || rIdx} style={{ background: rIdx % 2 === 0 ? '#fff' : '#f8fafc' }}>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.sno || rIdx + 1}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 4px', textAlign: 'left', fontWeight: 600, color: '#0f172a', wordBreak: 'break-word' }}>
                        {r.section_name}
                      </td>

                      {/* 3(3) */}
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s3_hindi_only}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s3_english_only}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px', fontWeight: r.b1_s3_bilingual > 0 ? 700 : 400 }}>{r.b1_s3_bilingual}</td>

                      {/* Rule 5 */}
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s4_total_received}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s4_hindi_reply}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s4_english_reply}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s4_no_reply_needed}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px', ...getBadgeStyle(rule5Pct, 100) }}>
                        {rule5Pct}
                      </td>

                      {/* Reg A English */}
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s5_ka_total}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s5_ka_hindi_reply}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s5_ka_eng_reply}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s5_ka_no_reply}</td>

                      {/* Reg B English Reply */}
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s5_kha_total}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s5_kha_hindi_reply}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s5_kha_eng_reply}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s5_kha_no_reply}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px', ...getBadgeStyle(regBPct, 90) }}>
                        {regBPct}
                      </td>

                      {/* Notings */}
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s7_hindi_pages}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s7_eng_pages}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s7_total_pages}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px', ...getBadgeStyle(notingsPct, 55) }}>
                        {notingsPct}
                      </td>

                      {/* Orig Reg A */}
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s6_ka_hindi}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s6_ka_english}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s6_ka_total}</td>

                      {/* Orig Reg B */}
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s6_kha_hindi}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s6_kha_english}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px' }}>{r.b1_s6_kha_total}</td>

                      {/* Pct */}
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px', ...getBadgeStyle(origKaPct, 90) }}>
                        {origKaPct}
                      </td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '2px 1px', ...getBadgeStyle(origKhaPct, 90) }}>
                        {origKhaPct}
                      </td>
                    </tr>
                  );
                })}

                {/* Group Subtotal Row */}
                {groupByDivisions && (
                  <tr style={{ background: '#f1f5f9', fontWeight: 800, color: '#1e3a8a' }}>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}></td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 4px', textAlign: 'left' }}>कुल ({group.groupName})</td>

                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s3_hindi_only}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s3_english_only}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s3_bilingual}</td>

                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s4_total_received}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s4_hindi_reply}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s4_english_reply}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s4_no_reply_needed}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>
                      {calcPct(group.subtotal.b1_s4_hindi_reply + group.subtotal.b1_s4_no_reply_needed, group.subtotal.b1_s4_total_received)}
                    </td>

                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s5_ka_total}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s5_ka_hindi_reply}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s5_ka_eng_reply}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s5_ka_no_reply}</td>

                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s5_kha_total}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s5_kha_hindi_reply}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s5_kha_eng_reply}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s5_kha_no_reply}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>
                      {calcPct(group.subtotal.b1_s5_kha_hindi_reply + group.subtotal.b1_s5_kha_no_reply, group.subtotal.b1_s5_kha_total)}
                    </td>

                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s7_hindi_pages}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s7_eng_pages}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s7_total_pages}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>
                      {calcPct(group.subtotal.b1_s7_hindi_pages, group.subtotal.b1_s7_total_pages)}
                    </td>

                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s6_ka_hindi}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s6_ka_english}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s6_ka_total}</td>

                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s6_kha_hindi}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s6_kha_english}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>{group.subtotal.b1_s6_kha_total}</td>

                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>
                      {calcPct(group.subtotal.b1_s6_ka_hindi, group.subtotal.b1_s6_ka_total)}
                    </td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '2px 1px' }}>
                      {calcPct(group.subtotal.b1_s6_kha_hindi, group.subtotal.b1_s6_kha_total)}
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}

            {/* Grand Total Row */}
            <tr style={{ background: '#e2e8f0', fontWeight: 900, color: '#0f172a', borderTop: '2px solid #64748b' }}>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>★</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 4px', textAlign: 'left', fontSize: '10px' }}>
                महायोग (Grand Total)
              </td>

              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s3_hindi_only}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s3_english_only}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s3_bilingual}</td>

              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s4_total_received}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s4_hindi_reply}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s4_english_reply}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s4_no_reply_needed}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px', background: '#dcfce7' }}>
                {calcPct(grandTotal.b1_s4_hindi_reply + grandTotal.b1_s4_no_reply_needed, grandTotal.b1_s4_total_received)}%
              </td>

              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s5_ka_total}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s5_ka_hindi_reply}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s5_ka_eng_reply}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s5_ka_no_reply}</td>

              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s5_kha_total}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s5_kha_hindi_reply}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s5_kha_eng_reply}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s5_kha_no_reply}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px', background: '#dcfce7' }}>
                {calcPct(grandTotal.b1_s5_kha_hindi_reply + grandTotal.b1_s5_kha_no_reply, grandTotal.b1_s5_kha_total)}%
              </td>

              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s7_hindi_pages}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s7_eng_pages}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s7_total_pages}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px', background: '#dcfce7' }}>
                {calcPct(grandTotal.b1_s7_hindi_pages, grandTotal.b1_s7_total_pages)}%
              </td>

              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s6_ka_hindi}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s6_ka_english}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s6_ka_total}</td>

              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s6_kha_hindi}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s6_kha_english}</td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px' }}>{grandTotal.b1_s6_kha_total}</td>

              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px', background: '#dcfce7' }}>
                {calcPct(grandTotal.b1_s6_ka_hindi, grandTotal.b1_s6_ka_total)}%
              </td>
              <td style={{ border: '1px solid #94a3b8', padding: '3px 1px', background: '#dcfce7' }}>
                {calcPct(grandTotal.b1_s6_kha_hindi, grandTotal.b1_s6_kha_total)}%
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Official Footnote */}
      <div className="print-footnote" style={{ marginTop: 10, padding: '8px 10px', background: '#f8fafc', borderLeft: '3px solid #3b82f6', borderRadius: 4, fontSize: '10px', color: '#334155', lineHeight: 1.4 }}>
        <strong>नोट :</strong> 'ख' से 'क' क्षेत्र को पत्राचार - <strong>90%</strong>, 'ख' से 'ख' क्षेत्र को पत्राचार - <strong>90%</strong>, 'क' से 'क', 'ख' को पत्राचार - <strong>100%</strong>, टिप्पण - क क्षेत्र <strong>80%</strong>, ख क्षेत्र - <strong>55%</strong> (राजभाषा विभाग, गृह मंत्रालय, वार्षिक कार्यक्रम के अनुसार)
      </div>

      <BulkReportImporterModal
        isOpen={showImporter}
        onClose={() => setShowImporter(false)}
        onSuccess={() => {
          setShowImporter(false);
          window.location.reload();
        }}
        currentQuarter={quarter}
        currentYear={year}
      />

      <style>{`
        @media print {
          @page {
            size: A4 landscape !important;
            margin: 4mm 4mm 4mm 4mm !important;
          }
          html, body {
            width: 100% !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .app-shell, .page, .page-wide, .card, .consolidated-matrix-view, .table-responsive-container {
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: visible !important;
            border: none !important;
            box-shadow: none !important;
            background: transparent !important;
            transform: none !important;
          }
          .no-print {
            display: none !important;
          }
          .print-title-block {
            margin-bottom: 4px !important;
          }
          .print-title-block h2 {
            font-size: 10pt !important;
            margin: 0 0 2px !important;
            line-height: 1.15 !important;
          }
          .print-title-block div {
            font-size: 7.5pt !important;
          }
          .consolidated-grid-table {
            width: 100% !important;
            table-layout: fixed !important;
            border-collapse: collapse !important;
            font-size: 5.7pt !important;
            line-height: 1.05 !important;
          }
          .consolidated-grid-table th {
            font-size: 5.3pt !important;
            padding: 1.5px 0.5px !important;
            line-height: 1.02 !important;
            border: 0.5pt solid #475569 !important;
            word-break: break-word !important;
          }
          .consolidated-grid-table td {
            font-size: 5.8pt !important;
            padding: 1px 0.5px !important;
            border: 0.5pt solid #94a3b8 !important;
            word-break: break-word !important;
          }
          tr {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          thead {
            display: table-header-group !important;
          }
          .print-footnote {
            font-size: 6.2pt !important;
            margin-top: 4px !important;
            padding: 3px 5px !important;
            line-height: 1.25 !important;
            page-break-inside: avoid !important;
          }
        }
      `}</style>
    </div>
  );
};
