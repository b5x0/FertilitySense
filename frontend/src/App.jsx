import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Users, 
  FileText, 
  Settings, 
  PlusCircle, 
  ChevronRight, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  Calendar,
  Baby,
  Dna,
  Thermometer,
  Microscope,
  Menu,
  X
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

/**
 * --- MOCK DATA & SERVICES ---
 * Simulating services/api.js
 */

const MOCK_CLINIC_DATA = [
  { id: 1, age: 32, success: true, risk_multiples: false, bmi: 22 },
  { id: 2, age: 36, success: true, risk_multiples: true, bmi: 28 },
  { id: 3, age: 41, success: false, risk_multiples: false, bmi: 24 },
  { id: 4, age: 29, success: true, risk_multiples: false, bmi: 21 },
  { id: 5, age: 39, success: false, risk_multiples: false, bmi: 30 },
  { id: 6, age: 35, success: true, risk_multiples: true, bmi: 26 },
  // ... implicitly more data represented in aggregates below
];

const AGE_SUCCESS_DATA = [
  { name: '<35', rate: 48, patients: 120 },
  { name: '35-37', rate: 36, patients: 85 },
  { name: '38-40', rate: 24, patients: 60 },
  { name: '>40', rate: 12, patients: 40 },
];

const RISK_DISTRIBUTION_DATA = [
  { name: 'Normal Risk', value: 85, color: '#0d9488' }, // Teal-600
  { name: 'High Risk (Multiples)', value: 10, color: '#f59e0b' }, // Amber-500
  { name: 'High Risk (OHSS)', value: 5, color: '#f43f5e' }, // Rose-500
];

const fetchPatientHistory = () => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(MOCK_CLINIC_DATA), 500);
  });
};

const predictOutcome = async (data) => {
  try {
    const response = await fetch("http://127.0.0.1:8000/predict", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error("Network response was not ok");
    }

    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    // Fallback if backend is down (Optional hackathon safety net)
    return {
      viability: 0,
      risks: [{ id: "err", label: "Backend Connection Error", severity: "danger" }]
    };
  }
};

/**
 * --- COMPONENTS ---
 */

