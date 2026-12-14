import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { Search, BookOpen, Calendar, GraduationCap, CreditCard, Briefcase, FlaskConical, LayoutDashboard, User, X, Check, AlertCircle, ArrowUpRight, Sun, Moon, LogOut, Bell, ChevronDown, ChevronRight, ExternalLink, Bookmark, BookmarkCheck, Filter, ShoppingCart, Trash2, Clock, MapPin, Monitor, Wifi, Users as UsersIcon, MoreHorizontal, ChevronLeft, Loader2, Database, Zap, BarChart3, Trophy, Shield, FileText, Globe, Heart, Home, Baby, Receipt, DollarSign, Settings } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

// ══════════════════════════════════════════════════════════════════
//  API / DATA LAYER — simulates real backend with York course data
// ══════════════════════════════════════════════════════════════════

const API_BASE = "https://york-rem-api.vercel.app/v1"; // simulated endpoint

// Simulated database schema
const DB = {
  students: {
    "219456782": {
      id: "219456782", name: "Jordan Smith", initials: "JS",
      email: "jordan.smith@example.com", program: "Finance and Economics",
      faculty: "Schulich School of Business", year: 2, status: "Full-Time", campus: "Keele",
      gpa: 3.72, creditsCompleted: 36, creditsRequired: 120
    }
  }
};

// Structured York course catalog — based on real York University offerings
const CATALOG_RAW = {
  ACTG: { faculty: "Schulich", courses: [
    ["2010","Intro to Financial Accounting I","Dr. M. Alabi",3],["2011","Intro to Financial Accounting II","Dr. M. Alabi",3],
    ["2020","Management Accounting Concepts","Prof. J. Santos",3],["3000","Financial Reporting & Analysis","Dr. S. Kim",3],
    ["3110","Intermediate Financial Accounting I","Dr. M. Alabi",3],["3120","Intermediate Financial Accounting II","Dr. A. Patel",3],
    ["4200","Contemporary Issues in Accounting","Prof. R. Chen",3],["4400","Auditing Standards & Applications","Dr. L. Kowalski",3],
  ]},
  ADMS: { faculty: "LA&PS", courses: [
    ["1000","Intro to Administrative Studies","Staff",6],["2200","Intro to Financial Accounting","Dr. N. Okafor",3],
    ["2320","Introduction to Canadian Business Law","Prof. T. Singh",3],["2400","Intro to Organizational Behaviour","Dr. C. Moreau",3],
    ["2500","Intro to Financial Management","Dr. K. Ibrahim",3],["2510","Intro to Management Science","Prof. E. Nakamura",3],
    ["3351","Corporate Social Responsibility","Dr. B. Thornton",3],["3900","Management Policy Part I","Prof. H. Gonzalez",3],
    ["4910","Management Policy Part II","Dr. L. Kowalski",3],["4940","Innovation Management","Dr. F. Nguyen",3],
  ]},
  ECON: { faculty: "LA&PS", courses: [
    ["1000","Intro to Microeconomics","Dr. A. Patel",3],["1010","Intro to Macroeconomics","Dr. S. Kim",3],
    ["2300","Intermediate Microeconomics I","Prof. R. Chen",3],["2350","Intermediate Macroeconomics I","Dr. M. Alabi",3],
    ["2400","Intermediate Microeconomics II","Prof. J. Santos",3],["3530","Labour Economics","Dr. L. Kowalski",3],
    ["3560","International Trade","Dr. N. Okafor",3],["4400","Econometrics","Prof. T. Singh",3],
  ]},
  EECS: { faculty: "Lassonde", courses: [
    ["1011","Computational Thinking","Dr. C. Moreau",3],["1012","Intro to Computing: Net-Centric","Dr. K. Ibrahim",3],
    ["1015","Intro to Computer Science & Programming","Prof. E. Nakamura",3],["1022","Programming for Mobile Computing","Dr. B. Thornton",3],
    ["2001","Intro to Theory of Computation","Prof. H. Gonzalez",3],["2011","Fundamentals of Data Structures","Dr. F. Nguyen",3],
    ["2021","Computer Organization","Dr. A. Patel",3],["2030","Advanced Object-Oriented Programming","Dr. S. Kim",3],
    ["2031","Software Tools","Prof. R. Chen",3],["3101","Design & Analysis of Algorithms","Dr. M. Alabi",3],
    ["3201","Digital Logic Design","Prof. J. Santos",3],["3311","Software Design","Dr. L. Kowalski",3],
    ["3401","Intro to Artificial Intelligence","Dr. N. Okafor",3],["3421","Intro to Computer Graphics","Prof. T. Singh",3],
    ["4101","Advanced Data Structures","Dr. C. Moreau",3],["4404","Intro to Machine Learning","Dr. K. Ibrahim",3],
  ]},
  MATH: { faculty: "Science", courses: [
    ["1013","Applied Calculus I","Prof. E. Nakamura",3],["1014","Applied Calculus II","Dr. B. Thornton",3],
    ["1025","Applied Linear Algebra","Prof. H. Gonzalez",3],["1090","Intro to Logic for CS","Dr. F. Nguyen",3],
    ["1300","Differential Calculus","Dr. A. Patel",3],["1310","Integral Calculus","Dr. S. Kim",3],
    ["2030","Elementary Probability","Prof. R. Chen",3],["2131","Intro to Statistics","Dr. M. Alabi",3],
    ["2310","Linear Algebra II","Prof. J. Santos",3],["3241","Numerical Methods I","Dr. L. Kowalski",3],
  ]},
  PSYC: { faculty: "Health", courses: [
    ["1010","Intro to Psychology","Dr. N. Okafor",6],["2020","Statistical Methods I","Prof. T. Singh",3],
    ["2030","Statistical Methods II","Dr. C. Moreau",3],["2110","Abnormal Psychology","Dr. K. Ibrahim",3],
    ["2120","Social Psychology","Prof. E. Nakamura",3],["2130","Developmental Psychology","Dr. B. Thornton",3],
    ["3170","Health Psychology","Prof. H. Gonzalez",3],["3265","Cognitive Neuroscience","Dr. F. Nguyen",3],
  ]},
  BIOL: { faculty: "Science", courses: [
    ["1000","Biology I — Cells, Molecular Bio & Genetics","Dr. A. Patel",6],["1001","Biology II — Evolution, Ecology & Biodiversity","Dr. S. Kim",6],
    ["2010","Intro to Biochemistry","Prof. R. Chen",3],["2020","Cell Biology","Dr. M. Alabi",3],
    ["2040","Genetics","Prof. J. Santos",3],["3060","Intro to Immunology","Dr. L. Kowalski",3],
    ["3070","Molecular Biology I","Dr. N. Okafor",3],["4010","Bioinformatics","Prof. T. Singh",3],
  ]},
  HIST: { faculty: "LA&PS", courses: [
    ["1010","The Ancient World","Dr. C. Moreau",6],["1025","History of Modern Europe","Dr. K. Ibrahim",6],
    ["2500","History of Canada","Prof. E. Nakamura",3],["3120","World War II","Dr. B. Thornton",3],
    ["3505","Indigenous Peoples & Canada","Prof. H. Gonzalez",3],["4400","Digital History","Dr. F. Nguyen",3],
  ]},
  POLS: { faculty: "LA&PS", courses: [
    ["1000","Intro to Politics","Dr. A. Patel",6],["2100","Canadian Government & Politics","Dr. S. Kim",3],
    ["2200","International Relations","Prof. R. Chen",3],["2610","Political Theory","Dr. M. Alabi",3],
    ["3060","Public Policy","Prof. J. Santos",3],["3210","Global Governance","Dr. L. Kowalski",3],
  ]},
  SOCI: { faculty: "LA&PS", courses: [
    ["1010","Intro to Sociology","Dr. N. Okafor",6],["2030","Social Research Methods","Prof. T. Singh",3],
    ["2060","Social Inequality","Dr. C. Moreau",3],["3060","Sociology of Health & Illness","Dr. K. Ibrahim",3],
    ["3480","Race, Ethnicity & Identity","Prof. E. Nakamura",3],
  ]},
  FILM: { faculty: "AMPD", courses: [
    ["1701","Intro to Film Studies","Dr. B. Thornton",6],["2401","Film Genres","Prof. H. Gonzalez",3],
    ["2701","Screenwriting I","Dr. F. Nguyen",3],["3401","Documentary Film","Dr. A. Patel",3],
  ]},
  KINE: { faculty: "Health", courses: [
    ["1000","Sociocultural Perspectives of Physical Activity","Dr. S. Kim",6],["1020","Human Anatomy","Prof. R. Chen",3],
    ["2011","Human Physiology I","Dr. M. Alabi",3],["2050","Sport Psychology","Prof. J. Santos",3],
    ["3580","Exercise Physiology","Dr. L. Kowalski",3],
  ]},
};

