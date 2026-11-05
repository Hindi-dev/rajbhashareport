import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { supabase } from '../supabaseClient';
import { OFFICIAL_25_SECTIONS_DATA } from '../constants/officialSectionsData';

const STORAGE_REPORTS_KEY = 'rajbhasha_reports_cache';

// Valid minimal 1-page sample PDF as a base64 Data URI for demo reports
const SAMPLE_CERT_PDF_DATA_URI = "data:application/pdf;base64,JVBERi0xLjQKJeLjz9MKMSAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMiAwIFIKPj4KZW5kb2JqCjIgMCBvYmoKPDwKL1R5cGUgL1BhZ2VzCi9LaWRzIFszIDAgUl0KL0NvdW50IDEKPj4KZW5kb2JqCjMgMCBvYmoKPDwKL1R5cGUgL1BhZ2UKL1BhcmVudCAyIDAgUgovTWVkaWFCb3ggWzAgMCA2MTIgNzkyXQovQ29udGVudHMgNCAwIFIKL1Jlc291cmNlcyA8PAovRm9udCA8PAovRjEgNSAwIFIKPj4KPj4KPj4KZW5kb2JqCjQgMCBvYmoKPDwKL0xlbmd0aCAxMTUKPj4Kc3RyZWFtCkJUCi9GMSAxOCBUZgoxMDAgNzAwIFRECihoYXN0YWtzaGFyaXQgUHJhbWFuLVBhdHJhIC0gUmFqYmhhc2hhIFFQUikgVGoKMCAtdjIwIFRECihoYXBwcm92ZWQgYW5kIFZlcmlmaWVkKSBUagpFVAplbmRzdHJlYW0KZW5kb2JqCjUgMCBvYmoKPDwKL1R5cGUgL1ZvbnQKL1N1YnR5cGUgL1R5cGUxCi9CYXNlRm9udCAvSGVsdmV0aWNhCj4+CmVuZG9iagp4cmVmCjAgNgowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwMTggMDAwMDAgbiAKMDAwMDAwMDA2OCAwMDAwMCBuIAowMDAwMDAwMTI1IDAwMDAwIG4gCjAwMDAwMDAyNDcgMDAwMDAgbiAKMDAwMDAwMDQxNiAwMDAwMCBuIAp0cmFpbGVyCjw8Ci9TaXplIDYKL1Jvb3QgMSAwIFIKPj4Kc3RhcnR4cmVmCjUwNAolJUVPRgo=";

const SAMPLE_REPORTS = OFFICIAL_25_SECTIONS_DATA.map((r, idx) => {
  const cleanSecId = r.section_name.replace(/[^a-zA-Z0-9\u0900-\u097F]/g, '_').slice(0, 15);
  return {
    id: `sec-report-${idx + 1}-2026-q2`,
    ackId: `RAJ-2026-Q2-${r.sno}-${cleanSecId}`,
    section_name: r.section_name,
    quarter: 'Q2',
    year: '2026',
    region: 'ख',
    status: 'SUBMITTED',
    officeNameAddress: 'कार्यालय प्रधान निदेशक लेखापरीक्षा, रेलवे, मुंबई - 400020',
    officerPhone: '022-22001122',
    officerEmail: 'hindi@railway.gov.in',
    b1_s3_total_issued: String(r.b1_s3_hindi_only + r.b1_s3_english_only + r.b1_s3_bilingual),
    b1_s3_bilingual: String(r.b1_s3_bilingual),
    b1_s3_english_only: String(r.b1_s3_english_only),
    b1_s3_hindi_only: String(r.b1_s3_hindi_only),
    b1_s4_total_received: String(r.b1_s4_total_received),
    b1_s4_hindi_reply: String(r.b1_s4_hindi_reply),
    b1_s4_english_reply: String(r.b1_s4_english_reply),
    b1_s4_no_reply_needed: String(r.b1_s4_no_reply_needed),
    b1_s5_ka_total: String(r.b1_s5_ka_total),
    b1_s5_ka_hindi_reply: String(r.b1_s5_ka_hindi_reply),
    b1_s5_ka_eng_reply: String(r.b1_s5_ka_eng_reply),
    b1_s5_ka_no_reply: String(r.b1_s5_ka_no_reply),
    b1_s5_kha_total: String(r.b1_s5_kha_total),
    b1_s5_kha_hindi_reply: String(r.b1_s5_kha_hindi_reply),
    b1_s5_kha_eng_reply: String(r.b1_s5_kha_eng_reply),
    b1_s5_kha_no_reply: String(r.b1_s5_kha_no_reply),
    b1_s7_hindi_pages: String(r.b1_s7_hindi_pages),
    b1_s7_eng_pages: String(r.b1_s7_eng_pages),
    b1_s7_total_pages: String(r.b1_s7_total_pages),
    b1_s6_ka_hindi: String(r.b1_s6_ka_hindi),
    b1_s6_ka_english: String(r.b1_s6_ka_english),
    b1_s6_ka_total: String(r.b1_s6_ka_total),
    b1_s6_kha_hindi: String(r.b1_s6_kha_hindi),
    b1_s6_kha_english: String(r.b1_s6_kha_english),
    b1_s6_kha_total: String(r.b1_s6_kha_total),
    b1_cert_name: 'श्री भारत भूषण (STO)',
    b1_cert_desig: 'वरिष्ठ अनुवाद अधिकारी',
    b1_cert_date: '2026-09-30',
    b1_cert_agreed: true,
  };
});

