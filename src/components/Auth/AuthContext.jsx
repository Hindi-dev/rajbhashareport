import React, { createContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../../supabaseClient';
import { useToast } from '../Common/Toast';

export const AuthContext = createContext(null);

export const DEMO_ACCOUNTS = {
  deo: {
    email: 'deo@railway.gov.in',
    password: 'password123',
    role: 'DEO',
    user: { id: '2d09c8eb-f06d-4700-ac77-846cca03e516', email: 'deo@railway.gov.in' },
    profile: {
      id: '2d09c8eb-f06d-4700-ac77-846cca03e516',
      email: 'deo@railway.gov.in',
      full_name: 'श्री राजेश कुमार (डाटा एंट्री ऑपरेटर)',
      role: 'DEO',
      section_name: 'प्रशासन अनुभाग',
      mapped_section: 'प्रशासन अनुभाग',
      designation: 'वरिष्ठ लिपिक / DEO',
      phone: '022-22001122'
    }
  },
  aao: {
    email: 'aao@railway.gov.in',
    password: 'password123',
    role: 'AAO',
    user: { id: 'bb835eb8-4d65-4e11-9f98-594a208275d3', email: 'aao@railway.gov.in' },
    profile: {
      id: 'bb835eb8-4d65-4e11-9f98-594a208275d3',
      email: 'aao@railway.gov.in',
      full_name: 'श्री सुनील शर्मा (AAO)',
      role: 'AAO',
      section_name: 'प्रशासन मुख्यालय',
      mapped_section: 'सभी अनुभाग',
      designation: 'सहायक लेखापरीक्षा अधिकारी (AAO)',
      phone: '022-22003344'
    }
  },
  sao: {
    email: 'sao@railway.gov.in',
    password: 'password123',
    role: 'SAO',
    user: { id: '335991f9-eda0-43e5-816d-2f6a3843912e', email: 'sao@railway.gov.in' },
    profile: {
      id: '335991f9-eda0-43e5-816d-2f6a3843912e',
      email: 'sao@railway.gov.in',
      full_name: 'श्री अनिल मेहता (SAO)',
      role: 'SAO',
      section_name: 'प्रशासन मुख्यालय',
      mapped_section: 'सभी अनुभाग',
      designation: 'वरिष्ठ लेखापरीक्षा अधिकारी (SAO)',
      phone: '022-22005566'
    }
  },

  superadmin: {
    email: 'superadmin@railway.gov.in',
    password: 'Admin@2026',
    role: 'HINDI_CELL',
    user: { id: '6cf14d71-4ce1-4b86-ba8c-ea36e412f3a5', email: 'superadmin@railway.gov.in' },
    profile: {
      id: '6cf14d71-4ce1-4b86-ba8c-ea36e412f3a5',
      email: 'superadmin@railway.gov.in',
      full_name: 'श्री भारत भूषण (वरिष्ठ अनुवाद अधिकारी)',
      role: 'HINDI_CELL',
      section_name: 'हिंदी प्रकोष्ठ / राजभाषा विभाग',
      mapped_section: 'सभी अनुभाग',
      designation: 'वरिष्ठ अनुवाद अधिकारी (STO) / Super Admin',
      phone: '022-22007788'
    }
  },
  deo_admin: {
    email: 'deo.admin@railway.gov.in',
    password: 'Section@2026',
    role: 'DEO',
    user: { id: '2d09c8eb-f06d-4700-ac77-846cca03e516', email: 'deo.admin@railway.gov.in' },
    profile: {
      id: '2d09c8eb-f06d-4700-ac77-846cca03e516',
      email: 'deo.admin@railway.gov.in',
      full_name: 'श्री राजेश कुमार (DEO प्रशासन)',
      role: 'DEO',
      section_id: 1,
      section_name: 'प्रशासन अनुभाग',
      mapped_section: 'प्रशासन अनुभाग',
      designation: 'डाटा एंट्री ऑपरेटर / प्रशासन',
      phone: '022-22001101'
    }
  },
  deo_accounts: {
    email: 'deo.accounts@railway.gov.in',
    password: 'Section@2026',
    role: 'DEO',
    user: { id: 'acc-2d09c8eb-f06d-4700-ac77-846cca03e517', email: 'deo.accounts@railway.gov.in' },
    profile: {
      id: 'acc-2d09c8eb-f06d-4700-ac77-846cca03e517',
      email: 'deo.accounts@railway.gov.in',
      full_name: 'श्री राहुल वर्मा (DEO लेखा)',
      role: 'DEO',
      section_id: 2,
      section_name: 'लेखा अनुभाग',
      mapped_section: 'लेखा अनुभाग',
      designation: 'डाटा एंट्री ऑपरेटर / लेखा',
      phone: '022-22001102'
    }
  },
  deo_establishment: {
    email: 'deo.establishment@railway.gov.in',
    password: 'Section@2026',
    role: 'DEO',
    user: { id: 'est-2d09c8eb-f06d-4700-ac77-846cca03e518', email: 'deo.establishment@railway.gov.in' },
    profile: {
      id: 'est-2d09c8eb-f06d-4700-ac77-846cca03e518',
      email: 'deo.establishment@railway.gov.in',
      full_name: 'सुश्री प्रिया सिंह (DEO स्थापना)',
      role: 'DEO',
      section_id: 3,
      section_name: 'स्थापना अनुभाग',
      mapped_section: 'स्थापना अनुभाग',
      designation: 'डाटा एंट्री ऑपरेटर / स्थापना',
      phone: '022-22001103'
    }
  },
  deo_traffic: {
    email: 'deo.traffic@railway.gov.in',
    password: 'Section@2026',
    role: 'DEO',
    user: { id: 'trf-2d09c8eb-f06d-4700-ac77-846cca03e519', email: 'deo.traffic@railway.gov.in' },
    profile: {
      id: 'trf-2d09c8eb-f06d-4700-ac77-846cca03e519',
      email: 'deo.traffic@railway.gov.in',
      full_name: 'श्री अमित देसाई (DEO यातायात)',
      role: 'DEO',
      section_id: 4,
      section_name: 'यातायात लेखापरीक्षा अनुभाग',
      mapped_section: 'यातायात लेखापरीक्षा अनुभाग',
      designation: 'डाटा एंट्री ऑपरेटर / यातायात',
      phone: '022-22001104'
    }
  },
  deo_expenditure: {
    email: 'deo.expenditure@railway.gov.in',
    password: 'Section@2026',
    role: 'DEO',
    user: { id: 'exp-2d09c8eb-f06d-4700-ac77-846cca03e520', email: 'deo.expenditure@railway.gov.in' },
    profile: {
      id: 'exp-2d09c8eb-f06d-4700-ac77-846cca03e520',
      email: 'deo.expenditure@railway.gov.in',
      full_name: 'श्री विकास पाटिल (DEO व्यय)',
      role: 'DEO',
      section_id: 5,
      section_name: 'व्यय लेखापरीक्षा अनुभाग',
      mapped_section: 'व्यय लेखापरीक्षा अनुभाग',
      designation: 'डाटा एंट्री ऑपरेटर / व्यय',
      phone: '022-22001105'
    }
  },
  deo_stores: {
    email: 'deo.stores@railway.gov.in',
    password: 'Section@2026',
    role: 'DEO',
    user: { id: 'str-2d09c8eb-f06d-4700-ac77-846cca03e521', email: 'deo.stores@railway.gov.in' },
    profile: {
      id: 'str-2d09c8eb-f06d-4700-ac77-846cca03e521',
      email: 'deo.stores@railway.gov.in',
      full_name: 'श्री संदीप कुलकर्णी (DEO भंडार)',
      role: 'DEO',
      section_id: 6,
      section_name: 'भंडार लेखापरीक्षा अनुभाग',
      mapped_section: 'भंडार लेखापरीक्षा अनुभाग',
      designation: 'डाटा एंट्री ऑपरेटर / भंडार',
      phone: '022-22001106'
    }
  },
  deo_general: {
    email: 'deo.general@railway.gov.in',
    password: 'Section@2026',
    role: 'DEO',
    user: { id: 'gen-2d09c8eb-f06d-4700-ac77-846cca03e522', email: 'deo.general@railway.gov.in' },
    profile: {
      id: 'gen-2d09c8eb-f06d-4700-ac77-846cca03e522',
      email: 'deo.general@railway.gov.in',
      full_name: 'सुश्री नेहा जोशी (DEO सामान्य)',
      role: 'DEO',
      section_id: 7,
      section_name: 'सामान्य अनुभाग',
      mapped_section: 'सामान्य अनुभाग',
      designation: 'डाटा एंट्री ऑपरेटर / सामान्य',
      phone: '022-22001107'
    }
  },
  deo_confidential: {
    email: 'deo.confidential@railway.gov.in',
    password: 'Section@2026',
    role: 'DEO',
    user: { id: 'cnf-2d09c8eb-f06d-4700-ac77-846cca03e523', email: 'deo.confidential@railway.gov.in' },
    profile: {
      id: 'cnf-2d09c8eb-f06d-4700-ac77-846cca03e523',
      email: 'deo.confidential@railway.gov.in',
      full_name: 'श्री मनोज सावंत (DEO गोपनीय)',
      role: 'DEO',
      section_id: 8,
      section_name: 'गोपनीय प्रकोष्ठ',
      mapped_section: 'गोपनीय प्रकोष्ठ',
      designation: 'डाटा एंट्री ऑपरेटर / गोपनीय',
      phone: '022-22001108'
    }
  },
  deo_it: {
    email: 'deo.it@railway.gov.in',
    password: 'Section@2026',
    role: 'DEO',
    user: { id: 'it-2d09c8eb-f06d-4700-ac77-846cca03e524', email: 'deo.it@railway.gov.in' },
    profile: {
      id: 'it-2d09c8eb-f06d-4700-ac77-846cca03e524',
      email: 'deo.it@railway.gov.in',
      full_name: 'श्री प्रशांत शिंदे (DEO आईटी)',
      role: 'DEO',
      section_id: 9,
      section_name: 'आईटी / कम्प्यूटर प्रकोष्ठ',
      mapped_section: 'आईटी / कम्प्यूटर प्रकोष्ठ',
      designation: 'डाटा एंट्री ऑपरेटर / आईटी',
      phone: '022-22001109'
    }
  },
  deo_hindi: {
    email: 'deo.hindi@railway.gov.in',
    password: 'Section@2026',
    role: 'DEO',
    user: { id: 'hin-2d09c8eb-f06d-4700-ac77-846cca03e525', email: 'deo.hindi@railway.gov.in' },
    profile: {
      id: 'hin-2d09c8eb-f06d-4700-ac77-846cca03e525',
      email: 'deo.hindi@railway.gov.in',
      full_name: 'सुश्री कविता शर्मा (DEO हिंदी)',
      role: 'DEO',
      section_id: 10,
      section_name: 'हिंदी अनुभाग',
      mapped_section: 'हिंदी अनुभाग',
      designation: 'डाटा एंट्री ऑपरेटर / हिंदी',
      phone: '022-22001110'
    }
  },
  hindi_cell: {
    email: 'hindi@railway.gov.in',
    password: 'password123',
    role: 'HINDI_CELL',
    user: { id: '6cf14d71-4ce1-4b86-ba8c-ea36e412f3a5', email: 'hindi@railway.gov.in' },
    profile: {
      id: '6cf14d71-4ce1-4b86-ba8c-ea36e412f3a5',
      email: 'hindi@railway.gov.in',
      full_name: 'श्री भारत भूषण (वरिष्ठ अनुवाद अधिकारी)',
      role: 'HINDI_CELL',
      section_name: 'हिंदी प्रकोष्ठ / राजभाषा विभाग',
      mapped_section: 'सभी अनुभाग',
      designation: 'वरिष्ठ अनुवाद अधिकारी (STO)',
      phone: '022-22007788'
    }
  }
};

const STORAGE_KEY = 'rajbhasha_active_auth';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const fetchProfile = useCallback(async (authUser) => {
    if (!authUser) return null;
    const { data: profData, error: profErr } = await supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle();
    if (profErr || !profData) { setProfile(null); throw new Error("प्रोफ़ाइल नहीं मिली"); }
    if (profData.section_id) {
      const { data: secData } = await supabase.from('sections').select('section_name').eq('id', profData.section_id).maybeSingle();
      profData.section_name = secData?.section_name || `Section ${profData.section_id}`;
      profData.mapped_section = profData.section_name;
    } else {
      profData.section_name = "सभी अनुभाग";
      profData.mapped_section = "सभी अनुभाग";
    }
    setProfile(profData);
    return profData;
  }, []);

  useEffect(() => {
    // 1. Check local demo session first
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.user && parsed.profile) {
          setUser(parsed.user);
          setProfile(parsed.profile);
          setLoading(false);
          return;
        }
      } catch (e) {
        localStorage.removeItem(STORAGE_KEY);
      }
    }

    // 2. Check Supabase session with fast timeout (2s) to avoid long DNS hangs
    const TIMEOUT_MS = 2000;
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Supabase timeout')), TIMEOUT_MS)
    );
    Promise.race([
      supabase.auth.getSession(),
      timeoutPromise
    ]).then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        fetchProfile(session.user).catch(() => {}).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    }).catch(() => {
      console.warn('Supabase unreachable — using demo/offline mode');
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setUser(session.user);
        fetchProfile(session.user).catch(() => {});
      } else if (!localStorage.getItem(STORAGE_KEY)) {
        setUser(null);
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchProfile]);

  const signIn = async (email, password) => {
    const trimmedEmail = (email || '').trim().toLowerCase();

    // Check if matching demo accounts by exact email, key or alias
    let matchDemoKey = Object.keys(DEMO_ACCOUNTS).find(
      k => DEMO_ACCOUNTS[k].email.toLowerCase() === trimmedEmail || k.toLowerCase() === trimmedEmail
    );

    if (!matchDemoKey) {
      if (trimmedEmail === 'superadmin' || trimmedEmail === 'admin' || trimmedEmail.includes('superadmin') || trimmedEmail === 'hindi') {
        matchDemoKey = 'superadmin';
      } else if (trimmedEmail === 'deo' || trimmedEmail === 'deo.admin') {
        matchDemoKey = 'deo_admin';
      } else if (trimmedEmail === 'aao') {
        matchDemoKey = 'aao';
      } else if (trimmedEmail === 'sao') {
        matchDemoKey = 'sao';
      }
    }

    if (matchDemoKey) {
      const demo = DEMO_ACCOUNTS[matchDemoKey];
      setUser(demo.user);
      setProfile(demo.profile);
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: demo.user, profile: demo.profile }));
      addToast?.(`लॉगिन सफल (${demo.profile.role}: ${demo.profile.full_name})`, "success");
      return;
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      await fetchProfile(data.user);
      addToast?.("लॉगिन सफल!", "success");
    } catch (err) {
      throw new Error(err.message || "ईमेल या पासवर्ड गलत है।");
    }
  };

  const loginAsDemoRole = (roleKey) => {
    const demo = DEMO_ACCOUNTS[roleKey];
    if (!demo) return;
    setUser(demo.user);
    setProfile(demo.profile);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: demo.user, profile: demo.profile }));
    addToast?.(`लॉगिन सफल (${demo.profile.role}: ${demo.profile.full_name})`, "success");
  };

  const signOut = () => {
    localStorage.removeItem(STORAGE_KEY);
    supabase.auth.signOut().catch(() => {});
    setUser(null);
    setProfile(null);
    addToast?.("सफलतापूर्वक लॉगआउट किया गया", "success");
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, signOut, loginAsDemoRole, DEMO_ACCOUNTS, supabase }}>
      {children}
    </AuthContext.Provider>
  );
};