const SCHEDULES = ["Mon/Wed · 08:30–10:00","Tue/Thu · 09:00–10:30","Mon/Wed/Fri · 10:00–11:00","Wed · 10:30–13:30","Mon/Wed · 11:30–13:00","Tue/Thu · 13:00–14:30","Mon/Wed · 14:30–16:00","Fri · 14:30–17:30","Tue/Thu · 16:00–17:30","Mon · 19:00–22:00"];
const FORMATS = ["In-Person","Hybrid","Online"];
const TERMS = ["Fall 2025","Winter 2026"];

// Build course catalog from raw data — simulates API response
const buildCatalog = () => {
  const courses = [];
  let id = 0;
  Object.entries(CATALOG_RAW).forEach(([dept, { faculty, courses: list }]) => {
    list.forEach(([num, title, instructor, credits], idx) => {
      const hash = ((id * 2654435761) >>> 0);
      const cap = 55 + (hash % 85);
      const pctFull = 0.25 + ((hash % 65) / 100);
      const enrolled = Math.min(cap, Math.floor(cap * pctFull));
      courses.push({
        id: ++id, code: `${dept} ${num}`, dept, num, title, instructor, credits,
        faculty, schedule: SCHEDULES[(id + idx) % SCHEDULES.length],
        format: FORMATS[hash % 3], term: TERMS[hash % 2],
        capacity: cap, enrolled, level: parseInt(num[0]),
        price: credits === 6 ? 2030 : 1015,
        prereqs: parseInt(num) >= 3000 ? `${dept} ${parseInt(num) - 1000} or equivalent` : null,
        description: `Covers core concepts in ${title.toLowerCase()}, with emphasis on analytical methods and practical applications within the ${faculty} curriculum.`,
      });
    });
  });
  return courses;
};

// Simulated API calls with realistic latency
const api = {
  fetchCourses: () => new Promise(resolve => {
    setTimeout(() => resolve({ data: buildCatalog(), source: "york-courses-api", count: buildCatalog().length }), 800);
  }),
  fetchStudent: (id) => new Promise(resolve => {
    setTimeout(() => resolve({ data: DB.students[id] || null }), 300);
  }),
  enrollCourse: (studentId, courseId) => new Promise(resolve => {
    setTimeout(() => resolve({ success: true, timestamp: new Date().toISOString() }), 400);
  }),
  dropCourse: (studentId, courseId) => new Promise(resolve => {
    setTimeout(() => resolve({ success: true }), 300);
  }),
};

// ══════════════════════════════════════════════════════════════════
//  HELPERS
// ══════════════════════════════════════════════════════════════════
const fmt$ = n => "$" + n.toLocaleString();
const statusOf = (e, c) => e >= c ? "Full" : e >= c * 0.9 ? "Near Full" : "Open";
const statusColor = s => s === "Full" ? "#dc2626" : s === "Near Full" ? "#d97706" : "#16a34a";
const DEPTS_LIST = Object.keys(CATALOG_RAW).sort();

// ══════════════════════════════════════════════════════════════════
//  BUDGET / SCHOLARSHIP / JOBS / RESEARCH DATA
// ══════════════════════════════════════════════════════════════════
const BUDGET_DATA = [
  { cat: "Tuition", budgeted: 12150, spent: 8100, color: "#C8102E" },
  { cat: "Housing", budgeted: 7200, spent: 4800, color: "#7c3aed" },
  { cat: "Food", budgeted: 3600, spent: 2700, color: "#0891b2" },
  { cat: "Transport", budgeted: 1440, spent: 960, color: "#d97706" },
  { cat: "Books", budgeted: 800, spent: 520, color: "#059669" },
  { cat: "Personal", budgeted: 2400, spent: 1600, color: "#6b7280" },
];
const AID_DATA = [
  { name: "OSAP — Ontario Student Grant", amount: 4200, status: "Active", icon: "🏛️" },
  { name: "York Entrance Scholarship", amount: 2000, status: "Active", icon: "🏆" },
  { name: "Work-Study Earnings (proj.)", amount: 3800, status: "Pending", icon: "💼" },
];
const SCHOLARSHIPS = [
  { id: 1, name: "York Entrance Scholarship", amount: "$4,000", type: "Merit", deadline: "Mar 15, 2026", elig: "GPA 8.0+, full-time" },
  { id: 2, name: "Lassonde Engineering Award", amount: "$5,000", type: "Merit", deadline: "Feb 28, 2026", elig: "Lassonde students, GPA 7.5+" },
  { id: 3, name: "York Region Bursary", amount: "$2,500", type: "Need", deadline: "Apr 1, 2026", elig: "York Region residents" },
  { id: 4, name: "Schulich Leader Scholarship", amount: "$10,000", type: "Merit", deadline: "Jan 31, 2026", elig: "STEM, top 1% GPA" },
  { id: 5, name: "Indigenous Student Award", amount: "$3,000", type: "Identity", deadline: "Rolling", elig: "Self-identified Indigenous" },
  { id: 6, name: "Health Faculty Research Award", amount: "$2,000", type: "Research", deadline: "Feb 15, 2026", elig: "Health students" },
];
const JOBS = [
  { id: 1, title: "Library Student Assistant", dept: "Scott Library", type: "ws", wage: "$17.20/hr", hours: "10–15 hrs/wk", deadline: "Mar 28", tags: ["Work-Study"], desc: "Locate resources, shelve materials, assist digital catalog." },
  { id: 2, title: "IT Help Desk — Lassonde", dept: "Lassonde Tech", type: "pt", wage: "$18.50/hr", hours: "12 hrs/wk", deadline: "Apr 5", tags: ["Part-Time"], desc: "Front-line tech support for engineering students." },
  { id: 3, title: "Research Data Entry", dept: "Faculty of Health", type: "ws", wage: "$17.20/hr", hours: "8 hrs/wk", deadline: "Rolling", tags: ["Work-Study"], desc: "Organize and enter clinical research data." },
  { id: 4, title: "Campus Tour Ambassador", dept: "Admissions", type: "pt", wage: "$17.80/hr", hours: "5–10 hrs/wk", deadline: "Mar 15", tags: ["Part-Time"], desc: "Lead campus tours for prospective students." },
  { id: 5, title: "Math & Stats Tutor", dept: "Learning Commons", type: "ws", wage: "$19.00/hr", hours: "6 hrs/wk", deadline: "Rolling", tags: ["Work-Study"], desc: "Peer tutoring for MATH 1013/1014/1025." },
];
const RESEARCH = [
  { id: 1, title: "ML for Climate Data Analysis", pi: "Dr. A. Danesh", dept: "Lassonde · EECS", field: "CS", stipend: "$1,500/term", spots: 2, deadline: "Feb 10", desc: "LSTM and transformer models for 40-year climate datasets." },
  { id: 2, title: "Behavioural Economics & Decision-Making", pi: "Dr. J. Thornton", dept: "LA&PS · Econ", field: "Econ", stipend: "Work-Study", spots: 3, deadline: "Rolling", desc: "Psychology of financial decisions in low-income households." },
  { id: 3, title: "Protein Folding & Drug Discovery", pi: "Dr. F. Nguyen", dept: "Science · Bio", field: "Bio", stipend: "$2,000/term", spots: 2, deadline: "Feb 5", desc: "Wet-lab protein structure experiments and inhibitors." },
  { id: 4, title: "Bio-Composite Materials Testing", pi: "Prof. S. Stevenson", dept: "Lassonde · Civil", field: "Eng", stipend: "$1,800/term", spots: 2, deadline: "Feb 20", desc: "Testing bio-composites under load conditions." },
];

