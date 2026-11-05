import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { supabase } from '../supabaseClient';

export const STORAGE_SECTIONS_KEY = 'rajbhasha_sections_cache';

// All 25 Official Sections for PDA Railway, Mumbai (matching uploaded Excel sheet)
export const DEFAULT_SECTIONS = [
  { id: 1, section_name: 'एसएओ/प्रशासन' },
  { id: 2, section_name: 'एसएओ/बुक्सवबजट' },
  { id: 3, section_name: 'एसएओ/समन्वय' },
  { id: 4, section_name: 'एसएओ/रिपोर्ट' },
  { id: 5, section_name: 'एसएओ/आंतरिकनमूनालेखापरीक्षा' },
  { id: 6, section_name: 'एसएओ/स्थापनावव्यय' },
  { id: 7, section_name: 'एसएओ/भंडार' },
  { id: 8, section_name: 'एसएओ/ईडीपी' },
  { id: 9, section_name: 'एसएओ/निरीक्षण' },
  { id: 10, section_name: 'एसएओ/एमआरवीसी' },
  { id: 11, section_name: 'एसएओ/सवनि-I' },
  { id: 12, section_name: 'एसएओ/सवनि-II' },
  { id: 13, section_name: 'एसएओ/यातायात दावा सहित' },
  { id: 14, section_name: 'एसएओ-I, मुंबईसेंट्रलमंडल' },
  { id: 15, section_name: 'एसएओ/कावभ' },
  { id: 16, section_name: 'एसएओ/प्रशिक्षण' },
  { id: 17, section_name: 'एसएओ-I/वड़ोदरा मंडल' },
  { id: 18, section_name: 'एसएओ-I/अहमदाबाद' },
  { id: 19, section_name: 'एसएओ-I/सवनि/अहमदाबाद' },
  { id: 20, section_name: 'एसएओ-II/अहमदाबाद मंडल' },
  { id: 21, section_name: 'एसएओ/राजकोट मंडल' },
  { id: 22, section_name: 'एसएओ/भावनगर' },
  { id: 23, section_name: 'एसएओ-I/रतलाम मंडल' },
  { id: 24, section_name: 'एसएओ-II/रतलाम मंडल' },
  { id: 25, section_name: 'एसएओ/अजमेर यातायात' }
];

export const getInitialSections = () => {
  try {
    const stored = localStorage.getItem(STORAGE_SECTIONS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Validate that it has the updated 25 sections list
      if (
        Array.isArray(parsed) &&
        parsed.length === 25 &&
        parsed[0]?.section_name === 'एसएओ/प्रशासन'
      ) {
        return parsed;
      }
    }
  } catch (e) {
    // ignore
  }
  // Reset cache with the 25 official sections
  localStorage.setItem(STORAGE_SECTIONS_KEY, JSON.stringify(DEFAULT_SECTIONS));
  return DEFAULT_SECTIONS;
};

export function useSections() {
  const [sections, setSections] = useState(getInitialSections);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchSections = useCallback(async () => {
    if (!user) {
      setSections([]);
      setLoading(false);
      return;
    }

    try {
      const QUERY_TIMEOUT = 2500;
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Query timeout')), QUERY_TIMEOUT)
      );
      const { data, error } = await Promise.race([
        supabase.from('sections').select('*').order('id'),
        timeoutPromise
      ]);

      if (!error && Array.isArray(data) && data.length >= 25 && data[0]?.section_name === 'एसएओ/प्रशासन') {
        setSections(data);
        localStorage.setItem(STORAGE_SECTIONS_KEY, JSON.stringify(data));
      } else {
        const cached = getInitialSections();
        setSections(cached);
      }
    } catch (e) {
      const cached = getInitialSections();
      setSections(cached);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchSections();
  }, [fetchSections]);

  const addSection = async (sectionName) => {
    const trimmed = sectionName?.trim();
    if (!trimmed) {
      throw new Error("कृपया अनुभाग का नाम दर्ज करें।");
    }

    if (sections.some(s => s.section_name.trim().toLowerCase() === trimmed.toLowerCase())) {
      throw new Error(`'${trimmed}' नाम का अनुभाग पहले से मौजूद है।`);
    }

    const nextId = sections.reduce((max, s) => Math.max(max, typeof s.id === 'number' ? s.id : 0), 0) + 1;
    const newSection = { id: nextId, section_name: trimmed };

    try {
      const { data, error } = await supabase.from('sections').insert([{ section_name: trimmed }]).select();
      if (!error && data && data[0] && data[0].id) {
        newSection.id = data[0].id;
      }
    } catch (err) {
      console.warn("Supabase sections insert note:", err);
    }

    const updated = [...sections, newSection];
    setSections(updated);
    try {
      localStorage.setItem(STORAGE_SECTIONS_KEY, JSON.stringify(updated));
    } catch (e) {}

    return newSection;
  };

  const deleteSection = async (id) => {
    try {
      await supabase.from('sections').delete().eq('id', id);
    } catch (err) {
      console.warn("Supabase sections delete note:", err);
    }

    const updated = sections.filter(s => s.id !== id);
    setSections(updated);
    try {
      localStorage.setItem(STORAGE_SECTIONS_KEY, JSON.stringify(updated));
    } catch (e) {}
  };

  return { sections, loading, addSection, deleteSection, refetch: fetchSections };
}
