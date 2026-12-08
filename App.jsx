import React, { useState, useEffect, useRef } from 'react';
import {
  Users, Compass, CheckCircle2, AlertTriangle, HelpCircle, Lightbulb,
  Ruler, Wrench, FlaskConical, TrendingUp, BookOpen, Upload, Printer,
  RotateCcw, Calculator, Check, X, Sparkles, ExternalLink, Download
} from 'lucide-react';

const STORAGE_KEY = 'lkpd_jembatan_sungai_v1';

const ROLES = [
  'Ketua Tim',
  'Perancang & Pembuat Alat',
  'Pembidik Sasaran',
  'Pengukur Jarak',
  'Analisis Data, Operator GeoGebra',
  'Dokumentasi Foto'
];

const INITIAL_STATE = {
  identitas: {
    kelas: '',
    kelompok: '',
    tanggal: new Date().toISOString().slice(0, 10),
    anggota: ROLES.map((peran) => ({ nama: '', peran }))
  },
  diagnostik: {
    q1Depan: '',
    q1Samping: '',
    q2Panjang: '',
    q3Sudut: ''
  },
  ask: {
    masalahUtama: '',
    alasanTidakLangsung: '',
    besaranDiukur: ''
  },
  imagine: {
    ide1: '',
    ide2: '',
    fotoSketsa: '',
    perbandinganTrig: '',
    rumusL: ''
  },
  plan: {
    fotoDesain: '',
    spesifikasi: [
      { komponen: 'Alat Datar', bahan: '', ukuran: '', fungsi: '' },
      { komponen: 'Skala Sudut', bahan: '', ukuran: '', fungsi: '' },
      { komponen: 'Alat Bidik', bahan: '', ukuran: '', fungsi: '' },
      { komponen: 'Poros & Pengaman', bahan: '', ukuran: '', fungsi: '' }
    ],
    prediksiLangkah: '',
    prediksiHasil: ''
  },
  create: {
    checklist: [null, null, null, null],
    fotoProduk: ''
  },
  test: {
    theta1: '',
    theta2: '',
    theta3: '',
    ggb1: '',
    ggb2: '',
    ggb3: '',
    analisisPola: '',
    ggbMaterialId: ''
  },
  improve: {
    lAktual: '',
    titikAkurat: '',
    selisihTitikAkurat: '',
    sumberGalat: '',
    rencanaPerbaikan: ''
  },
  refleksi: {
    konsepPenting: '',
    tahapanMenantang: ''
  }
};

const TABS = [
  { id: 'identitas', label: 'Identitas & Masalah', icon: Users },
  { id: 'diagnostik', label: 'Tes Awal', icon: HelpCircle },
  { id: 'ask', label: '1. Ask', icon: Compass },
  { id: 'imagine', label: '2. Imagine', icon: Lightbulb },
  { id: 'plan', label: '3. Plan', icon: Ruler },
  { id: 'create', label: '4. Create', icon: Wrench },
  { id: 'test', label: '5. Test & GeoGebra', icon: FlaskConical },
  { id: 'improve', label: '6. Improve', icon: TrendingUp },
  { id: 'refleksi', label: 'Refleksi & Rekap', icon: BookOpen }
];

function GeoGebraWidget({ theta1, theta2, theta3, materialId, onMaterialIdChange }) {
  const containerRef = useRef(null);
  const apiRef = useRef(null);
  const [customIdInput, setCustomIdInput] = useState(materialId || '');
  const [loadedMode, setLoadedMode] = useState(materialId ? 'material' : 'interactive');

  useEffect(() => {
    if (!window.GGBApplet) return;

    const params = materialId
      ? {
          appName: 'geometry',
          width: 780,
          height: 440,
          showToolBar: true,
          showAlgebraInput: true,
          showMenuBar: false,
          material_id: materialId,
          appletOnLoad: (api) => {
            apiRef.current = api;
          }
        }
      : {
          appName: 'geometry',
          width: 780,
          height: 440,
          showToolBar: true,
          showAlgebraInput: false,
          showMenuBar: false,
          enableRightClick: false,
          appletOnLoad: (api) => {
            apiRef.current = api;
            api.reset();
            api.setCoordSystem(-40, 260, -40, 320);
            api.evalCommand('B = (0, 0)');
            api.evalCommand('x = Slider(50, 250, 5, 1, 140, false, true, false, false)');
            api.evalCommand('SetValue(x, 150)');
            api.evalCommand('theta = Slider(10, 80, 1, 1, 140, false, true, false, false)');
            api.evalCommand('SetValue(theta, 45)');
            api.evalCommand('P = (x, 0)');
            api.evalCommand('L = x * tan(theta * pi / 180)');
            api.evalCommand('C = (0, L)');
            api.evalCommand('SegBC = Segment(B, C)');
            api.evalCommand('SegBP = Segment(B, P)');
            api.evalCommand('SegPC = Segment(P, C)');
            api.evalCommand('SudutBidik = Angle(C, P, B)');
            api.evalCommand('SikuB = Angle(P, B, C)');
            api.setColor('SegBC', 37, 99, 235);
            api.setLineThickness('SegBC', 6);
            api.setColor('SegBP', 22, 163, 74);
            api.setLineThickness('SegBP', 5);
            api.setColor('SegPC', 234, 88, 12);
            api.setLabelVisible('C', true);
            api.setLabelVisible('B', true);
            api.setLabelVisible('P', true);
            api.setCaption('SegBC', 'Lebar Sungai L = %v cm');
            api.setShowObject('SegBC', true);
          }
        };

    const applet = new window.GGBApplet(params, true);
    applet.inject('ggb-element');
  }, [materialId, loadedMode]);

  const syncToGeoGebra = (xVal, thetaVal) => {
    const api = apiRef.current;
    if (!api) return;
    const t = parseFloat(thetaVal);
    if (isNaN(t) || t <= 0 || t >= 90) return;
    try {
      api.setValue('x', xVal);
      api.setValue('theta', t);
    } catch (e) {
      // ignore if custom material has different variable names
    }
  };

  return (
    <div className="bg-white border border-blue-200 rounded-xl p-4 shadow-sm space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-bold text-blue-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            Simulasi Interaktif GeoGebra (Segitiga Siku-Siku Sungai)
          </h4>
          <p className="text-xs text-slate-600">
            Geser slider <code className="bg-slate-100 px-1 rounded">x</code> dan{' '}
            <code className="bg-slate-100 px-1 rounded">theta</code> atau klik tombol sinkronisasi data pengujian di bawah.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => syncToGeoGebra(100, theta1 || 45)}
            className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 px-2.5 py-1.5 rounded-lg font-medium"
          >
            Muat Titik A (100 cm)
          </button>
          <button
            type="button"
            onClick={() => syncToGeoGebra(150, theta2 || 45)}
            className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 px-2.5 py-1.5 rounded-lg font-medium"
          >
            Muat Titik D (150 cm)
          </button>
          <button
            type="button"
            onClick={() => syncToGeoGebra(200, theta3 || 45)}
            className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 px-2.5 py-1.5 rounded-lg font-medium"
          >
            Muat Titik E (200 cm)
          </button>
        </div>
      </div>

      <div className="w-full overflow-x-auto bg-slate-100 rounded-lg border border-slate-200 flex justify-center p-2">
        <div id="ggb-element" ref={containerRef} className="min-h-[440px]" />
      </div>

      <details className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
        <summary className="cursor-pointer font-medium text-slate-700">
          Opsional: Gunakan ID Applet GeoGebra khusus buatan guru
        </summary>
        <div className="mt-2 flex flex-wrap gap-2">
          <input
            type="text"
            value={customIdInput}
            onChange={(e) => setCustomIdInput(e.target.value)}
            placeholder="Masukkan Material ID GeoGebra (contoh: k8x9abcd)"
            className="flex-1 min-w-[200px] border border-slate-300 rounded px-2.5 py-1.5 text-xs"
          />
          <button
            type="button"
            onClick={() => {
              onMaterialIdChange(customIdInput.trim());
              setLoadedMode('material');
            }}
            className="bg-blue-600 text-white px-3 py-1.5 rounded text-xs font-medium hover:bg-blue-700"
          >
            Muat Applet
          </button>
          {materialId && (
            <button
              type="button"
              onClick={() => {
                setCustomIdInput('');
                onMaterialIdChange('');
                setLoadedMode('interactive');
              }}
              className="bg-slate-200 text-slate-700 px-3 py-1.5 rounded text-xs font-medium hover:bg-slate-300"
            >
              Reset Default
            </button>
          )}
        </div>
      </details>
    </div>
  );
}