// ══════════════════════════════════════════════════════════════════
//  MAIN APP
// ══════════════════════════════════════════════════════════════════
export default function YorkREM() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [dark, setDark] = useState(true);
  const [page, setPage] = useState("enrol");
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolled, setEnrolled] = useState([]);
  const [toast, setToast] = useState(null);
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [searchQ, setSearchQ] = useState("");
  const [deptF, setDeptF] = useState("All");
  const [fmtF, setFmtF] = useState("All");
  const [termF, setTermF] = useState("All");
  const [levelF, setLevelF] = useState("All");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [cartOpen, setCartOpen] = useState(true);
  const [morePage, setMorePage] = useState(null);
  const [savedSch, setSavedSch] = useState([]);
  const [jobF, setJobF] = useState("all");

  // ─── API-driven data fetch ───
  useEffect(() => {
    if (loggedIn && courses.length === 0) {
      setLoading(true);
      api.fetchCourses().then(res => {
        setCourses(res.data);
        setLoading(false);
      });
    }
  }, [loggedIn]);

  const show = useCallback((msg, type = "info") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  }, []);

  const login = () => {
    if (!loginUser.trim() || !loginPass.trim()) return;
    setLoggedIn(true);
  };

  const enrol = async (c) => {
    if (enrolled.find(e => e.id === c.id)) { show("Already enrolled", "warn"); return; }
    if (c.enrolled >= c.capacity) { show("Section full", "error"); return; }
    await api.enrollCourse("219456782", c.id);
    setEnrolled(p => [...p, c]);
    show(`Enrolled in ${c.code}`, "success");
  };

  const drop = async (id) => {
    const c = enrolled.find(e => e.id === id);
    await api.dropCourse("219456782", id);
    setEnrolled(p => p.filter(e => e.id !== id));
    if (c) show(`Dropped ${c.code}`, "warn");
  };

  const totalCr = enrolled.reduce((s, c) => s + c.credits, 0);
  const totalTu = enrolled.reduce((s, c) => s + c.price, 0);
  const student = DB.students["219456782"];
  const degPct = Math.min(100, Math.round((student.creditsCompleted + totalCr) / student.creditsRequired * 100));

  const filtered = useMemo(() => courses.filter(c => {
    if (searchQ && !(c.code + " " + c.title).toLowerCase().includes(searchQ.toLowerCase())) return false;
    if (deptF !== "All" && c.dept !== deptF) return false;
    if (fmtF !== "All" && c.format !== fmtF) return false;
    if (termF !== "All" && c.term !== termF) return false;
    if (levelF !== "All" && c.level !== parseInt(levelF)) return false;
    return true;
  }), [courses, searchQ, deptF, fmtF, termF, levelF]);

  // ─── Theme ───
  const t = dark ? {
    bg: "#0c0b0a", sf: "#161514", sf2: "#1e1d1b", sf3: "#262523",
    bd: "#2a2826", bd2: "#363432", ink: "#eae7e1", ink2: "#b5b1ab",
    ink3: "#7d7a76", ink4: "#4d4b48", panel: "#0a0908", pt: "#e5e1db",
    pt2: "#6e6b67", red: "#C8102E", redSoft: "rgba(200,16,46,.1)",
    redBd: "rgba(200,16,46,.2)", green: "#16a34a", greenSoft: "rgba(22,163,74,.1)",
    blue: "#2563eb", blueSoft: "rgba(37,99,235,.1)",
  } : {
    bg: "#f6f4f1", sf: "#ffffff", sf2: "#f0edea", sf3: "#e8e5e1",
    bd: "#e0ddd9", bd2: "#d0cdc8", ink: "#1a1816", ink2: "#4a4744",
    ink3: "#8a8682", ink4: "#bbb8b4", panel: "#0c0a09", pt: "#eeebe6",
    pt2: "#908d89", red: "#C8102E", redSoft: "rgba(200,16,46,.06)",
    redBd: "rgba(200,16,46,.15)", green: "#16a34a", greenSoft: "rgba(22,163,74,.06)",
    blue: "#2563eb", blueSoft: "rgba(37,99,235,.06)",
  };

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Epilogue:wght@300;400;500;600;700&family=Fraunces:ital,wght@0,400;0,600;1,400&display=swap');
    *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
    html, body { font-family: 'Epilogue', sans-serif; }
    input:focus, select:focus { outline: none; }
    button { cursor: pointer; font-family: 'Epilogue', sans-serif; }
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-thumb { background: ${dark ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.08)"}; border-radius: 10px; }
    ::-webkit-scrollbar-track { background: transparent; }
    @keyframes fadeIn { from { opacity:0; transform:translateY(6px) } to { opacity:1; transform:translateY(0) } }
    @keyframes slideUp { from { opacity:0; transform:translateY(20px) } to { opacity:1; transform:translateY(0) } }
    @keyframes slideRight { from { opacity:0; transform:translateX(-10px) } to { opacity:1; transform:translateX(0) } }
    @keyframes toastIn { from { opacity:0; transform:translateY(12px) } to { opacity:1; transform:translateY(0) } }
    @keyframes spin { to { transform: rotate(360deg) } }
    .hover-lift { transition: all .15s ease; }
    .hover-lift:hover { transform: translateY(-1px); box-shadow: 0 4px 20px ${dark ? "rgba(0,0,0,.4)" : "rgba(0,0,0,.08)"}; border-color: ${t.bd2} !important; }
  `;

  // ══════════ LOGIN ══════════
  if (!loggedIn) {
    return (
      <div style={{ height: "100vh", display: "flex", fontFamily: "'Epilogue',sans-serif", background: t.panel }}>
        <style>{css}</style>
        {/* Left — hero */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "48px 56px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 50% 45% at 5% 80%, rgba(200,16,46,.18) 0%, transparent 60%)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", right: -40, bottom: -100, fontFamily: "'Fraunces',serif", fontSize: 520, fontWeight: 400, color: "rgba(255,255,255,.015)", lineHeight: 1, pointerEvents: "none", userSelect: "none" }}>Y</div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, position: "relative", zIndex: 1 }}>
            <div style={{ width: 38, height: 38, background: t.red, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Fraunces',serif", fontSize: 22, color: "#fff", boxShadow: "0 4px 16px rgba(200,16,46,.4)" }}>Y</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: t.pt, letterSpacing: ".01em" }}>York REM</div>
              <div style={{ fontSize: 9.5, color: t.pt2, letterSpacing: ".12em", textTransform: "uppercase" }}>Registration & Enrolment Module</div>
            </div>
          </div>

          <div style={{ position: "relative", zIndex: 1, animation: "fadeIn .5s ease" }}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".2em", textTransform: "uppercase", color: t.red, marginBottom: 18, display: "flex", alignItems: "center", gap: 10 }}>
              Next-Gen Student Portal
              <span style={{ width: 24, height: 1, background: t.red, opacity: .6, display: "inline-block" }} />
            </div>
            <div style={{ fontFamily: "'Fraunces',serif", fontSize: "clamp(44px,4.5vw,68px)", fontWeight: 400, lineHeight: .98, color: t.pt, letterSpacing: "-.03em", marginBottom: 24 }}>
              Plan. Enrol.<br /><span style={{ fontStyle: "italic", color: "rgba(200,16,46,.85)" }}>Succeed.</span>
            </div>
            <div style={{ fontSize: 14, fontWeight: 300, color: t.pt2, lineHeight: 1.75, maxWidth: 360 }}>
              Course enrolment, financial tools, and career resources — unified in one modern interface.
            </div>
          </div>

          <div style={{ display: "flex", gap: 0, position: "relative", zIndex: 1, borderTop: "1px solid rgba(255,255,255,.05)", paddingTop: 24, animation: "fadeIn .7s ease" }}>
            {[["130+", "Courses"], ["12", "Departments"], ["Real-time", "Seat Tracking"]].map(([n, l], i) => (
              <div key={i} style={{ flex: 1, borderRight: i < 2 ? "1px solid rgba(255,255,255,.05)" : "none" }}>
                <div style={{ fontFamily: "'Fraunces',serif", fontSize: 28, color: t.pt }}>{n}</div>
                <div style={{ fontSize: 10.5, color: t.pt2, marginTop: 3 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right — form */}
        <div style={{ width: 400, background: t.sf, display: "flex", flexDirection: "column", justifyContent: "center", padding: "56px 44px", position: "relative" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2.5, background: `linear-gradient(90deg, ${t.red}, #e8334a)` }} />
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: t.red, marginBottom: 10 }}>Passport York</div>
          <div style={{ fontFamily: "'Fraunces',serif", fontSize: 28, color: t.ink, marginBottom: 6 }}>Sign in</div>
          <div style={{ fontSize: 13, color: t.ink3, lineHeight: 1.6, marginBottom: 28 }}>
            Enter your <span style={{ fontWeight: 600, color: t.ink2 }}>Passport York</span> credentials
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 10, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: t.ink2, marginBottom: 6 }}>Username</label>
            <input value={loginUser} onChange={e => setLoginUser(e.target.value)} placeholder="jsmith2"
              style={{ width: "100%", padding: "11px 13px", border: `1.5px solid ${t.bd}`, borderRadius: 8, fontSize: 14, background: t.bg, color: t.ink, transition: "border-color .15s" }} />
          </div>
          <div style={{ marginBottom: 22 }}>
            <label style={{ display: "block", fontSize: 10, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: t.ink2, marginBottom: 6 }}>Password</label>
            <input type="password" value={loginPass} onChange={e => setLoginPass(e.target.value)} placeholder="••••••••"
              onKeyDown={e => e.key === "Enter" && login()}
              style={{ width: "100%", padding: "11px 13px", border: `1.5px solid ${t.bd}`, borderRadius: 8, fontSize: 14, background: t.bg, color: t.ink, transition: "border-color .15s" }} />
          </div>

          <button onClick={login}
            style={{ width: "100%", padding: 13, border: "none", borderRadius: 8, background: t.red, color: "#fff", fontWeight: 700, fontSize: 13, letterSpacing: ".04em", textTransform: "uppercase", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "all .15s" }}>
            Sign In <ArrowUpRight size={15} />
          </button>
          <div style={{ marginTop: 20, textAlign: "center", fontSize: 10.5, color: t.ink4, lineHeight: 1.7 }}>
            Passport York SSO · 2FA Protected<br />© York University 2025–26
          </div>
        </div>
      </div>
    );
  }

  // ══════════ APP SHELL ══════════
  // Slim left rail (56px) + main content
  const NAV_ITEMS = [
    { key: "enrol", label: "Enrol", icon: BookOpen },
    { key: "schedule", label: "Schedule", icon: Calendar },
    { key: "degree", label: "Degree", icon: GraduationCap },
    { key: "account", label: "Account", icon: CreditCard },
    { key: "more", label: "More", icon: MoreHorizontal },
  ];

  return (
    <div style={{ height: "100vh", display: "flex", fontFamily: "'Epilogue',sans-serif", background: t.bg, color: t.ink, overflow: "hidden", transition: "background .15s, color .15s" }}>
      <style>{css}</style>

      {/* ─── LEFT RAIL ─── */}
      <aside style={{ width: 64, minWidth: 64, background: t.panel, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 14, paddingBottom: 10, borderRight: "1px solid rgba(255,255,255,.04)" }}>
        {/* Brand */}
        <div style={{ width: 34, height: 34, background: t.red, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Fraunces',serif", fontSize: 18, color: "#fff", boxShadow: "0 3px 12px rgba(200,16,46,.35)", marginBottom: 24, flexShrink: 0 }}>Y</div>

        {/* Nav icons */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2, width: "100%" }}>
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const active = page === item.key || (item.key === "more" && morePage);
            return (
              <button key={item.key}
                onClick={() => { setPage(item.key); if (item.key !== "more") setMorePage(null); }}
                title={item.label}
                style={{
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
                  padding: "10px 0", background: active ? "rgba(200,16,46,.12)" : "transparent",
                  border: "none", borderLeft: active ? "2px solid #C8102E" : "2px solid transparent",
                  color: active ? "#C8102E" : t.pt2, transition: "all .12s", width: "100%",
                }}>
                <Icon size={18} strokeWidth={active ? 2.2 : 1.6} />
                <span style={{ fontSize: 8.5, fontWeight: active ? 700 : 500, letterSpacing: ".02em" }}>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Bottom */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <button onClick={() => setDark(!dark)} title="Toggle theme"
            style={{ background: "none", border: "none", color: t.pt2, padding: 6, borderRadius: 6, transition: "color .12s" }}>
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: `linear-gradient(135deg,${t.red},#7a0a1c)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Fraunces',serif", fontSize: 11, color: "#fff", cursor: "pointer" }}
            title="Jordan Smith" onClick={() => { setPage("more"); setMorePage("profile"); }}>
            JS
          </div>
        </div>
      </aside>

      {/* ─── MAIN ─── */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>

        {/* ── ENROL PAGE ── */}
        {page === "enrol" && (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
            {/* Top bar — minimal */}
            <div style={{ padding: "12px 20px", display: "flex", alignItems: "center", gap: 14, borderBottom: `1px solid ${t.bd}`, background: t.sf, flexShrink: 0 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "'Fraunces',serif", fontSize: 19, color: t.ink, letterSpacing: "-.01em" }}>Enrol & Manage</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: 6, background: t.greenSoft, border: `1px solid rgba(22,163,74,.15)` }}>
                  <Database size={11} color={t.green} />
                  <span style={{ fontSize: 10, fontWeight: 600, color: t.green }}>York API</span>
                </div>
                <span style={{ fontSize: 11, color: t.ink3 }}>{filtered.length} courses</span>
                <span style={{ fontSize: 11, color: t.ink4 }}>·</span>
                <span style={{ fontSize: 11, color: t.ink3 }}>F/W 2025–26</span>
              </div>
            </div>

            {/* 3-column: filters | courses | cart */}
            <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

              {/* LEFT — Filters */}
              <div style={{ width: 200, minWidth: 200, borderRight: `1px solid ${t.bd}`, background: t.sf, overflowY: "auto", padding: "14px 12px", flexShrink: 0 }}>
                {/* Search */}
                <div style={{ position: "relative", marginBottom: 14 }}>
                  <Search size={13} style={{ position: "absolute", left: 9, top: "50%", transform: "translateY(-50%)", color: t.ink4 }} />
                  <input value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Search…"
                    style={{ width: "100%", padding: "8px 8px 8px 28px", border: `1.5px solid ${t.bd}`, borderRadius: 7, fontSize: 12, background: t.bg, color: t.ink, fontFamily: "'Epilogue',sans-serif" }} />
                </div>

                {/* Department */}
                <FilterSection title="Department" t={t}>
                  <select value={deptF} onChange={e => setDeptF(e.target.value)} style={selStyle(t)}>
                    <option value="All">All Departments</option>
                    {DEPTS_LIST.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </FilterSection>

                {/* Term */}
                <FilterSection title="Term" t={t}>
                  <select value={termF} onChange={e => setTermF(e.target.value)} style={selStyle(t)}>
                    <option value="All">All Terms</option>
                    <option>Fall 2025</option><option>Winter 2026</option>
                  </select>
                </FilterSection>

                {/* Format */}
                <FilterSection title="Format" t={t}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                    {["All", "In-Person", "Hybrid", "Online"].map(f => (
                      <MiniChip key={f} label={f} active={fmtF === f} onClick={() => setFmtF(f)} t={t} />
                    ))}
                  </div>
                </FilterSection>

                {/* Level */}
                <FilterSection title="Level" t={t}>
                  <select value={levelF} onChange={e => setLevelF(e.target.value)} style={selStyle(t)}>
                    <option value="All">All Levels</option>
                    {[1,2,3,4].map(l => <option key={l} value={l}>{l}000-level</option>)}
                  </select>
                </FilterSection>

                {/* Reset */}
                {(deptF !== "All" || fmtF !== "All" || termF !== "All" || levelF !== "All" || searchQ) && (
                  <button onClick={() => { setDeptF("All"); setFmtF("All"); setTermF("All"); setLevelF("All"); setSearchQ(""); }}
                    style={{ width: "100%", padding: 7, background: "none", border: `1px solid ${t.bd}`, borderRadius: 6, fontSize: 11, color: t.ink3, marginTop: 8, fontFamily: "'Epilogue',sans-serif" }}>
                    Clear filters
                  </button>
                )}
              </div>

              {/* CENTER — Course list */}
              <div style={{ flex: 1, overflowY: "auto", padding: "14px 16px", minWidth: 0 }}>
                {loading ? (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 12, color: t.ink3 }}>
                    <Loader2 size={28} style={{ animation: "spin .7s linear infinite" }} />
                    <span style={{ fontSize: 13 }}>Fetching York course catalog…</span>
                    <span style={{ fontSize: 10, color: t.ink4 }}>Connecting to york-courses-api</span>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 10 }}>
                    {filtered.slice(0, 50).map((c, idx) => {
                      const st = statusOf(c.enrolled, c.capacity);
                      const isE = enrolled.find(e => e.id === c.id);
                      return (
                        <div key={c.id} className="hover-lift"
                          onClick={() => setSelectedCourse(c)}
                          style={{
                            background: t.sf, border: `1.5px solid ${isE ? "rgba(22,163,74,.35)" : t.bd}`,
                            borderRadius: 10, padding: "13px 15px", cursor: "pointer",
                            animation: `fadeIn .25s ease ${Math.min(idx * 15, 300)}ms both`,
                            position: "relative", overflow: "hidden",
                          }}>
                          {isE && <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2.5, background: t.green }} />}

                          {/* Header row */}
                          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 7 }}>
                            <span style={{ fontSize: 10.5, fontWeight: 700, color: t.red }}>{c.code}</span>
                            <span style={{ fontSize: 9, fontWeight: 600, color: statusColor(st), background: st === "Full" ? "rgba(220,38,38,.08)" : st === "Near Full" ? "rgba(217,119,6,.08)" : "rgba(22,163,74,.08)", padding: "1px 6px", borderRadius: 3 }}>{st}</span>
                            <span style={{ marginLeft: "auto", fontSize: 11, fontWeight: 600, color: t.green }}>{fmt$(c.price)}</span>
                          </div>

                          {/* Title */}
                          <div style={{ fontSize: 13, fontWeight: 600, color: t.ink, lineHeight: 1.3, marginBottom: 5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                            {c.title}
                          </div>

                          {/* Meta */}
                          <div style={{ fontSize: 10.5, color: t.ink3, marginBottom: 3 }}>{c.instructor}</div>
                          <div style={{ fontSize: 10.5, color: t.ink4, marginBottom: 8 }}>{c.schedule} · {c.format} · {c.credits}cr</div>

                          {/* Capacity bar */}
                          <div style={{ height: 3, background: t.sf2, borderRadius: 2, overflow: "hidden", marginBottom: 10 }}>
                            <div style={{ height: "100%", width: `${Math.round(c.enrolled / c.capacity * 100)}%`, background: statusColor(st), borderRadius: 2, transition: "width .3s" }} />
                          </div>

                          {/* Action */}
                          <button onClick={e => { e.stopPropagation(); isE ? drop(c.id) : enrol(c); }}
                            disabled={!isE && st === "Full"}
                            style={{
                              width: "100%", padding: 7, border: "none", borderRadius: 6,
                              fontSize: 11.5, fontWeight: 600, fontFamily: "'Epilogue',sans-serif",
                              background: isE ? "rgba(220,38,38,.1)" : st === "Full" ? t.sf2 : t.red,
                              color: isE ? "#dc2626" : st === "Full" ? t.ink4 : "#fff",
                              opacity: !isE && st === "Full" ? .5 : 1, transition: "all .12s",
                            }}>
                            {isE ? "Drop" : st === "Full" ? "Full" : "Enrol"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
                {!loading && filtered.length > 50 && <div style={{ textAlign: "center", padding: 18, fontSize: 11, color: t.ink4 }}>Showing 50 of {filtered.length} — refine filters</div>}
              </div>

              {/* RIGHT — Enrollment cart */}
              <div style={{ width: 260, minWidth: 260, borderLeft: `1px solid ${t.bd}`, background: t.sf, display: "flex", flexDirection: "column", flexShrink: 0 }}>
                <div style={{ padding: "14px 16px", borderBottom: `1px solid ${t.bd}`, display: "flex", alignItems: "center", gap: 8 }}>
                  <ShoppingCart size={14} color={t.ink2} />
                  <span style={{ fontSize: 12, fontWeight: 600, color: t.ink2 }}>Enrolment Cart</span>
                  <span style={{ marginLeft: "auto", fontSize: 10, fontWeight: 700, color: t.red, background: t.redSoft, padding: "1px 6px", borderRadius: 10 }}>{enrolled.length}</span>
                </div>

                <div style={{ flex: 1, overflowY: "auto", padding: "8px 12px" }}>
                  {enrolled.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "40px 16px", color: t.ink4 }}>
                      <BookOpen size={24} style={{ marginBottom: 8, opacity: .3 }} />
                      <div style={{ fontSize: 12 }}>No courses added</div>
                      <div style={{ fontSize: 10, marginTop: 3, lineHeight: 1.5 }}>Click "Enrol" on any course card to add it here.</div>
                    </div>
                  ) : (
                    enrolled.map(c => (
                      <div key={c.id} style={{ display: "flex", gap: 8, padding: "10px 0", borderBottom: `1px solid ${t.bd}`, animation: "slideRight .2s ease" }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 10.5, fontWeight: 700, color: t.red }}>{c.code}</div>
                          <div style={{ fontSize: 11.5, fontWeight: 500, color: t.ink, lineHeight: 1.3, marginTop: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.title}</div>
                          <div style={{ fontSize: 10, color: t.ink4, marginTop: 2 }}>{c.schedule}</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, flexShrink: 0 }}>
                          <span style={{ fontSize: 11, fontWeight: 600, color: t.green }}>{fmt$(c.price)}</span>
                          <button onClick={() => drop(c.id)} style={{ background: "none", border: "none", color: t.ink4, padding: 2 }}>
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Cart summary */}
                <div style={{ padding: "12px 14px", borderTop: `1px solid ${t.bd}`, background: t.sf2 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: t.ink3, marginBottom: 4 }}>
                    <span>Credits</span><span style={{ fontWeight: 600, color: t.ink }}>{totalCr}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 10 }}>
                    <span style={{ fontWeight: 600, color: t.ink }}>Est. Tuition</span>
                    <span style={{ fontWeight: 700, color: t.green, fontFamily: "'Fraunces',serif", fontSize: 16 }}>{fmt$(totalTu)}</span>
                  </div>
                  <button onClick={() => { if (enrolled.length) show("Enrolment submitted successfully!", "success"); }}
                    disabled={enrolled.length === 0}
                    style={{
                      width: "100%", padding: 10, border: "none", borderRadius: 7,
                      background: enrolled.length ? t.red : t.sf3, color: enrolled.length ? "#fff" : t.ink4,
                      fontWeight: 700, fontSize: 12, letterSpacing: ".03em", textTransform: "uppercase",
                      fontFamily: "'Epilogue',sans-serif", transition: "all .12s",
                    }}>
                    Submit Enrolment
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── SCHEDULE PAGE ── */}
        {page === "schedule" && <ScheduleView enrolled={enrolled} t={t} />}

        {/* ── DEGREE PAGE ── */}
        {page === "degree" && <DegreeView student={student} enrolled={enrolled} totalCr={totalCr} degPct={degPct} t={t} />}

        {/* ── ACCOUNT PAGE ── */}
        {page === "account" && <AccountView enrolled={enrolled} totalTu={totalTu} t={t} />}

        {/* ── MORE PAGE ── */}
        {page === "more" && <MoreView morePage={morePage} setMorePage={setMorePage} t={t} show={show} savedSch={savedSch} setSavedSch={setSavedSch} jobF={jobF} setJobF={setJobF} student={student} totalTu={totalTu} setLoggedIn={setLoggedIn} />}
      </main>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 20, right: 20, zIndex: 999, animation: "toastIn .25s ease",
          background: toast.type === "success" ? "#059669" : toast.type === "warn" ? "#d97706" : toast.type === "error" ? "#dc2626" : "#2563eb",
          color: "#fff", padding: "10px 18px", borderRadius: 9, fontSize: 12.5, fontWeight: 500,
          boxShadow: "0 8px 28px rgba(0,0,0,.25)", display: "flex", alignItems: "center", gap: 7,
        }}>
          {toast.type === "success" ? <Check size={14} /> : toast.type === "error" ? <X size={14} /> : <Bell size={14} />}
          {toast.msg}
        </div>
      )}

      {/* Course detail modal */}
      {selectedCourse && (
        <div style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => setSelectedCourse(null)}>
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,.55)", backdropFilter: "blur(3px)" }} />
          <div onClick={e => e.stopPropagation()} style={{ position: "relative", background: t.sf, borderRadius: 14, padding: "24px 28px", maxWidth: 500, width: "90%", boxShadow: "0 20px 60px rgba(0,0,0,.4)", animation: "slideUp .2s ease", maxHeight: "75vh", overflowY: "auto" }}>
            <button onClick={() => setSelectedCourse(null)} style={{ position: "absolute", top: 14, right: 14, background: "none", border: "none", color: t.ink4 }}><X size={16} /></button>

            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ background: t.red, color: "#fff", fontSize: 10.5, fontWeight: 700, padding: "3px 9px", borderRadius: 5 }}>{selectedCourse.code}</span>
              <span style={{ fontSize: 10.5, fontWeight: 600, color: statusColor(statusOf(selectedCourse.enrolled, selectedCourse.capacity)) }}>{statusOf(selectedCourse.enrolled, selectedCourse.capacity)}</span>
              <span style={{ marginLeft: "auto", fontWeight: 700, color: t.green, fontSize: 15 }}>{fmt$(selectedCourse.price)}</span>
            </div>

            <div style={{ fontFamily: "'Fraunces',serif", fontSize: 21, color: t.ink, marginBottom: 3 }}>{selectedCourse.title}</div>
            <div style={{ fontSize: 12, color: t.ink3, marginBottom: 14 }}>{selectedCourse.instructor} · {selectedCourse.faculty}</div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
              {[["Credits", selectedCourse.credits], ["Schedule", selectedCourse.schedule], ["Format", selectedCourse.format], ["Term", selectedCourse.term], ["Enrolled", `${selectedCourse.enrolled}/${selectedCourse.capacity}`], ["Level", `${selectedCourse.level}000`]].map(([k, v]) => (
                <div key={k} style={{ background: t.bg, borderRadius: 7, padding: "7px 10px" }}>
                  <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", color: t.ink4 }}>{k}</div>
                  <div style={{ fontSize: 12, fontWeight: 500, color: t.ink, marginTop: 1 }}>{v}</div>
                </div>
              ))}
            </div>

            {selectedCourse.prereqs && (
              <div style={{ fontSize: 11.5, color: t.ink3, padding: "8px 10px", background: t.bg, borderRadius: 7, marginBottom: 14, display: "flex", alignItems: "center", gap: 6 }}>
                <AlertCircle size={12} color="#d97706" /> <span><strong>Prereq:</strong> {selectedCourse.prereqs}</span>
              </div>
            )}

            <div style={{ fontSize: 12.5, color: t.ink2, lineHeight: 1.65, marginBottom: 18 }}>{selectedCourse.description}</div>

            {enrolled.find(e => e.id === selectedCourse.id)
              ? <button onClick={() => { drop(selectedCourse.id); setSelectedCourse(null); }} style={{ width: "100%", padding: 11, background: "rgba(220,38,38,.1)", color: "#dc2626", border: "1.5px solid rgba(220,38,38,.2)", borderRadius: 8, fontWeight: 600, fontSize: 12.5, fontFamily: "'Epilogue',sans-serif" }}>Drop Course</button>
              : <button onClick={() => { enrol(selectedCourse); setSelectedCourse(null); }} disabled={selectedCourse.enrolled >= selectedCourse.capacity}
                  style={{ width: "100%", padding: 11, background: selectedCourse.enrolled >= selectedCourse.capacity ? t.sf3 : t.red, color: selectedCourse.enrolled >= selectedCourse.capacity ? t.ink4 : "#fff", border: "none", borderRadius: 8, fontWeight: 600, fontSize: 12.5, fontFamily: "'Epilogue',sans-serif" }}>
                  {selectedCourse.enrolled >= selectedCourse.capacity ? "Section Full" : "Enrol Now"}
                </button>
            }
          </div>
        </div>
      )}
    </div>
  );
}

// ── REUSABLE COMPONENTS ──
function FilterSection({ title, children, t }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: t.ink4, marginBottom: 5 }}>{title}</div>
      {children}
    </div>
  );
}

function MiniChip({ label, active, onClick, t }) {
  return (
    <button onClick={onClick} style={{
      padding: "3px 9px", borderRadius: 5, fontSize: 10.5, fontWeight: active ? 600 : 400,
      border: `1.5px solid ${active ? t.red : t.bd}`, background: active ? t.red : "transparent",
      color: active ? "#fff" : t.ink3, fontFamily: "'Epilogue',sans-serif", transition: "all .1s",
    }}>{label}</button>
  );
}

const selStyle = (t) => ({ width: "100%", padding: "6px 8px", border: `1.5px solid ${t.bd}`, borderRadius: 6, fontSize: 11.5, color: t.ink, background: t.bg, fontFamily: "'Epilogue',sans-serif" });

// ── SCHEDULE VIEW ──
function ScheduleView({ enrolled, t }) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const colors = ["#C8102E", "#2563eb", "#059669", "#7c3aed", "#d97706", "#0891b2"];
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{ padding: "16px 24px", borderBottom: `1px solid ${t.bd}`, background: t.sf, flexShrink: 0 }}>
        <div style={{ fontFamily: "'Fraunces',serif", fontSize: 19, color: t.ink }}>Weekly Schedule</div>
        <div style={{ fontSize: 11, color: t.ink3, marginTop: 2 }}>Fall/Winter 2025–26 · {enrolled.length} courses</div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px 40px" }}>
        {enrolled.length === 0 ? (
          <div style={{ textAlign: "center", padding: 60, color: t.ink4 }}>
            <Calendar size={32} style={{ marginBottom: 8, opacity: .3 }} /><div style={{ fontSize: 13 }}>No courses enrolled yet</div>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10 }}>
            {days.map(day => (
              <div key={day}>
                <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".1em", color: t.ink4, marginBottom: 8, textAlign: "center" }}>{day}</div>
                {enrolled.filter(c => c.schedule.includes(day.substring(0, 3))).map(c => {
                  const ci = enrolled.indexOf(c) % colors.length;
                  return (
                    <div key={c.id} style={{ background: colors[ci] + "12", border: `1.5px solid ${colors[ci]}30`, borderRadius: 8, padding: "10px 11px", marginBottom: 8 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: colors[ci] }}>{c.code}</div>
                      <div style={{ fontSize: 10, color: t.ink2, marginTop: 2, lineHeight: 1.35 }}>{c.title}</div>
                      <div style={{ fontSize: 9.5, color: t.ink4, marginTop: 3 }}>{c.schedule.split("·")[1]?.trim()}</div>
                      <div style={{ fontSize: 9, color: t.ink4, marginTop: 1 }}>{c.format}</div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── DEGREE VIEW ──
function DegreeView({ student, enrolled, totalCr, degPct, t }) {
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{ padding: "16px 24px", borderBottom: `1px solid ${t.bd}`, background: t.sf }}>
        <div style={{ fontFamily: "'Fraunces',serif", fontSize: 19, color: t.ink }}>Degree Progress</div>
        <div style={{ fontSize: 11, color: t.ink3, marginTop: 2 }}>{student.program}</div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px 40px" }}>
        {/* Progress ring + stats */}
        <div style={{ display: "flex", gap: 24, marginBottom: 28 }}>
          <div style={{ width: 140, height: 140, borderRadius: "50%", border: `8px solid ${t.bd}`, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", position: "relative", flexShrink: 0 }}>
            <svg width="140" height="140" style={{ position: "absolute", top: -8, left: -8, transform: "rotate(-90deg)" }}>
              <circle cx="70" cy="70" r="62" fill="none" stroke={t.red} strokeWidth="8" strokeDasharray={`${degPct * 3.9} 390`} strokeLinecap="round" />
            </svg>
            <div style={{ fontFamily: "'Fraunces',serif", fontSize: 32, color: t.ink, position: "relative" }}>{degPct}%</div>
            <div style={{ fontSize: 9, color: t.ink4, position: "relative" }}>Complete</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, flex: 1 }}>
            {[["Completed", `${student.creditsCompleted} cr`], ["Enrolled", `${totalCr} cr`], ["Remaining", `${Math.max(0, student.creditsRequired - student.creditsCompleted - totalCr)} cr`], ["GPA", student.gpa.toFixed(2)], ["Year", `${student.year}`], ["Status", student.status]].map(([k, v]) => (
              <div key={k} style={{ background: t.sf, border: `1.5px solid ${t.bd}`, borderRadius: 8, padding: "10px 12px" }}>
                <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".08em", color: t.ink4, marginBottom: 2 }}>{k}</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: t.ink }}>{v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Enrolled this session */}
        <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".1em", color: t.ink4, marginBottom: 8 }}>Current Enrolment</div>
        {enrolled.length === 0 ? (
          <div style={{ padding: 24, textAlign: "center", fontSize: 12, color: t.ink4, background: t.sf, border: `1.5px solid ${t.bd}`, borderRadius: 10 }}>No courses enrolled this session</div>
        ) : enrolled.map(c => (
          <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: t.sf, border: `1.5px solid ${t.bd}`, borderRadius: 8, marginBottom: 6 }}>
            <span style={{ fontSize: 10.5, fontWeight: 700, color: t.red }}>{c.code}</span>
            <span style={{ flex: 1, fontSize: 12.5, color: t.ink }}>{c.title}</span>
            <span style={{ fontSize: 11, color: t.ink3 }}>{c.credits} cr</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── ACCOUNT VIEW ──
function AccountView({ enrolled, totalTu, t }) {
  const charges = [["Tuition", totalTu], ["Student Services", 516], ["Health & Dental", 367], ["YFS Levy", 128], ["Tech Fee", 85]];
  const total = charges.reduce((s, [, a]) => s + a, 0);
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{ padding: "16px 24px", borderBottom: `1px solid ${t.bd}`, background: t.sf }}>
        <div style={{ fontFamily: "'Fraunces',serif", fontSize: 19, color: t.ink }}>Financial Account</div>
        <div style={{ fontSize: 11, color: t.ink3, marginTop: 2 }}>Fall/Winter 2025–26</div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px 40px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 24 }}>
          {[["Charges", fmt$(total), t.red], ["Payments", "$4,200", t.green], ["Balance", fmt$(Math.max(0, total - 4200)), "#d97706"]].map(([l, v, c]) => (
            <div key={l} style={{ background: t.sf, border: `1.5px solid ${t.bd}`, borderRadius: 10, padding: "16px 18px" }}>
              <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".08em", color: t.ink4, marginBottom: 4 }}>{l}</div>
              <div style={{ fontFamily: "'Fraunces',serif", fontSize: 26, color: c }}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{ background: t.sf, border: `1.5px solid ${t.bd}`, borderRadius: 10, overflow: "hidden" }}>
          <div style={{ padding: "10px 16px", background: t.sf2, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".08em", color: t.ink4 }}>Charges Breakdown</div>
          {charges.map(([d, a], i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "10px 16px", borderBottom: `1px solid ${t.bd}`, fontSize: 12.5 }}>
              <span style={{ color: t.ink2 }}>{d}</span><span style={{ fontWeight: 600, color: t.ink }}>{fmt$(a)}</span>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 16px", fontWeight: 700, fontSize: 13 }}>
            <span>Total</span><span style={{ color: t.red }}>{fmt$(total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── MORE VIEW ──
function MoreView({ morePage, setMorePage, t, show, savedSch, setSavedSch, jobF, setJobF, student, totalTu, setLoggedIn }) {
  const back = () => setMorePage(null);

  // Sub-pages
  if (morePage === "profile") return <ProfileSub t={t} student={student} back={back} setLoggedIn={setLoggedIn} />;
  if (morePage === "budget") return <BudgetSub t={t} totalTu={totalTu} back={back} />;
  if (morePage === "scholarships") return <ScholarshipSub t={t} savedSch={savedSch} setSavedSch={setSavedSch} back={back} />;
  if (morePage === "jobs") return <JobsSub t={t} show={show} jobF={jobF} setJobF={setJobF} back={back} />;
  if (morePage === "research") return <ResearchSub t={t} show={show} back={back} />;

  // Main "More" listing
  const sections = [
    { title: "Financial", items: [
      { key: "budget", label: "Budget Dashboard", sub: "Track expenses & aid", icon: BarChart3 },
      { key: "scholarships", label: "Grants, Aid & Awards", sub: "Browse funding", icon: Trophy },
    ]},
    { title: "Career", items: [
      { key: "jobs", label: "Jobs & Career Planning", sub: "On-campus positions", icon: Briefcase },
      { key: "research", label: "Research Opportunities", sub: "Faculty-led projects", icon: FlaskConical },
    ]},
    { title: "Student Life", items: [
      { key: "health", label: "Health & Wellness", icon: Heart },
      { key: "accessibility", label: "Accessibility & Equity", icon: Shield },
      { key: "international", label: "International Opportunities", icon: Globe },
      { key: "housing", label: "Housing", icon: Home },
    ]},
    { title: "Account", items: [
      { key: "profile", label: "Profile & Settings", sub: "Manage your info", icon: User },
    ]},
  ];

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{ padding: "16px 24px", borderBottom: `1px solid ${t.bd}`, background: t.sf }}>
        <div style={{ fontFamily: "'Fraunces',serif", fontSize: 19, color: t.ink }}>More Services</div>
        <div style={{ fontSize: 11, color: t.ink3, marginTop: 2 }}>Everything else in one place</div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px 40px" }}>
        {sections.map(s => (
          <div key={s.title} style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".1em", color: t.ink4, marginBottom: 8 }}>{s.title}</div>
            {s.items.map(item => {
              const Icon = item.icon;
              const active = ["budget", "scholarships", "jobs", "research", "profile"].includes(item.key);
              return (
                <button key={item.key}
                  onClick={() => active ? setMorePage(item.key) : show(`${item.label} — coming soon`, "info")}
                  style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "12px 14px", background: t.sf, border: `1.5px solid ${t.bd}`, borderRadius: 9, marginBottom: 6, textAlign: "left", fontFamily: "'Epilogue',sans-serif", transition: "all .12s", opacity: active ? 1 : .55 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 7, background: t.redSoft, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon size={15} color={t.red} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 500, color: t.ink }}>{item.label}</div>
                    {item.sub && <div style={{ fontSize: 10.5, color: t.ink4, marginTop: 1 }}>{item.sub}</div>}
                  </div>
                  <ChevronRight size={14} color={t.ink4} />
                  {!active && <span style={{ fontSize: 9, color: t.ink4, fontWeight: 500 }}>Soon</span>}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── SUB PAGES ──
function SubHeader({ title, sub, back, t }) {
  return (
    <div style={{ padding: "14px 24px", borderBottom: `1px solid ${t.bd}`, background: t.sf, display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
      <button onClick={back} style={{ background: "none", border: "none", color: t.ink3, padding: 4 }}><ChevronLeft size={18} /></button>
      <div><div style={{ fontFamily: "'Fraunces',serif", fontSize: 18, color: t.ink }}>{title}</div>
      {sub && <div style={{ fontSize: 10.5, color: t.ink3, marginTop: 1 }}>{sub}</div>}</div>
    </div>
  );
}

function ProfileSub({ t, student, back, setLoggedIn }) {
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <SubHeader title="Profile & Settings" back={back} t={t} />
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px 40px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
          <div style={{ width: 60, height: 60, borderRadius: "50%", background: `linear-gradient(135deg,${t.red},#7a0a1c)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Fraunces',serif", fontSize: 22, color: "#fff" }}>JS</div>
          <div><div style={{ fontSize: 18, fontWeight: 600, color: t.ink }}>Jordan Smith</div><div style={{ fontSize: 12, color: t.ink3 }}>{student.id} · {student.email}</div></div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {[["Program", student.program], ["Faculty", student.faculty], ["Year", `Year ${student.year}`], ["Status", student.status], ["Campus", student.campus], ["GPA", student.gpa.toFixed(2)]].map(([k, v]) => (
            <div key={k} style={{ background: t.sf, border: `1.5px solid ${t.bd}`, borderRadius: 8, padding: "10px 14px" }}>
              <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".08em", color: t.ink4, marginBottom: 2 }}>{k}</div>
              <div style={{ fontSize: 13, fontWeight: 500, color: t.ink }}>{v}</div>
            </div>
          ))}
        </div>
        <button onClick={() => setLoggedIn(false)} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", padding: 12, background: "rgba(220,38,38,.08)", border: "1.5px solid rgba(220,38,38,.15)", borderRadius: 8, marginTop: 20, color: "#dc2626", fontSize: 12, fontWeight: 600, fontFamily: "'Epilogue',sans-serif" }}>
          <LogOut size={14} /> Sign Out
        </button>
      </div>
    </div>
  );
}