const normalizeReport = (r) => ({
  ...r,
  ackId: r.ackId || r.ack_id,
  officeNameAddress: r.officeNameAddress || r.office_name_address,
  officerPhone: r.officerPhone || r.officer_phone,
  officerEmail: r.officerEmail || r.officer_email,
  b1_s11_special_achievements: r.b1_s11_special_achievements || r.b1_s11_special || "",
});

export const DELETED_REPORTS_KEY = 'rajbhasha_deleted_report_ids';

export const getDeletedReportIds = () => {
  try {
    const raw = localStorage.getItem(DELETED_REPORTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
};

export const markReportAsDeleted = (id, ackId) => {
  try {
    const list = getDeletedReportIds();
    let changed = false;
    const cleanId = id ? String(id).trim() : null;
    const cleanAck = ackId ? String(ackId).trim() : null;
    if (cleanId && !list.includes(cleanId)) {
      list.push(cleanId);
      changed = true;
    }
    if (cleanAck && !list.includes(cleanAck)) {
      list.push(cleanAck);
      changed = true;
    }
    if (changed) {
      localStorage.setItem(DELETED_REPORTS_KEY, JSON.stringify(list));
    }
  } catch (e) {}
};

export const isReportDeleted = (report, deletedIds = null) => {
  if (!report) return false;
  const list = deletedIds || getDeletedReportIds();
  if (list.length === 0) return false;
  const id = report.id ? String(report.id).trim() : null;
  const ackId = report.ackId ? String(report.ackId).trim() : null;
  const ack_id = report.ack_id ? String(report.ack_id).trim() : null;
  const ackid = report.ackid ? String(report.ackid).trim() : null;
  return Boolean(
    (id && list.includes(id)) ||
    (ackId && list.includes(ackId)) ||
    (ack_id && list.includes(ack_id)) ||
    (ackid && list.includes(ackid))
  );
};

export function useReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, profile } = useAuth();

  const getCachedReports = () => {
    const deletedList = getDeletedReportIds();
    try {
      const stored = localStorage.getItem(STORAGE_REPORTS_KEY);
      if (stored !== null) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Check if outdated 6 sections exist in cache; if so, refresh with the 25 sections
          const hasOld = parsed.some(r => r.section_name === 'प्रशासन अनुभाग' || r.section_name === 'लेखा अनुभाग');
          if (!hasOld && parsed.length >= 25) {
            return parsed.filter(r => !isReportDeleted(r, deletedList));
          }
        }
      }
    } catch (e) {
      // ignore
    }
    const initial = SAMPLE_REPORTS.filter(r => !isReportDeleted(r, deletedList));
    localStorage.setItem(STORAGE_REPORTS_KEY, JSON.stringify(initial));
    return initial;
  };

  const filterByRole = useCallback((rawList) => {
    if (!profile) return rawList;
    if (
      profile.role === 'HINDI_CELL' ||
      profile.section_name === 'सभी अनुभाग' ||
      profile.section_name === 'प्रशासन मुख्यालय' ||
      !profile.section_name
    ) {
      return rawList;
    }
    const section = profile.mapped_section || profile.section_name;
    const filtered = rawList.filter(r => r.section_name === section);
    return filtered.length > 0 ? filtered : rawList;
  }, [profile]);

  const fetchReports = useCallback(async () => {
    if (!user || !profile) {
      setReports([]);
      setLoading(false);
      return;
    }

    const deletedList = getDeletedReportIds();

    try {
      let query = supabase.from('reports').select('*').order('created_at', { ascending: false });
      if (
        profile.role !== 'HINDI_CELL' &&
        profile.section_name &&
        profile.section_name !== 'सभी अनुभाग' &&
        profile.section_name !== 'प्रशासन मुख्यालय'
      ) {
        const section = profile.mapped_section || profile.section_name;
        query = query.eq('section_name', section);
      }

      // Race against a 3-second timeout to avoid hanging on unreachable Supabase
      const QUERY_TIMEOUT = 3000;
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Query timeout')), QUERY_TIMEOUT)
      );
      const { data, error } = await Promise.race([query, timeoutPromise]);
      if (!error && Array.isArray(data) && data.length > 0) {
        const normalized = data
          .map(normalizeReport)
          .filter(r => !isReportDeleted(r, deletedList));
        setReports(filterByRole(normalized));
        localStorage.setItem(STORAGE_REPORTS_KEY, JSON.stringify(normalized));
      } else {
        // Fallback to cache / demo reports filtered by role and tombstone
        const cached = getCachedReports();
        setReports(filterByRole(cached));
      }
    } catch (err) {
      const cached = getCachedReports();
      setReports(filterByRole(cached));
    } finally {
      setLoading(false);
    }
  }, [user, profile, filterByRole]);

  const deleteReport = useCallback(async (id, ackId) => {
    const cleanId = id ? String(id).trim() : null;
    const cleanAck = ackId ? String(ackId).trim() : null;

    // 1. Mark as permanently deleted in tombstone storage
    markReportAsDeleted(cleanId, cleanAck);

    const matchesTarget = (r) => {
      if (!r) return false;
      if (cleanId && r.id && String(r.id).trim() === cleanId) return true;
      if (cleanAck) {
        if (r.ackId && String(r.ackId).trim() === cleanAck) return true;
        if (r.ack_id && String(r.ack_id).trim() === cleanAck) return true;
        if (r.ackid && String(r.ackid).trim() === cleanAck) return true;
      }
      return false;
    };

    // 2. Immediately update state so item vanishes instantly without delay
    setReports(prev => prev.filter(r => !matchesTarget(r)));

    // 3. Update localStorage cache
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_REPORTS_KEY) || '[]');
      if (Array.isArray(stored)) {
        const updated = stored.filter(r => !matchesTarget(r));
        localStorage.setItem(STORAGE_REPORTS_KEY, JSON.stringify(updated));
      }
    } catch (e) {}

    // 4. Delete from Supabase remotely in parallel
    try {
      if (cleanId && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(cleanId)) {
        await supabase.from('reports').delete().eq('id', cleanId);
      }
      if (cleanAck) {
        await supabase.from('reports').delete().eq('ackid', cleanAck);
      }
    } catch (e) {
      console.warn("Supabase remote delete note:", e);
    }
  }, []);

  useEffect(() => {
    fetchReports();
    try {
      const channel = supabase.channel('db-reports-changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, () => { fetchReports(); })
        .subscribe();
      return () => { supabase.removeChannel(channel).catch(() => {}); };
    } catch (e) {
      // offline
    }
  }, [fetchReports]);

  return { reports, loading, refetch: fetchReports, deleteReport };
}