function ImageUploader({ label, hint, value, onChange }) {
  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onChange(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 bg-slate-50/70 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-sm text-slate-800">{label}</p>
          {hint && <p className="text-xs text-slate-500 mt-0.5">{hint}</p>}
        </div>
        <label className="cursor-pointer inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium px-3 py-2 rounded-lg shadow-sm transition">
          <Upload className="w-3.5 h-3.5" />
          {value ? 'Ganti Foto' : 'Unggah Foto'}
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </label>
      </div>

      {value ? (
        <div className="relative rounded-lg overflow-hidden border border-slate-200 bg-white">
          <img src={value} alt={label} className="max-h-72 w-full object-contain mx-auto" />
          <button
            type="button"
            onClick={() => onChange('')}
            className="no-print absolute top-2 right-2 bg-red-600/90 hover:bg-red-700 text-white text-xs px-2 py-1 rounded shadow"
          >
            Hapus
          </button>
        </div>
      ) : (
        <div className="text-center py-6 text-xs text-slate-400">
          Belum ada foto yang diunggah. Pastikan pencahayaan jelas dan label terbaca.
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_STATE;
    } catch {
      return INITIAL_STATE;
    }
  });
  const [activeTab, setActiveTab] = useState('identitas');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setSavedNotice(true);
      const t = setTimeout(() => setSavedNotice(false), 1200);
      return () => clearTimeout(t);
    } catch {
      // ignore quota warning if image very large
    }
  }, [data]);

  const updateSection = (section, field, value) => {
    setData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const updateAnggota = (idx, nama) => {
    setData((prev) => {
      const next = [...prev.identitas.anggota];
      next[idx] = { ...next[idx], nama };
      return { ...prev, identitas: { ...prev.identitas, anggota: next } };
    });
  };

  const updateSpec = (idx, key, val) => {
    setData((prev) => {
      const next = [...prev.plan.spesifikasi];
      next[idx] = { ...next[idx], [key]: val };
      return { ...prev, plan: { ...prev.plan, spesifikasi: next } };
    });
  };

  const updateChecklist = (idx, val) => {
    setData((prev) => {
      const next = [...prev.create.checklist];
      next[idx] = val;
      return { ...prev, create: { ...prev.create, checklist: next } };
    });
  };

  // Perhitungan otomatis tahap Test
  const calcRow = (x, thetaStr) => {
    const theta = parseFloat(thetaStr);
    if (isNaN(theta) || theta <= 0 || theta >= 90) return { tan: null, L: null };
    const rad = (theta * Math.PI) / 180;
    const tanVal = Math.tan(rad);
    const lVal = x * tanVal;
    return { tan: tanVal, L: lVal };
  };

  const row1 = calcRow(100, data.test.theta1);
  const row2 = calcRow(150, data.test.theta2);
  const row3 = calcRow(200, data.test.theta3);

  const validLs = [row1.L, row2.L, row3.L].filter((v) => v !== null);
  const avgL = validLs.length > 0 ? validLs.reduce((a, b) => a + b, 0) / validLs.length : null;

  // Perhitungan otomatis tahap Improve
  const lAktualNum = parseFloat(data.improve.lAktual);
  const galatRata =
    avgL !== null && !isNaN(lAktualNum) && lAktualNum > 0 ? Math.abs(avgL - lAktualNum) : null;
  const persenGalat =
    galatRata !== null && lAktualNum > 0 ? (galatRata / lAktualNum) * 100 : null;
  const lulusK1 = persenGalat !== null ? persenGalat <= 5 : null;

  const handleReset = () => {
    if (window.confirm('Yakin ingin menghapus semua isian LKPD dan mulai dari awal?')) {
      localStorage.removeItem(STORAGE_KEY);
      setData(INITIAL_STATE);
      setActiveTab('identitas');
    }
  };

  const handleDownloadTxt = () => {
    const anggotaText = data.identitas.anggota
      .map((a, i) => `${i + 1}. ${a.nama || '(Belum diisi)'} — ${a.peran}`)
      .join('\n');

    const summary = `REKAP HASIL LKPD ONLINE
Judul: Jembatan Tanpa Menyeberang: Taksir Lebar Sungai dari Satu Tepi!
======================================================================
IDENTITAS KELOMPOK
Kelas     : ${data.identitas.kelas || '-'}
Kelompok  : ${data.identitas.kelompok || '-'}
Tanggal   : ${data.identitas.tanggal || '-'}
Anggota & Peran:
${anggotaText}

----------------------------------------------------------------------
TES DIAGNOSTIK AWAL
1. Sisi depan: ${data.diagnostik.q1Depan || '-'} | Sisi samping: ${data.diagnostik.q1Samping || '-'}
2. Panjang sisi depan (45°, samping 4m): ${data.diagnostik.q2Panjang || '-'} m
3. Sudut terbaca di antara 50° dan 60°: ${data.diagnostik.q3Sudut || '-'}°

----------------------------------------------------------------------
1. ASK — MEMAHAMI MASALAH
- Masalah utama: ${data.ask.masalahUtama || '-'}
- Alasan tidak mengukur langsung: ${data.ask.alasanTidakLangsung || '-'}
- Besaran yang bisa diukur di satu tepi: ${data.ask.besaranDiukur || '-'}

----------------------------------------------------------------------
2. IMAGINE — DUA IDE & PEMODELAN
- Ide 1 (1 titik): ${data.imagine.ide1 || '-'}
- Ide 2 (3 titik bertingkat): ${data.imagine.ide2 || '-'}
- Perbandingan trigonometri: ${data.imagine.perbandinganTrig || '-'}
- Rumus Lebar Sungai (L): ${data.imagine.rumusL || '-'}

----------------------------------------------------------------------
3. PLAN — SPESIFIKASI & PREDIKSI
- Prediksi L (x2 = 150 cm, theta = 45°): ${data.plan.prediksiHasil || '-'} cm
- Langkah prediksi: ${data.plan.prediksiLangkah || '-'}

----------------------------------------------------------------------
5. TEST — DATA PENGUKURAN & GEOGEBRA
- Titik A (100 cm): theta1 = ${data.test.theta1 || '-'}° | L1 = ${row1.L ? row1.L.toFixed(2) : '-'} cm | L_geogebra = ${data.test.ggb1 || '-'} cm
- Titik D (150 cm): theta2 = ${data.test.theta2 || '-'}° | L2 = ${row2.L ? row2.L.toFixed(2) : '-'} cm | L_geogebra = ${data.test.ggb2 || '-'} cm
- Titik E (200 cm): theta3 = ${data.test.theta3 || '-'}° | L3 = ${row3.L ? row3.L.toFixed(2) : '-'} cm | L_geogebra = ${data.test.ggb3 || '-'} cm
- Rata-rata Taksiran L_ukur: ${avgL ? avgL.toFixed(2) : '-'} cm
- Analisis Pola Data: ${data.test.analisisPola || '-'}

----------------------------------------------------------------------
6. IMPROVE — EVALUASI GALAT
- Lebar Sungai Sebenarnya (L_aktual): ${data.improve.lAktual || '-'} cm
- Titik Paling Akurat: ${data.improve.titikAkurat || '-'} (Selisih: ${data.improve.selisihTitikAkurat || '-'} cm)
- Besar Galat Rata-rata: ${galatRata !== null ? galatRata.toFixed(2) : '-'} cm
- Persentase Galat Rata-rata: ${persenGalat !== null ? persenGalat.toFixed(2) : '-'}% (${lulusK1 === null ? 'Belum lengkap' : lulusK1 ? 'MEMENUHI K1 <= 5%' : 'BELUM MEMENUHI K1 <= 5%'})
- Evaluasi Sumber Galat: ${data.improve.sumberGalat || '-'}
- Rencana Perbaikan: ${data.improve.rencanaPerbaikan || '-'}

----------------------------------------------------------------------
REFLEKSI TIM
- Konsep matematika terpenting: ${data.refleksi.konsepPenting || '-'}
- Tahapan paling menantang & kerja sama: ${data.refleksi.tahapanMenantang || '-'}
`;

    const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `LKPD_Kelompok_${data.identitas.kelompok || 'Tim'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="bg-gradient-to-r from-emerald-800 via-teal-800 to-cyan-900 text-white shadow-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-amber-400 text-slate-900 text-[11px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider">
                LKPD STEM • Trigonometri
              </span>
              {savedNotice && (
                <span className="text-xs text-emerald-200 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> Tersimpan otomatis
                </span>
              )}
            </div>
            <h1 className="text-lg md:text-xl font-bold mt-1 leading-snug">
              Jembatan Tanpa Menyeberang: Taksir Lebar Sungai dari Satu Tepi!
            </h1>
          </div>

          <div className="no-print flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white text-xs font-medium px-3 py-2 rounded-lg transition"
            >
              <Download className="w-3.5 h-3.5" /> Unduh Rekap (.txt)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-bold px-3 py-2 rounded-lg transition"
            >
              <Printer className="w-3.5 h-3.5" /> Cetak / PDF
            </button>
            <button
              type="button"
              onClick={handleReset}
              title="Reset semua isian"
              className="inline-flex items-center gap-1 bg-red-500/20 hover:bg-red-500/40 text-red-100 text-xs px-2.5 py-2 rounded-lg transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="no-print bg-slate-900/40 border-t border-white/10 overflow-x-auto">
          <div className="max-w-6xl mx-auto px-4 flex gap-1 py-1.5">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                    isActive
                      ? 'bg-white text-teal-900 shadow-sm'
                      : 'text-teal-100 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 space-y-6">
        {/* TAB 0: IDENTITAS KELOMPOK & KARTU TANTANGAN */}
        {activeTab === 'identitas' && (
          <div className="space-y-6">
            {/* Identitas Kelompok */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Users className="w-5 h-5 text-teal-600" />
                    Identitas Kelompok & Pembagian Peran
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Lengkapi identitas tim sebelum memulai kegiatan LKPD.
                  </p>
                </div>
                {data.identitas.kelompok && (
                  <span className="bg-teal-50 text-teal-700 border border-teal-200 text-xs font-bold px-3 py-1 rounded-full">
                    Kelompok {data.identitas.kelompok} • {data.identitas.kelas || 'Kelas -'}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kelas</label>
                  <input
                    type="text"
                    placeholder="Contoh: X-A / XI-2"
                    value={data.identitas.kelas}
                    onChange={(e) => updateSection('identitas', 'kelas', e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kelompok</label>
                  <input
                    type="text"
                    placeholder="Contoh: Kelompok 1"
                    value={data.identitas.kelompok}
                    onChange={(e) => updateSection('identitas', 'kelompok', e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
                  <input
                    type="date"
                    value={data.identitas.tanggal}
                    onChange={(e) => updateSection('identitas', 'tanggal', e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-800 mb-2.5">
                  Nama Anggota dan Peran dalam Tim
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {data.identitas.anggota.map((item, idx) => (
                    <div
                      key={item.peran}
                      className="flex flex-col sm:flex-row sm:items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3"
                    >
                      <input
                        type="text"
                        placeholder={`Nama anggota ${idx + 1}...`}
                        value={item.nama}
                        onChange={(e) => updateAnggota(idx, e.target.value)}
                        className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                      />
                      <span className="text-xs font-semibold text-teal-800 bg-teal-100/80 px-2.5 py-1 rounded-md shrink-0">
                        {item.peran}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Tujuan & Petunjuk */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  Tujuan Pembelajaran
                </h3>
                <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
                  <li>
                    Menyusun model matematika berbentuk segitiga siku-siku untuk menaksir lebar sungai dari satu sisi tepi menggunakan perbandingan trigonometri.
                  </li>
                  <li>
                    Merancang dan membuat alat ukur sudut mendatar sederhana yang presisi untuk membidik objek di seberang sungai.
                  </li>
                  <li>
                    Menyimpulkan sumber galat (selisih) pengukuran berdasarkan perbandingan data uji coba dengan simulasi GeoGebra serta memperbaiki desain alat atau cara kerjamu.
                  </li>
                </ul>
              </section>

              <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                  Petunjuk Umum & Bahan Alat
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-5">
                  <li>Kerjakan setiap tahapan LKPD Online ini secara berurutan bersama tim sesuai peran masing-masing.</li>
                  <li>Selama pengujian di area simulasi tengah kelas, <strong>dilarang melewati garis batas tepi sungai</strong>.</li>
                  <li>Unggah foto hasil sketsa kertas dan purwarupa alat dengan pencahayaan yang jelas.</li>
                </ul>
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900">
                  <strong>Alat & Bahan:</strong> Kardus 20×20 cm (1), Busur derajat 180° (1), Sedotan plastik lurus (1), Jarum pentul (1) & potongan penghapus karet kecil (1), penggaris, spidol, selotip/lem kertas, meteran, HP/laptop.
                </div>
              </section>
            </div>

            {/* Kartu Tantangan */}
            <section className="bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100/60 border border-amber-300 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <span className="bg-amber-600 text-white text-xs font-bold px-2.5 py-1 rounded-md">
                  KARTU TANTANGAN
                </span>
                <h3 className="font-bold text-amber-950 text-base">Cerita Masalah</h3>
              </div>
              <p className="text-sm text-slate-800 leading-relaxed">
                Banjir bandang memutus jembatan utama penghubung antar-dusun sehingga timmu diminta segera menentukan lebar sungai untuk membangun jembatan darurat. Arus sungai sangat deras dan tidak ada perahu, sehingga pengukuran langsung menyeberangi sungai sangat berbahaya. Timmu hanya boleh berdiri di satu sisi tepi sungai dengan peralatan sederhana. <strong>Rancanglah cara dan alat ukur sudut mendatar untuk menaksir lebar sungai tersebut seakurat mungkin!</strong>
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="bg-white/90 rounded-xl p-4 border border-amber-200 space-y-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-800">
                    Kriteria Keberhasilan
                  </h4>
                  <ul className="text-xs text-slate-700 space-y-1.5">
                    <li>
                      <strong>K1 (Ketepatan Taksiran):</strong> Rata-rata taksiran lebar sungai memiliki persentase galat <strong>≤ 5%</strong> terhadap lebar sebenarnya.
                    </li>
                    <li>
                      <strong>K2 (Konsistensi 3 Pengujian):</strong> Data sudut konsisten pada 3 titik (100 cm, 150 cm, 200 cm) dan tervalidasi GeoGebra.
                    </li>
                    <li>
                      <strong>K3 (Kestabilan Alat):</strong> Poros putar sedotan tepat di titik pusat busur 180° tanpa menggeser garis dasar 0°.
                    </li>
                  </ul>
                </div>

                <div className="bg-white/90 rounded-xl p-4 border border-amber-200 space-y-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-rose-800">
                    Batasan Proyek
                  </h4>
                  <ul className="text-xs text-slate-700 space-y-1.5">
                    <li>
                      <strong>Bahan:</strong> Hanya menggunakan alat & bahan sederhana yang tersedia di meja tim.
                    </li>
                    <li>
                      <strong>Ukuran:</strong> Alas alat maksimal <strong>20 cm × 20 cm</strong>, dan lintasan tepi sungai maksimal <strong>200 cm</strong>.
                    </li>
                    <li>
                      <strong>Waktu:</strong> Perancangan & pembuatan maks. <strong>25 menit</strong> (Plan 10 + Create 15), pengujian maks. <strong>4 menit</strong>/tim.
                    </li>
                  </ul>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 1: TES DIAGNOSTIK */}
        {activeTab === 'diagnostik' && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Cek Kesiapan Awal — Tes Diagnostik
              </h2>
              <p className="text-xs text-slate-500">
                Kerjakan 3 soal pemanasan ini bersama tim sebelum merancang solusi.
              </p>
            </div>

            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <p className="text-sm font-semibold text-slate-800">
                  1. Pada segitiga siku-siku ABC dengan siku-siku di B, jika sudut lancip θ berada di titik A, tuliskan sisi mana yang menjadi sisi depan dan sisi samping dari sudut θ!
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Sisi Depan</label>
                    <input
                      type="text"
                      placeholder="Contoh: Sisi BC"
                      value={data.diagnostik.q1Depan}
                      onChange={(e) => updateSection('diagnostik', 'q1Depan', e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Sisi Samping</label>
                    <input
                      type="text"
                      placeholder="Contoh: Sisi AB"
                      value={data.diagnostik.q1Samping}
                      onChange={(e) => updateSection('diagnostik', 'q1Samping', e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="text-sm font-semibold text-slate-800">
                  2. Pada sebuah segitiga siku-siku, diketahui panjang sisi di samping sudut 45° adalah 4 meter. Jika tan 45° = 1, berapakah panjang sisi di depan sudut 45°?
                </p>
                <div className="flex items-center gap-2 max-w-xs">
                  <input
                    type="number"
                    placeholder="Jawaban..."
                    value={data.diagnostik.q2Panjang}
                    onChange={(e) => updateSection('diagnostik', 'q2Panjang', e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                  <span className="text-sm font-semibold text-slate-600">Meter</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="text-sm font-semibold text-slate-800">
                  3. Saat menggunakan busur derajat 180°, garis acuan 0° diletakkan lurus sejajar tepi meja. Jika jarum penunjuk berhenti tepat di tengah antara angka 50° dan 60° pada skala yang dimulai dari 0°, berapakah besar sudut yang terbaca?
                </p>
                <div className="flex items-center gap-2 max-w-xs">
                  <input
                    type="number"
                    placeholder="Jawaban..."
                    value={data.diagnostik.q3Sudut}
                    onChange={(e) => updateSection('diagnostik', 'q3Sudut', e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                  <span className="text-sm font-semibold text-slate-600">Derajat (°)</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: ASK */}
        {activeTab === 'ask' && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Tahap 1</span>
              <h2 className="text-lg font-bold text-slate-900">Ask — Memahami Masalah</h2>
              <p className="text-xs text-slate-500">
                Diskusikan kasus pada Kartu Tantangan bersama timmu, lalu jawab pertanyaan berikut!
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  1. Apa masalah utama yang harus dipecahkan oleh timmu?
                </label>
                <textarea
                  rows={3}
                  value={data.ask.masalahUtama}
                  onChange={(e) => updateSection('ask', 'masalahUtama', e.target.value)}
                  placeholder="Tuliskan hasil diskusi tim..."
                  className="w-full border border-slate-300 rounded-xl p-3 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  2. Mengapa timmu tidak diperbolehkan mengukur lebar sungai secara langsung dengan membentangkan meteran ke seberang?
                </label>
                <textarea
                  rows={3}
                  value={data.ask.alasanTidakLangsung}
                  onChange={(e) => updateSection('ask', 'alasanTidakLangsung', e.target.value)}
                  placeholder="Tuliskan alasan keselamatan dan kondisi lapangan..."
                  className="w-full border border-slate-300 rounded-xl p-3 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  3. Besaran/ukuran apa saja yang masih mungkin diukur secara langsung di sisi tepi sungai tempatmu berdiri?
                </label>
                <textarea
                  rows={3}
                  value={data.ask.besaranDiukur}
                  onChange={(e) => updateSection('ask', 'besaranDiukur', e.target.value)}
                  placeholder="Sebutkan besaran panjang dan sudut yang dapat diukur dari satu tepi..."
                  className="w-full border border-slate-300 rounded-xl p-3 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: IMAGINE */}
        {activeTab === 'imagine' && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Tahap 2</span>
              <h2 className="text-lg font-bold text-slate-900">Imagine — Dua Ide & Pemodelan Matematika</h2>
              <p className="text-xs text-slate-500">
                Pikirkan dua ide alternatif cara mengukur lebar sungai dari satu tepi tanpa menyeberang, lalu gambarkan model matematikanya!
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                <h3 className="font-bold text-sm text-slate-900">
                  Ide 1 (Menggunakan satu titik pengamatan)
                </h3>
                <p className="text-xs text-slate-600">
                  Bagaimana cara membentuk sebuah segitiga siku-siku dari satu titik di tepi sungai menuju satu patok di seberang sungai? Tuliskan kelebihan dan kelemahannya!
                </p>
                <textarea
                  rows={4}
                  value={data.imagine.ide1}
                  onChange={(e) => updateSection('imagine', 'ide1', e.target.value)}
                  placeholder="Jelaskan cara kerja, kelebihan, dan kelemahan Ide 1..."
                  className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm"
                />
              </div>

              <div className="bg-teal-50/50 p-4 rounded-xl border border-teal-200 space-y-2">
                <h3 className="font-bold text-sm text-teal-950">
                  Ide 2 (Menggunakan 3 titik pengamatan bertingkat – Titik A, D, E)
                </h3>
                <p className="text-xs text-slate-600">
                  Bagaimana jika pengamatan dilakukan dari 3 titik berbeda di sepanjang tepi sungai menuju patok seberang yang sama? Mengapa cara ini lebih baik untuk mengecek ketelitian hasil ukur?
                </p>
                <textarea
                  rows={4}
                  value={data.imagine.ide2}
                  onChange={(e) => updateSection('imagine', 'ide2', e.target.value)}
                  placeholder="Jelaskan cara kerja 3 titik bertingkat dan keunggulannya..."
                  className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm"
                />
              </div>
            </div>

            <ImageUploader
              label="Sketsa Pemodelan Matematika (Unggah Foto Sketsa Kertas)"
              hint="Berdasarkan Ide 2, gambarkan sketsa situasi sungai memuat 3 segitiga siku-siku bertingkat ΔABC, ΔDBC, ΔEBC dengan label Titik B (90°), Titik C (patok seberang), jarak pangkal x₁, x₂, x₃, sudut bidik θ₁, θ₂, θ₃, dan lebar sungai (L)."
              value={data.imagine.fotoSketsa}
              onChange={(val) => updateSection('imagine', 'fotoSketsa', val)}
            />

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <h3 className="font-bold text-sm text-slate-900">Pemilihan Konsep Trigonometri</h3>
              <p className="text-xs text-slate-600">
                Perbandingan trigonometri apa yang menghubungkan sisi di depan sudut bidik (L) dan sisi di samping sudut bidik (x)? Tuliskan rumus akhir untuk menghitung lebar sungai L!
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Perbandingan yang Dipilih
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Tangen (tan θ = depan / samping)"
                    value={data.imagine.perbandinganTrig}
                    onChange={(e) => updateSection('imagine', 'perbandinganTrig', e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Rumus Lebar Sungai (L)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: L = x · tan θ"
                    value={data.imagine.rumusL}
                    onChange={(e) => updateSection('imagine', 'rumusL', e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* TAB 4: PLAN */}
        {activeTab === 'plan' && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Tahap 3 (Maks. 10 Menit)</span>
              <h2 className="text-lg font-bold text-slate-900">Plan — Merancang & Menghitung Prediksi</h2>
              <p className="text-xs text-slate-500">
                Buat cetak biru (blueprint) alat ukur sudut mendatar dan lakukan hitung prediksi sebelum merakit alat!
              </p>
            </div>

            <ImageUploader
              label="Gambar Desain Purwarupa Alat (Unggah Foto Desain Kertas)"
              hint="Gambarkan rancangan tampak atas alat ukur sudut mendatar lengkap dengan ukuran alas (20 cm × 20 cm), garis dasar 0°–180° busur derajat, letak jarum poros di titik pusat busur, serta posisi sedotan bidik."
              value={data.plan.fotoDesain}
              onChange={(val) => updateSection('plan', 'fotoDesain', val)}
            />

            <div className="space-y-2">
              <h3 className="font-bold text-sm text-slate-900">Tabel Spesifikasi Bahan & Komponen Alat</h3>
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100 text-slate-700 text-xs uppercase">
                    <tr>
                      <th className="px-3 py-2.5">Komponen Alat</th>
                      <th className="px-3 py-2.5">Bahan Pilihan Tim</th>
                      <th className="px-3 py-2.5">Ukuran / Spesifikasi Teknis</th>
                      <th className="px-3 py-2.5">Fungsi dalam Pengukuran</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {data.plan.spesifikasi.map((row, idx) => (
                      <tr key={row.komponen}>
                        <td className="px-3 py-2 font-semibold text-slate-800 whitespace-nowrap">
                          {row.komponen}
                        </td>
                        <td className="px-2 py-2">
                          <input
                            type="text"
                            value={row.bahan}
                            onChange={(e) => updateSpec(idx, 'bahan', e.target.value)}
                            placeholder="Bahan..."
                            className="w-full border border-slate-300 rounded px-2 py-1 text-xs"
                          />
                        </td>
                        <td className="px-2 py-2">
                          <input
                            type="text"
                            value={row.ukuran}
                            onChange={(e) => updateSpec(idx, 'ukuran', e.target.value)}
                            placeholder="Ukuran..."
                            className="w-full border border-slate-300 rounded px-2 py-1 text-xs"
                          />
                        </td>
                        <td className="px-2 py-2">
                          <input
                            type="text"
                            value={row.fungsi}
                            onChange={(e) => updateSpec(idx, 'fungsi', e.target.value)}
                            placeholder="Fungsi..."
                            className="w-full border border-slate-300 rounded px-2 py-1 text-xs"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 space-y-3">
              <h3 className="font-bold text-sm text-amber-950">
                Titik Hitung Prediksi (Sebelum Create)
              </h3>
              <p className="text-xs text-slate-700">
                Timmu akan menguji alat pada 3 jarak garis pangkal di tepi sungai, yaitu <strong>x₁ = 100 cm, x₂ = 150 cm, x₃ = 200 cm</strong>.
                <br />
                <strong>Simulasi Hitungan Awal:</strong> Jika pada jarak <strong>x₂ = 150 cm</strong> alatmu nantinya membaca sudut bidik <strong>θ = 45°</strong>, berapakah prediksi lebar sungai L yang akan diperoleh? Tuliskan langkah perhitungannya!
              </p>
              <textarea
                rows={3}
                value={data.plan.prediksiLangkah}
                onChange={(e) => updateSection('plan', 'prediksiLangkah', e.target.value)}
                placeholder="Tuliskan langkah perhitungan: L = x2 · tan 45° = ..."
                className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm"
              />
              <div className="flex items-center gap-2 max-w-xs">
                <span className="text-xs font-semibold text-slate-700">Prediksi L =</span>
                <input
                  type="number"
                  value={data.plan.prediksiHasil}
                  onChange={(e) => updateSection('plan', 'prediksiHasil', e.target.value)}
                  placeholder="Hasil..."
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                />
                <span className="text-xs font-semibold text-slate-700">cm</span>
              </div>
            </div>
          </section>
        )}

        {/* TAB 5: CREATE */}
        {activeTab === 'create' && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Tahap 4 (Maks. 15 Menit)</span>
              <h2 className="text-lg font-bold text-slate-900">Create — Membuat & Mengecek Kelayakan Alat</h2>
              <p className="text-xs text-slate-500">
                Rakit purwarupa alat ukur sudut mendatar sesuai desain pada tahap Plan, lalu lakukan pemeriksaan kualitas sebelum menuju area simulasi.
              </p>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-100 text-slate-700 text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3">Kriteria Kelayakan Alat</th>
                    <th className="px-4 py-3 text-center w-28">Layak</th>
                    <th className="px-4 py-3 text-center w-28">Tidak Layak</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {[
                    'Alas kardus rata, kaku, dan tidak melengkung saat dipegang mendatar.',
                    'Garis dasar 0°–180° pada busur sudah sejajar lurus dengan garis acuan tepi alas.',
                    'Poros jarum pentul menancap tepat di titik pusat busur derajat dan ujung bawahnya aman tertutup penghapus karet.',
                    'Sedotan bidik lurus dan dapat diputar bebas ke kiri/kanan tanpa menggeser posisi busur.'
                  ].map((kriteria, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3 text-slate-800">{kriteria}</td>
                      <td className="px-4 py-3 text-center">
                        <input
                          type="radio"
                          name={`cek-${idx}`}
                          checked={data.create.checklist[idx] === 'layak'}
                          onChange={() => updateChecklist(idx, 'layak')}
                          className="w-4 h-4 accent-emerald-600 cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <input
                          type="radio"
                          name={`cek-${idx}`}
                          checked={data.create.checklist[idx] === 'tidak'}
                          onChange={() => updateChecklist(idx, 'tidak')}
                          className="w-4 h-4 accent-rose-600 cursor-pointer"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ImageUploader
              label="Dokumentasi Purwarupa Alat (Unggah Foto Produk Jadi)"
              hint="Ambil foto tampak atas dari alat ukur sudut buatan timmu dan unggah di bawah ini."
              value={data.create.fotoProduk}
              onChange={(val) => updateSection('create', 'fotoProduk', val)}
            />
          </section>
        )}

        {/* TAB 6: TEST & GEOGEBRA */}
        {activeTab === 'test' && (
          <div className="space-y-6">
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Tahap 5 (Maks. 4 Menit di Area Simulasi)</span>
                <h2 className="text-lg font-bold text-slate-900">Test — Menguji & Mencatat Data</h2>
                <p className="text-xs text-slate-500">
                  Lakukan 3 kali pembidikan dari jarak 100 cm, 150 cm, dan 200 cm menuju patok Titik C tanpa melewati garis sungai. Masukkan sudut terbaca (θ), nilai tan θ dan L<sub>ukur</sub> akan terhitung otomatis.
                </p>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-sm text-left">
                  <thead className="bg-teal-900 text-white text-xs uppercase">
                    <tr>
                      <th className="px-3 py-3">Pengujian ke</th>
                      <th className="px-3 py-3">Titik & Jarak Pangkal</th>
                      <th className="px-3 py-3">Sudut Bidik Terbaca (θ)</th>
                      <th className="px-3 py-3">Nilai tan θ</th>
                      <th className="px-3 py-3">Taksiran Lebar Sungai (L = x · tan θ)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {[
                      { no: 1, label: 'Titik A (x₁ = 100 cm)', field: 'theta1', res: row1 },
                      { no: 2, label: 'Titik D (x₂ = 150 cm)', field: 'theta2', res: row2 },
                      { no: 3, label: 'Titik E (x₃ = 200 cm)', field: 'theta3', res: row3 }
                    ].map((item) => (
                      <tr key={item.no}>
                        <td className="px-3 py-2.5 font-bold text-slate-700">{item.no}</td>
                        <td className="px-3 py-2.5 font-medium text-slate-800">{item.label}</td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-1.5 max-w-[130px]">
                            <input
                              type="number"
                              step="0.1"
                              min="1"
                              max="89"
                              placeholder="0"
                              value={data.test[item.field]}
                              onChange={(e) => updateSection('test', item.field, e.target.value)}
                              className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-teal-900"
                            />
                            <span className="font-bold text-slate-600">°</span>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 font-mono text-slate-700">
                          {item.res.tan !== null ? item.res.tan.toFixed(4) : '—'}
                        </td>
                        <td className="px-3 py-2.5 font-bold text-teal-800">
                          {item.res.L !== null ? `${item.res.L.toFixed(2)} cm` : '—'}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-teal-50 font-bold text-teal-950">
                      <td colSpan={4} className="px-3 py-3 text-right">
                        Rata-Rata Taksiran Lebar Sungai (L<sub>ukur</sub> = (L₁ + L₂ + L₃) / 3) :
                      </td>
                      <td className="px-3 py-3 text-base text-teal-900">
                        {avgL !== null ? `${avgL.toFixed(2)} cm` : '— cm'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Embedded GeoGebra */}
              <GeoGebraWidget
                theta1={data.test.theta1}
                theta2={data.test.theta2}
                theta3={data.test.theta3}
                materialId={data.test.ggbMaterialId}
                onMaterialIdChange={(id) => updateSection('test', 'ggbMaterialId', id)}
              />

              {/* Catat Hasil GeoGebra */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <h4 className="font-bold text-sm text-slate-900">
                  Hasil Lebar Sungai pada Validasi GeoGebra
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { label: 'Pengujian 1 (L_geogebra)', field: 'ggb1' },
                    { label: 'Pengujian 2 (L_geogebra)', field: 'ggb2' },
                    { label: 'Pengujian 3 (L_geogebra)', field: 'ggb3' }
                  ].map((g) => (
                    <div key={g.field}>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {g.label}
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          step="0.01"
                          placeholder="Hasil GeoGebra..."
                          value={data.test[g.field]}
                          onChange={(e) => updateSection('test', g.field, e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                        />
                        <span className="text-xs font-semibold text-slate-600">cm</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Analisis Pola Data: Bagaimana perubahan besar sudut θ saat titik pengamatan bergeser semakin jauh dari Titik B (100 cm → 150 cm → 200 cm)? Apakah hitungan manualmu sesuai dengan visualisasi GeoGebra?
                </label>
                <textarea
                  rows={3}
                  value={data.test.analisisPola}
                  onChange={(e) => updateSection('test', 'analisisPola', e.target.value)}
                  placeholder="Tuliskan hasil analisis pola sudut dan perbandingan dengan GeoGebra..."
                  className="w-full border border-slate-300 rounded-xl p-3 text-sm"
                />
              </div>
            </section>
          </div>
        )}

        {/* TAB 7: IMPROVE */}
        {activeTab === 'improve' && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Tahap 6</span>
              <h2 className="text-lg font-bold text-slate-900">Improve — Memperbaiki dengan Data</h2>
              <p className="text-xs text-slate-500">
                Masukkan lebar sungai sebenarnya (L<sub>aktual</sub>) yang diumumkan guru di tengah kelas untuk menghitung persentase galat alat timmu.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Lebar Sungai Sebenarnya (L<sub>aktual</sub>) dari Guru
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Contoh: 240"
                    value={data.improve.lAktual}
                    onChange={(e) => updateSection('improve', 'lAktual', e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm font-bold"
                  />
                  <span className="text-sm font-semibold text-slate-600">cm</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Rata-Rata Taksiran Timmu (L<sub>ukur</sub>)
                </label>
                <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold text-teal-800">
                  {avgL !== null ? `${avgL.toFixed(2)} cm` : 'Isi data sudut di tahap Test terlebih dahulu'}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Titik Pengujian Paling Akurat (Titik A, D, atau E)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Titik D (150 cm)"
                  value={data.improve.titikAkurat}
                  onChange={(e) => updateSection('improve', 'titikAkurat', e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Selisih pada Titik Paling Akurat (cm)
                </label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="Selisih dalam cm..."
                  value={data.improve.selisihTitikAkurat}
                  onChange={(e) => updateSection('improve', 'selisihTitikAkurat', e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* Box Otomatis Hasil Galat */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 bg-white">
                <p className="text-xs text-slate-500">Besar Galat Rata-Rata |L<sub>ukur</sub> - L<sub>aktual</sub>|</p>
                <p className="text-xl font-extrabold text-slate-900 mt-1">
                  {galatRata !== null ? `${galatRata.toFixed(2)} cm` : '—'}
                </p>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 bg-white">
                <p className="text-xs text-slate-500">Persentase Galat Rata-Rata</p>
                <p className="text-xl font-extrabold text-slate-900 mt-1">
                  {persenGalat !== null ? `${persenGalat.toFixed(2)}%` : '—'}
                </p>
              </div>
              <div
                className={`p-4 rounded-xl border ${
                  lulusK1 === null
                    ? 'border-slate-200 bg-slate-50'
                    : lulusK1
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-rose-300 bg-rose-50 text-rose-900'
                }`}
              >
                <p className="text-xs font-semibold">Status Kriteria K1 (≤ 5%)</p>
                <p className="text-base font-extrabold mt-1">
                  {lulusK1 === null
                    ? 'Menunggu data'
                    : lulusK1
                    ? 'MEMENUHI KRITERIA (≤ 5%)'
                    : 'BELUM MEMENUHI (> 5%)'}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Evaluasi Sumber Galat Berbasis Data: Jelaskan faktor teknis apa yang menyebabkan munculnya selisih (galat) pada titik pengujian timmu!
                </label>
                <textarea
                  rows={3}
                  value={data.improve.sumberGalat}
                  onChange={(e) => updateSection('improve', 'sumberGalat', e.target.value)}
                  placeholder="Contoh: Posisi alas kurang rata, lubang sedotan terlalu longgar, atau pembacaan skala kurang tegak lurus..."
                  className="w-full border border-slate-300 rounded-xl p-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Rencana Perbaikan Alat atau Prosedur: Tuliskan perbaikan spesifik agar persentase galat semakin kecil!
                </label>
                <textarea
                  rows={3}
                  value={data.improve.rencanaPerbaikan}
                  onChange={(e) => updateSection('improve', 'rencanaPerbaikan', e.target.value)}
                  placeholder="Tuliskan perbaikan spesifik pada alat atau cara membidik..."
                  className="w-full border border-slate-300 rounded-xl p-3 text-sm"
                />
              </div>
            </div>
          </section>
        )}

        {/* TAB 8: REFLEKSI & REKAP */}
        {activeTab === 'refleksi' && (
          <div className="space-y-6">
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Penutup</span>
                <h2 className="text-lg font-bold text-slate-900">Refleksi Kelompok</h2>
                <p className="text-xs text-slate-500">
                  Jawablah pertanyaan refleksi berikut bersama timmu sebelum mengunduh/mencetak LKPD!
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    1. Apa konsep matematika terpenting yang kamu pelajari hari ini untuk memecahkan masalah pengukuran jarak tanpa menyeberangi rintangan?
                  </label>
                  <textarea
                    rows={3}
                    value={data.refleksi.konsepPenting}
                    onChange={(e) => updateSection('refleksi', 'konsepPenting', e.target.value)}
                    placeholder="Tuliskan refleksi konsep matematika..."
                    className="w-full border border-slate-300 rounded-xl p-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    2. Tahapan mana (Ask, Imagine, Plan, Create, Test, atau Improve) yang paling menantang bagi timmu, dan bagaimana cara kalian bekerja sama menyelesaikannya?
                  </label>
                  <textarea
                    rows={3}
                    value={data.refleksi.tahapanMenantang}
                    onChange={(e) => updateSection('refleksi', 'tahapanMenantang', e.target.value)}
                    placeholder="Tuliskan pengalaman kerja sama tim..."
                    className="w-full border border-slate-300 rounded-xl p-3 text-sm"
                  />
                </div>
              </div>

              <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-sm text-teal-950">Siap Mengumpulkan Hasil LKPD?</h4>
                  <p className="text-xs text-teal-800">
                    Unduh rekap dalam format teks (.txt) atau simpan sebagai PDF melalui tombol Cetak.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadTxt}
                    className="inline-flex items-center gap-1.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold px-4 py-2.5 rounded-lg"
                  >
                    <Download className="w-4 h-4" /> Unduh Rekap (.txt)
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-bold px-4 py-2.5 rounded-lg"
                  >
                    <Printer className="w-4 h-4" /> Simpan PDF
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