// 1. Sidebar Navigation
const Sidebar = ({ currentView, setView, mobileOpen, setMobileOpen }) => {
  const navItems = [
    { id: 'dashboard', label: 'Clinic Dashboard', icon: Activity },
    { id: 'assessment', label: 'New Assessment', icon: PlusCircle },
    { id: 'records', label: 'Patient Records', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 z-20 bg-slate-900/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 z-30 h-full w-64 bg-slate-900 text-slate-50 transition-transform duration-200 ease-in-out lg:translate-x-0
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center h-16 px-6 bg-slate-950">
          <Dna className="w-8 h-8 text-teal-500 mr-3" />
          <span className="text-xl font-semibold tracking-tight">FertilitySense</span>
        </div>

        <nav className="p-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setView(item.id);
                setMobileOpen(false);
              }}
              className={`
                w-full flex items-center px-4 py-3 rounded-lg transition-colors text-sm font-medium
                ${currentView === item.id 
                  ? 'bg-teal-600 text-white shadow-lg shadow-teal-900/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
              `}
            >
              <item.icon className="w-5 h-5 mr-3" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-slate-800">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-400 font-bold text-xs">
              DR
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-white">Dr. Sarah Chen</p>
              <p className="text-xs text-slate-500">Reproductive Endocrinologist</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

// 2. Metrics Card
const StatCard = ({ title, value, subtext, icon: Icon, trend }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900 mt-2">{value}</h3>
      </div>
      <div className="p-2 bg-teal-50 rounded-lg">
        <Icon className="w-5 h-5 text-teal-600" />
      </div>
    </div>
    {subtext && (
      <div className="mt-4 flex items-center text-sm">
        {trend === 'up' ? (
          <TrendingUp className="w-4 h-4 text-teal-600 mr-1" />
        ) : (
          <span className="w-4 h-4 mr-1 block" />
        )}
        <span className={trend === 'up' ? "text-teal-600 font-medium" : "text-slate-500"}>
          {subtext}
        </span>
      </div>
    )}
  </div>
);

// 3. Clinic Dashboard View
const DashboardView = () => {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Clinic Overview</h1>
          <p className="text-slate-500 mt-1">Real-time statistics and historical performance.</p>
        </div>
        <button className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
          Export Report
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Active Patients" 
          value="1,248" 
          subtext="+12% from last month" 
          trend="up"
          icon={Users} 
        />
        <StatCard 
          title="Avg. Clinical Pregnancy Rate" 
          value="42.3%" 
          subtext="Above national average (38%)" 
          trend="up"
          icon={Activity} 
        />
        <StatCard 
          title="Avg. Maternal Age" 
          value="35.4" 
          subtext="Years" 
          icon={Calendar} 
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Success Rate Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Success Rate by Age Group</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={AGE_SUCCESS_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickFormatter={(val) => `${val}%`}
                />
                <Tooltip 
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar 
                  dataKey="rate" 
                  fill="#0d9488" 
                  radius={[4, 4, 0, 0]} 
                  barSize={40}
                  name="Success Rate (%)"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Distribution Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Patient Risk Profile Distribution</h3>
          <div className="h-72 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={RISK_DISTRIBUTION_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {RISK_DISTRIBUTION_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend 
                  verticalAlign="bottom" 
                  height={36} 
                  iconType="circle"
                  formatter={(value, entry) => <span className="text-slate-600 ml-2">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

// 4. Assessment Tool View
const AssessmentView = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [formData, setFormData] = useState({
    age: '',
    bmi: '',
    duration: '',
    amh: '',
    fsh: '',
    maleFactor: 'no',
    spermConc: '',
    protocol: 'antagonist',
    transferType: 'frozen'
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const prediction = await predictOutcome(formData);
      setResult(prediction);
    } catch (error) {
      console.error("Prediction failed", error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setResult(null);
    setFormData({
      age: '',
      bmi: '',
      duration: '',
      amh: '',
      fsh: '',
      maleFactor: 'no',
      spermConc: '',
      protocol: 'antagonist',
      transferType: 'frozen'
    });
  };

  return (
    <div className="max-w-5xl mx-auto animate-in fade-in duration-500 pb-12">
       <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">New Clinical Assessment</h1>
          <p className="text-slate-500 mt-1">Input patient biomarkers to run the AI viability prediction model.</p>
        </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Input Form Column */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            
            {/* Section 1: Demographics */}
            <div className="p-6 border-b border-slate-100">
              <div className="flex items-center mb-4">
                <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm mr-3">1</div>
                <h3 className="text-lg font-semibold text-slate-800">Demographics</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Maternal Age</label>
                  <input 
                    type="number" 
                    name="age" 
                    required 
                    min="18" 
                    max="55"
                    value={formData.age}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
                    placeholder="e.g. 34"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">BMI</label>
                  <input 
                    type="number" 
                    name="bmi" 
                    required
                    value={formData.bmi}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
                    placeholder="e.g. 24.5"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Infertility (Months)</label>
                  <input 
                    type="number" 
                    name="duration" 
                    required
                    value={formData.duration}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
                    placeholder="e.g. 24"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Biomarkers */}
            <div className="p-6 border-b border-slate-100">
              <div className="flex items-center mb-4">
                <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm mr-3">2</div>
                <h3 className="text-lg font-semibold text-slate-800">Biomarkers</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">AMH Level (ng/mL)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    name="amh" 
                    required
                    value={formData.amh}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">FSH Level (IU/L)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    name="fsh" 
                    required
                    value={formData.fsh}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Male Factor?</label>
                  <select 
                    name="maleFactor"
                    value={formData.maleFactor}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 3: Cycle Plan */}
            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center mb-4">
                <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm mr-3">3</div>
                <h3 className="text-lg font-semibold text-slate-800">Cycle Configuration</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Protocol Type</label>
                  <select 
                    name="protocol"
                    value={formData.protocol}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
                  >
                    <option value="antagonist">GnRH Antagonist</option>
                    <option value="agonist">GnRH Agonist (Long)</option>
                    <option value="flare">Flare</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Transfer Strategy</label>
                  <div className="flex space-x-4 mt-1">
                    <label className="flex items-center">
                      <input 
                        type="radio" 
                        name="transferType" 
                        value="fresh"
                        checked={formData.transferType === 'fresh'}
                        onChange={handleInputChange}
                        className="text-teal-600 focus:ring-teal-500"
                      />
                      <span className="ml-2 text-sm text-slate-700">Fresh</span>
                    </label>
                    <label className="flex items-center">
                      <input 
                        type="radio" 
                        name="transferType" 
                        value="frozen"
                        checked={formData.transferType === 'frozen'}
                        onChange={handleInputChange}
                        className="text-teal-600 focus:ring-teal-500"
                      />
                      <span className="ml-2 text-sm text-slate-700">Frozen (FET)</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 flex justify-end items-center">
               <button 
                type="button" 
                onClick={resetForm}
                className="mr-4 text-sm text-slate-500 hover:text-slate-800 font-medium"
               >
                 Reset
               </button>
               <button 
                type="submit" 
                disabled={loading}
                className={`
                  flex items-center px-6 py-2.5 bg-teal-600 text-white rounded-lg font-medium shadow-sm hover:bg-teal-700 focus:ring-4 focus:ring-teal-500/20 transition-all
                  ${loading ? 'opacity-70 cursor-not-allowed' : ''}
                `}
               >
                 {loading ? (
                   <>
                     <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                     Running Analysis...
                   </>
                 ) : (
                   <>
                     <Microscope className="w-4 h-4 mr-2" />
                     Run AI Prediction
                   </>
                 )}
               </button>
            </div>
          </form>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-1">
          {result ? (
             <div className="bg-white rounded-xl shadow-lg border border-teal-100 overflow-hidden animate-in zoom-in duration-300">
               <div className="bg-teal-600 p-6 text-center text-white">
                 <h3 className="text-lg font-medium opacity-90">Predicted Success Rate</h3>
                 <div className="text-5xl font-bold mt-2 mb-1">{result.viability}%</div>
                 <div className="text-sm opacity-75">Live Birth Probability</div>
               </div>
               
               <div className="p-6">
                 <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Risk Factors</h4>
                 
                 {result.risks.length > 0 ? (
                   <div className="space-y-3">
                     {result.risks.map((risk) => (
                       <div key={risk.id} className={`
                         flex items-center p-3 rounded-lg border
                         ${risk.severity === 'danger' ? 'bg-rose-50 border-rose-100 text-rose-700' : 'bg-amber-50 border-amber-100 text-amber-700'}
                       `}>
                         <AlertTriangle className="w-5 h-5 mr-3 flex-shrink-0" />
                         <span className="text-sm font-medium">{risk.label}</span>
                       </div>
                     ))}
                   </div>
                 ) : (
                   <div className="flex items-center p-3 rounded-lg bg-teal-50 border border-teal-100 text-teal-700">
                     <CheckCircle2 className="w-5 h-5 mr-3" />
                     <span className="text-sm font-medium">No elevated risks detected.</span>
                   </div>
                 )}

                 <div className="mt-6 pt-6 border-t border-slate-100">
                   <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">AI Recommendation</h4>
                   <p className="text-sm text-slate-600 leading-relaxed">
                     Based on the maternal age of {formData.age} and AMH levels, the {formData.protocol} protocol shows optimal potential. 
                     {result.viability < 40 ? ' Consider counseling patient on success probability.' : ' Prognosis is favorable.'}
                   </p>
                 </div>
                 
                 <button className="w-full mt-6 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                   Save Assessment to Record
                 </button>
               </div>
             </div>
          ) : (
            <div className="h-full min-h-[300px] flex flex-col items-center justify-center p-8 bg-slate-50 rounded-xl border border-dashed border-slate-300 text-slate-400">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                <Activity className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-center text-sm">Fill out the clinical form and run the model to see the risk report.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

// 5. Placeholder Views
const PlaceholderView = ({ title }) => (
  <div className="flex flex-col items-center justify-center h-[60vh] text-slate-400">
    <FileText className="w-16 h-16 mb-4 opacity-50" />
    <h2 className="text-xl font-semibold text-slate-600">{title}</h2>
    <p>Module under development.</p>
  </div>
);

/**
 * --- MAIN LAYOUT APP ---
 */
export default function App() {
  const [currentView, setView] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  // Render the active view
  const renderContent = () => {
    switch(currentView) {
      case 'dashboard': return <DashboardView />;
      case 'assessment': return <AssessmentView />;
      case 'records': return <PlaceholderView title="Patient Records" />;
      case 'settings': return <PlaceholderView title="Settings" />;
      default: return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-teal-100">
      
      {/* Sidebar Component */}
      <Sidebar 
        currentView={currentView} 
        setView={setView} 
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main Content Area */}
      <div className="lg:pl-64 flex flex-col min-h-screen transition-all duration-200">
        
        {/* Mobile Header */}
        <header className="sticky top-0 z-10 lg:hidden bg-slate-900 text-white p-4 flex items-center justify-between shadow-md">
          <div className="flex items-center">
            <Dna className="w-6 h-6 text-teal-500 mr-2" />
            <span className="font-semibold">FertilitySense</span>
          </div>
          <button onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
      
    </div>
  );
}