function BudgetSub({ t, totalTu, back }) {
  const tB = BUDGET_DATA.reduce((s, b) => s + b.budgeted, 0);
  const tS = BUDGET_DATA.reduce((s, b) => s + b.spent, 0);
  const monthly = [{ m: "Sep", v: 4200 }, { m: "Oct", v: 2800 }, { m: "Nov", v: 2100 }, { m: "Dec", v: 1900 }, { m: "Jan", v: 3600 }, { m: "Feb", v: 2400 }, { m: "Mar", v: 1800 }];
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <SubHeader title="Budget Dashboard" sub="Track spending & plan expenses" back={back} t={t} />
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px 40px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 20 }}>
          {[["Budget", fmt$(tB), "💰"], ["Spent", fmt$(tS), "📉"], ["Aid", fmt$(AID_DATA.reduce((s, a) => s + a.amount, 0)), "🏦"], ["Left", fmt$(tB - tS), "📊"]].map(([l, v, ic]) => (
            <div key={l} style={{ background: t.sf, border: `1.5px solid ${t.bd}`, borderRadius: 9, padding: "14px 14px" }}>
              <div style={{ fontSize: 18, marginBottom: 4 }}>{ic}</div>
              <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".08em", color: t.ink4, marginBottom: 2 }}>{l}</div>
              <div style={{ fontFamily: "'Fraunces',serif", fontSize: 22, color: t.ink }}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 14, marginBottom: 20 }}>
          <div style={{ background: t.sf, border: `1.5px solid ${t.bd}`, borderRadius: 10, padding: 14 }}>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".08em", color: t.ink4, marginBottom: 12 }}>By Category</div>
            {BUDGET_DATA.map(b => (
              <div key={b.cat} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: b.color, flexShrink: 0 }} />
                <span style={{ fontSize: 11.5, color: t.ink2, flex: 1 }}>{b.cat}</span>
                <div style={{ width: 100, height: 4, background: t.sf2, borderRadius: 2, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${Math.round(b.spent / b.budgeted * 100)}%`, background: b.color, borderRadius: 2 }} />
                </div>
                <span style={{ fontSize: 10, color: t.ink3, width: 55, textAlign: "right" }}>{fmt$(b.spent)}</span>
              </div>
            ))}
          </div>
          <div style={{ background: t.sf, border: `1.5px solid ${t.bd}`, borderRadius: 10, padding: 14 }}>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".08em", color: t.ink4, marginBottom: 12 }}>Monthly Trend</div>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={monthly}><CartesianGrid strokeDasharray="3 3" stroke={t.bd} /><XAxis dataKey="m" tick={{ fontSize: 10, fill: t.ink4 }} /><YAxis tick={{ fontSize: 10, fill: t.ink4 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} /><Tooltip formatter={v => fmt$(v)} contentStyle={{ background: t.sf, border: `1px solid ${t.bd}`, borderRadius: 7, fontSize: 11, color: t.ink }} /><Bar dataKey="v" fill={t.red} radius={[3, 3, 0, 0]} /></BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".1em", color: t.ink4, marginBottom: 8 }}>Financial Aid</div>
        {AID_DATA.map((a, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: t.sf, border: `1.5px solid ${t.bd}`, borderRadius: 8, marginBottom: 6 }}>
            <span style={{ fontSize: 18 }}>{a.icon}</span>
            <span style={{ flex: 1, fontSize: 12, color: t.ink }}>{a.name}</span>
            <span style={{ fontWeight: 700, fontSize: 12, color: "#059669" }}>{fmt$(a.amount)}</span>
            <span style={{ fontSize: 9, padding: "2px 6px", borderRadius: 20, fontWeight: 600, background: a.status === "Active" ? "rgba(5,150,105,.1)" : "rgba(217,119,6,.1)", color: a.status === "Active" ? "#059669" : "#d97706" }}>{a.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ScholarshipSub({ t, savedSch, setSavedSch, back }) {
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <SubHeader title="Grants, Aid & Awards" back={back} t={t} />
      <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px 40px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 12 }}>
          {SCHOLARSHIPS.map(s => {
            const sv = savedSch.includes(s.id);
            return (
              <div key={s.id} style={{ background: t.sf, border: `1.5px solid ${t.bd}`, borderRadius: 10, padding: "14px 16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                  <span style={{ fontSize: 9, fontWeight: 600, padding: "2px 7px", borderRadius: 4, background: s.type === "Merit" ? t.blueSoft : t.greenSoft, color: s.type === "Merit" ? t.blue : t.green }}>{s.type}</span>
                  <button onClick={() => setSavedSch(p => p.includes(s.id) ? p.filter(x => x !== s.id) : [...p, s.id])} style={{ marginLeft: "auto", background: "none", border: "none", color: sv ? "#d97706" : t.ink4 }}>{sv ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}</button>
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: t.ink, marginBottom: 2, lineHeight: 1.3 }}>{s.name}</div>
                <div style={{ fontFamily: "'Fraunces',serif", fontSize: 20, color: t.green, marginBottom: 6 }}>{s.amount}</div>
                <div style={{ fontSize: 10.5, color: t.ink3, marginBottom: 2 }}>📋 {s.elig}</div>
                <div style={{ fontSize: 10.5, color: t.ink4, marginBottom: 10 }}>📅 {s.deadline}</div>
                <button style={{ width: "100%", padding: 8, background: t.blue, color: "#fff", border: "none", borderRadius: 6, fontSize: 11.5, fontWeight: 600, fontFamily: "'Epilogue',sans-serif" }}>Apply</button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function JobsSub({ t, show, jobF, setJobF, back }) {
  const filtered = jobF === "all" ? JOBS : JOBS.filter(j => j.type === jobF);
  const tc = { ws: "#059669", pt: "#2563eb", ft: "#7c3aed" };
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <SubHeader title="Jobs & Career Planning" back={back} t={t} />
      <div style={{ padding: "8px 24px", borderBottom: `1px solid ${t.bd}`, display: "flex", gap: 5, flexShrink: 0 }}>
        {[["all", "All"], ["ws", "Work-Study"], ["pt", "Part-Time"], ["ft", "Full-Time"]].map(([v, l]) => (
          <MiniChip key={v} label={l} active={jobF === v} onClick={() => setJobF(v)} t={t} />
        ))}
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px 40px" }}>
        {filtered.map(j => (
          <div key={j.id} style={{ display: "flex", gap: 14, padding: "16px 18px", background: t.sf, border: `1.5px solid ${t.bd}`, borderRadius: 10, marginBottom: 10 }}>
            <div style={{ width: 40, height: 40, borderRadius: 8, background: (tc[j.type] || t.red) + "15", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Briefcase size={18} color={tc[j.type] || t.red} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: t.ink, marginBottom: 2 }}>{j.title}</div>
              <div style={{ fontSize: 11, color: t.ink3, marginBottom: 5 }}>{j.dept}</div>
              <div style={{ display: "flex", gap: 4, marginBottom: 6 }}>
                {j.tags.map(tg => <span key={tg} style={{ fontSize: 9.5, padding: "1.5px 7px", borderRadius: 20, fontWeight: 600, background: tg === "Work-Study" ? "rgba(5,150,105,.1)" : "rgba(37,99,235,.1)", color: tg === "Work-Study" ? "#059669" : "#2563eb" }}>{tg}</span>)}
              </div>
              <div style={{ fontSize: 11.5, color: t.ink3, lineHeight: 1.5 }}>{j.desc}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "space-between", flexShrink: 0 }}>
              <div style={{ textAlign: "right" }}><div style={{ fontSize: 14, fontWeight: 700, color: "#059669" }}>{j.wage}</div><div style={{ fontSize: 10, color: t.ink4 }}>{j.hours}</div></div>
              <button onClick={() => show("Opening application…", "info")} style={{ padding: "7px 14px", background: t.red, color: "#fff", border: "none", borderRadius: 6, fontSize: 11, fontWeight: 600, fontFamily: "'Epilogue',sans-serif" }}>Apply</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ResearchSub({ t, show, back }) {
  const fc = { CS: "#2563eb", Econ: "#7c3aed", Bio: "#059669", Eng: "#C8102E" };
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <SubHeader title="Research Opportunities" back={back} t={t} />
      <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px 40px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 12 }}>
          {RESEARCH.map(r => (
            <div key={r.id} style={{ background: t.sf, border: `1.5px solid ${t.bd}`, borderRadius: 10, padding: "14px 16px" }}>
              <span style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".08em", padding: "2px 7px", borderRadius: 3, background: (fc[r.field] || t.ink3) + "15", color: fc[r.field] || t.ink3 }}>{r.field}</span>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: t.ink, marginTop: 6, marginBottom: 3, lineHeight: 1.3 }}>{r.title}</div>
              <div style={{ fontSize: 11.5, color: t.ink2, marginBottom: 3 }}>PI: <span style={{ color: t.blue }}>{r.pi}</span> · {r.dept}</div>
              <div style={{ fontSize: 11, color: t.ink3, lineHeight: 1.5, marginBottom: 8 }}>{r.desc}</div>
              <div style={{ display: "flex", gap: 10, fontSize: 10, color: t.ink4, marginBottom: 10 }}>
                <span>💰 {r.stipend}</span><span>👥 {r.spots} spots</span><span>📅 {r.deadline}</span>
              </div>
              <div style={{ display: "flex", gap: 7 }}>
                <button onClick={() => show("Applying…", "success")} style={{ flex: 1, padding: 7, background: "#059669", color: "#fff", border: "none", borderRadius: 6, fontSize: 11, fontWeight: 600, fontFamily: "'Epilogue',sans-serif" }}>Apply</button>
                <button onClick={() => show(`Emailing ${r.pi}`, "info")} style={{ padding: "7px 12px", background: "none", color: t.ink2, border: `1.5px solid ${t.bd}`, borderRadius: 6, fontSize: 11, fontFamily: "'Epilogue',sans-serif" }}>Contact</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
