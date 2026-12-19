import React, { useState, useEffect, useCallback } from "react";
import { Calendar, Download, ChevronDown } from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/reports`;

const TABS = [
  "Executive Summary",
  "Visitor Analytics",
  "Revenue & Finance",
  "Woreda Breakdown",
  "Export Archive",
];

const RANGE_OPTIONS = ["Last 12 Months", "Last 6 Months", "Year to Date"];

const SEED_DATA = {
  "Last 12 Months": {
    summary: {
      annualArrivals: "48,920",
      grossRevenue: "ETB 18.6M",
      avgStayDuration: "3.4 Days",
      visitorSatisfaction: "4.8 / 5.0",
    },
    woredaArrivals: [
      { woreda: "Dessie", arrivals: 3600 },
      { woreda: "Tehuledere", arrivals: 2750 },
      { woreda: "Ambasel", arrivals: 2350 },
      { woreda: "Sayint", arrivals: 2100 },
      { woreda: "Kombolcha", arrivals: 1850 },
      { woreda: "Kalu", arrivals: 1350 },
      { woreda: "Kutaber", arrivals: 1050 },
      { woreda: "Tenta", arrivals: 750 },
    ],
    revenueByCategory: [
      { label: "Eco & Nature", percent: 38, color: "#0B5D51" },
      { label: "Religious Heritage", percent: 29, color: "#0D9488" },
      { label: "Lodges & Hotels", percent: 21, color: "#283655" },
      { label: "Cultural Tours", percent: 12, color: "#B89B5E" },
    ],
  },
  "Last 6 Months": {
    summary: {
      annualArrivals: "26,410",
      grossRevenue: "ETB 10.2M",
      avgStayDuration: "3.2 Days",
      visitorSatisfaction: "4.8 / 5.0",
    },
    woredaArrivals: [
      { woreda: "Dessie", arrivals: 2100 },
      { woreda: "Tehuledere", arrivals: 1620 },
      { woreda: "Ambasel", arrivals: 1410 },
      { woreda: "Sayint", arrivals: 1180 },
      { woreda: "Kombolcha", arrivals: 1040 },
      { woreda: "Kalu", arrivals: 780 },
      { woreda: "Kutaber", arrivals: 610 },
      { woreda: "Tenta", arrivals: 440 },
    ],
    revenueByCategory: [
      { label: "Eco & Nature", percent: 36, color: "#0B5D51" },
      { label: "Religious Heritage", percent: 31, color: "#0D9488" },
      { label: "Lodges & Hotels", percent: 21, color: "#283655" },
      { label: "Cultural Tours", percent: 12, color: "#B89B5E" },
    ],
  },
  "Year to Date": {
    summary: {
      annualArrivals: "41,380",
      grossRevenue: "ETB 15.9M",
      avgStayDuration: "3.5 Days",
      visitorSatisfaction: "4.9 / 5.0",
    },
    woredaArrivals: [
      { woreda: "Dessie", arrivals: 3150 },
      { woreda: "Tehuledere", arrivals: 2420 },
      { woreda: "Ambasel", arrivals: 2050 },
      { woreda: "Sayint", arrivals: 1840 },
      { woreda: "Kombolcha", arrivals: 1600 },
      { woreda: "Kalu", arrivals: 1180 },
      { woreda: "Kutaber", arrivals: 910 },
      { woreda: "Tenta", arrivals: 650 },
    ],
    revenueByCategory: [
      { label: "Eco & Nature", percent: 39, color: "#0B5D51" },
      { label: "Religious Heritage", percent: 28, color: "#0D9488" },
      { label: "Lodges & Hotels", percent: 21, color: "#283655" },
      { label: "Cultural Tours", percent: 12, color: "#B89B5E" },
    ],
  },
};

const SEED_OFFICIAL_REPORTS = [
  {
    _id: "rep-1",
    reportName: "Q4 Tourism Performance Report",
    period: "Q4 2022 - Dec 2022",
    generatedBy: "Abebe Kebede",
    format: "PDF",
  },
  {
    _id: "rep-2",
    reportName: "Lake Hayq Annual Visitor Audit",
    period: "Jan 2022 - Mar 2022",
    generatedBy: "Abebe Kebede",
    format: "PDF",
  },
  {
    _id: "rep-3",
    reportName: "Woreda Hospitality Revenue Summary",
    period: "Q4 2021 - Sep 2021",
    generatedBy: "Abebe Kebede",
    format: "PDF",
  },
];

const RevenueDonutChart = ({ categories }) => {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercent = 0;

  return (
    <svg viewBox="0 0 160 160" className="w-36 h-36 shrink-0 -rotate-90">
      {categories.map((cat) => {
        const strokeDasharray = `${(cat.percent / 100) * circumference} ${circumference}`;
        const strokeDashoffset = -((cumulativePercent / 100) * circumference);
        cumulativePercent += cat.percent;

        return (
          <circle
            key={cat.label}
            cx="80"
            cy="80"
            r={radius}
            fill="transparent"
            stroke={cat.color}
            strokeWidth="26"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
          />
        );
      })}
    </svg>
  );
};

const Reports = () => {
  const [activeTab, setActiveTab] = useState("Executive Summary");
  const [selectedRange, setSelectedRange] = useState("Last 12 Months");
  const [analytics, setAnalytics] = useState(SEED_DATA["Last 12 Months"]);
  const [officialReports, setOfficialReports] = useState(SEED_OFFICIAL_REPORTS);
  const [usingSeedData, setUsingSeedData] = useState(true);

  const fetchReports = useCallback(async () => {
    const fallback = SEED_DATA[selectedRange] || SEED_DATA["Last 12 Months"];
    setAnalytics(fallback);

    try {
      const params = new URLSearchParams({ range: selectedRange });
      const res = await fetch(`${API_URL}?${params.toString()}`);
      if (!res.ok) return;
      const data = await res.json();

      if (data.summary && Array.isArray(data.woredaArrivals)) {
        setAnalytics({
          summary: data.summary,
          woredaArrivals: data.woredaArrivals,
          revenueByCategory: data.revenueByCategory || fallback.revenueByCategory,
        });
      }
      if (Array.isArray(data.officialReports) && data.officialReports.length > 0) {
        setOfficialReports(data.officialReports);
        setUsingSeedData(false);
      }
    } catch {
      // Keep SEED_DATA displayed when backend is offline
    }
  }, [selectedRange]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleDownloadReport = (report) => {
    const content = [
      "SOUTH WOLLO TOURISM MANAGEMENT SYSTEM (TMSFSW)",
      `Official Report: ${report.reportName}`,
      `Period: ${report.period}`,
      `Generated By: ${report.generatedBy}`,
      `Format: ${report.format}`,
      "",
      `Annual Arrivals: ${analytics.summary.annualArrivals}`,
      `Gross Revenue: ${analytics.summary.grossRevenue}`,
      `Avg. Stay Duration: ${analytics.summary.avgStayDuration}`,
      `Visitor Satisfaction: ${analytics.summary.visitorSatisfaction}`,
    ].join("\n");

    const blob = new Blob([content], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${report.reportName.toLowerCase().replace(/\s+/g, "-")}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = async () => {
    const newReport = {
      _id: `rep-${Date.now()}`,
      reportName: `${activeTab} - ${selectedRange}`,
      period: selectedRange,
      generatedBy: "Abebe Kebede",
      format: "PDF",
    };

    handleDownloadReport(newReport);

    if (usingSeedData) {
      setOfficialReports((prev) => [newReport, ...prev]);
      return;
    }

    try {
      await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newReport),
      });
      fetchReports();
    } catch {
      setOfficialReports((prev) => [newReport, ...prev]);
    }
  };

  const showCharts =
    activeTab === "Executive Summary" ||
    activeTab === "Visitor Analytics" ||
    activeTab === "Revenue & Finance" ||
    activeTab === "Woreda Breakdown";

  return (
    <div className="p-6 bg-[#F4F6F9] min-h-screen text-slate-800">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Analyze visitor statistics, tourism revenue by woreda, seasonal demand, and export official reports.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="relative">
            <Calendar
              size={13}
              className="absolute left-3 top-2.5 text-slate-500 pointer-events-none"
            />
            <select
              aria-label="Select report period"
              value={selectedRange}
              onChange={(e) => setSelectedRange(e.target.value)}
              className="appearance-none bg-white border border-slate-200 rounded-md pl-8 pr-8 py-2 text-xs font-medium text-slate-700 shadow-2xs focus:outline-none focus:border-[#0D9488]"
            >
              {RANGE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <ChevronDown
              size={13}
              className="absolute right-2.5 top-2.5 text-slate-400 pointer-events-none"
            />
          </div>

          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-semibold px-3.5 py-2 rounded-md shadow-xs"
          >
            <Download size={13} />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Report Section Tabs */}
      <div className="flex items-center gap-6 border-b border-slate-200 mb-5 overflow-x-auto text-xs">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`pb-2.5 font-medium whitespace-nowrap border-b-2 transition-colors ${
              activeTab === tab
                ? "border-[#0D9488] text-[#0D9488]"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <div className="bg-white rounded-lg border border-slate-200/80 p-4">
          <p className="text-[11px] text-slate-500 mb-1">Annual Arrivals</p>
          <p className="text-xl font-bold text-slate-900">
            {analytics.summary.annualArrivals}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200/80 p-4">
          <p className="text-[11px] text-slate-500 mb-1">Gross Revenue</p>
          <p className="text-xl font-bold text-slate-900">
            {analytics.summary.grossRevenue}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200/80 p-4">
          <p className="text-[11px] text-slate-500 mb-1">Avg. Stay Duration</p>
          <p className="text-xl font-bold text-slate-900">
            {analytics.summary.avgStayDuration}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200/80 p-4">
          <p className="text-[11px] text-slate-500 mb-1">Visitor Satisfaction</p>
          <p className="text-xl font-bold text-slate-900">
            {analytics.summary.visitorSatisfaction}
          </p>
        </div>
      </div>

      {/* Middle Charts Row: Visitor Arrivals by Woreda + Revenue by Category */}
      {showCharts && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">
          {/* Bar Chart: Visitor Arrivals by Woreda */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs">
            <h2 className="text-xs font-bold text-slate-900 mb-4">
              Visitor Arrivals by Woreda
            </h2>

            <div className="flex gap-3">
              {/* Y-Axis Labels */}
              <div className="h-40 flex flex-col justify-between text-[10px] text-slate-400 text-right pr-1 select-none">
                <span>4,000</span>
                <span>3,000</span>
                <span>2,000</span>
                <span>1,000</span>
                <span>0</span>
              </div>

              {/* Plot Area */}
              <div className="flex-1">
                <div className="relative h-40 border-b border-slate-200 flex items-end justify-between gap-2 px-2">
                  {/* Horizontal Grid Lines */}
                  <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
                    <div className="border-t border-slate-100 w-full" />
                    <div className="border-t border-slate-100 w-full" />
                    <div className="border-t border-slate-100 w-full" />
                    <div className="border-t border-slate-100 w-full" />
                    <div />
                  </div>

                  {analytics.woredaArrivals.map((item) => {
                    const heightPct = Math.min(
                      100,
                      Math.round((item.arrivals / 4000) * 100)
                    );
                    return (
                      <div
                        key={item.woreda}
                        className="relative z-10 flex-1 flex flex-col items-center justify-end h-full group"
                        title={`${item.woreda}: ${item.arrivals.toLocaleString()} arrivals`}
                      >
                        <div
                          className="w-full max-w-[26px] bg-[#0D9488] rounded-t-[2px] transition-all"
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* X-Axis Labels */}
                <div className="flex items-center justify-between gap-2 px-2 pt-2 text-[10px] text-slate-500">
                  {analytics.woredaArrivals.map((item) => (
                    <span
                      key={item.woreda}
                      className="flex-1 text-center truncate"
                    >
                      {item.woreda}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Donut Chart: Revenue by Category */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs flex flex-col justify-between">
            <h2 className="text-xs font-bold text-slate-900 mb-3">
              Revenue by Category
            </h2>

            <div className="flex flex-col sm:flex-row items-center justify-around gap-4 my-auto py-2">
              <RevenueDonutChart categories={analytics.revenueByCategory} />

              <div className="space-y-2.5 text-xs w-full sm:w-auto min-w-[165px]">
                {analytics.revenueByCategory.map((cat) => (
                  <div
                    key={cat.label}
                    className="flex items-center justify-between gap-4"
                  >
                    <span className="inline-flex items-center gap-2 text-slate-600">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span>{cat.label}</span>
                    </span>
                    <span className="font-semibold text-slate-800">
                      {cat.percent}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Table: Recent Official Reports */}
      <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-2xs">
        <div className="px-4 py-3 border-b border-slate-100">
          <h2 className="text-xs font-bold text-slate-900">
            Recent Official Reports
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-600 bg-slate-50/50">
                <th className="py-2.5 px-4">Report Name</th>
                <th className="py-2.5 px-3">Period</th>
                <th className="py-2.5 px-3">Generated By</th>
                <th className="py-2.5 px-3">Format</th>
                <th className="py-2.5 px-4 text-right">Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {officialReports.map((report) => (
                <tr key={report._id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-medium text-slate-800">
                    {report.reportName}
                  </td>
                  <td className="py-3 px-3 text-slate-600">{report.period}</td>
                  <td className="py-3 px-3 text-slate-600">
                    {report.generatedBy}
                  </td>
                  <td className="py-3 px-3 text-slate-600">{report.format}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDownloadReport(report)}
                      className="inline-flex items-center gap-1 text-[#0D9488] hover:underline font-medium text-[11px]"
                    >
                      <Download size={12} />
                      <span>Download</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;