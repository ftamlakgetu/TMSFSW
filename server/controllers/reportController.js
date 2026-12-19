const Report = require("../models/report");

const ANALYTICS_BY_RANGE = {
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

// GET /api/reports?range=Last 12 Months
exports.getReportsOverview = async (req, res) => {
  try {
    const { range = "Last 12 Months" } = req.query;
    const analytics = ANALYTICS_BY_RANGE[range] || ANALYTICS_BY_RANGE["Last 12 Months"];
    const officialReports = await Report.find().sort({ createdAt: -1 });

    res.status(200).json({
      ...analytics,
      officialReports,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to load reports", error: error.message });
  }
};

// POST /api/reports
exports.createReport = async (req, res) => {
  try {
    const { reportName, period, generatedBy, format } = req.body;
    const created = await Report.create({
      reportName: reportName || "South Wollo Executive Tourism Report",
      period: period || "Last 12 Months",
      generatedBy: generatedBy || "Abebe Kebede",
      format: format || "PDF",
    });

    res.status(201).json({ message: "Report logged", report: created });
  } catch (error) {
    res.status(500).json({ message: "Failed to create report", error: error.message });
  }
};