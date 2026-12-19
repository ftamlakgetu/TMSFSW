import React, { useState, useEffect, useCallback } from "react";
import { Star } from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/reviews`;

const SEED_REVIEWS = [
  {
    _id: "rev-1",
    reviewerName: "Meron Tadesse",
    origin: "Addis Ababa",
    destination: "Lake Hayq Monastery",
    rating: 5.0,
    comment:
      "Calm morning boat crossing and deeply knowledgeable local guide. The lakeside trail near the lodge was spotless and well signed.",
    dateLabel: "Dec 09, 2026",
    status: "Published",
  },
  {
    _id: "rev-2",
    reviewerName: "Claire Dubois",
    origin: "Lyon, France",
    destination: "Borena Sayint National Park",
    rating: 5.0,
    comment:
      "Spotted an Ethiopian wolf along the upper plateau at dawn. Clear park briefing from the scouts and reliable camp arrangements.",
    dateLabel: "Dec 07, 2026",
    status: "Pending",
  },
  {
    _id: "rev-3",
    reviewerName: "Samuel Getachew",
    origin: "Bahir Dar",
    destination: "Gishen Debre Kerbe",
    rating: 5.0,
    comment:
      "Extraordinary mountain sanctuary. Access road signage and visitor orientation near the gate have improved noticeably this season.",
    dateLabel: "Dec 04, 2026",
    status: "Published",
  },
  {
    _id: "rev-4",
    reviewerName: "Jonas Lindholm",
    origin: "Uppsala, Sweden",
    destination: "Ayteyef Hall (Dessie)",
    rating: 4.0,
    comment:
      "Beautiful stone-and-timber heritage building with helpful staff. Adding a few more English display plaques would make it even better.",
    dateLabel: "Dec 01, 2026",
    status: "Pending",
  },
];

const RATING_BREAKDOWN = [
  { stars: 5, percent: 81 },
  { stars: 4, percent: 13 },
  { stars: 3, percent: 4 },
  { stars: 2, percent: 1 },
  { stars: 1, percent: 1 },
];

const Reviews = () => {
  const [activeTab, setActiveTab] = useState("All Reviews");
  const [reviews, setReviews] = useState(SEED_REVIEWS);
  const [usingSeedData, setUsingSeedData] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [satisfaction, setSatisfaction] = useState({
    score: "4.8",
    totalReviews: 1426,
    breakdown: RATING_BREAKDOWN,
    highestRatedSite: "Lake Hayq (4.9)",
    avgModerationTime: "2.4 hours",
  });

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      if (!res.ok) return;
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.reviews;

      if (Array.isArray(list) && list.length > 0) {
        setReviews(list);
        setUsingSeedData(false);
      }
      if (data.satisfaction) {
        setSatisfaction((current) => ({ ...current, ...data.satisfaction }));
      }
      setError("");
    } catch {
      // Keep SEED_REVIEWS displayed when API is unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleToggleStatus = async (review) => {
    const nextStatus = review.status === "Published" ? "Pending" : "Published";

    setError("");
    if (usingSeedData) {
      setReviews((prev) =>
        prev.map((item) =>
          item._id === review._id ? { ...item, status: nextStatus } : item
        )
      );
      return;
    }

    try {
      const res = await fetch(`${API_URL}/${review._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Could not update review status.");
      }
      setReviews((prev) =>
        prev.map((item) => (item._id === data._id ? data : item))
      );
    } catch (requestError) {
      setError(requestError.message || "Could not update review status.");
    }
  };

  const publishedCount = reviews.filter((r) => r.status === "Published").length;
  const pendingCount = reviews.filter((r) => r.status === "Pending").length;
  const allCount = usingSeedData ? reviews.length + 1 : reviews.length;

  const tabs = [
    { key: "All Reviews", label: `All Reviews (${allCount})` },
    { key: "Published", label: `Published (${publishedCount})` },
    { key: "Pending", label: `Pending (${pendingCount})` },
  ];

  const visibleReviews = reviews.filter((r) => {
    if (activeTab === "All Reviews") return true;
    return r.status === activeTab;
  });

  return (
    <div className="p-6 bg-[#F4F6F9] min-h-screen text-slate-800">
      {/* Header Row */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-slate-900">Reviews</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Moderate verified visitor ratings and publish feedback for destinations across South Wollo Zone.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-6 border-b border-slate-200 mb-5 overflow-x-auto text-xs">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`pb-2.5 font-medium whitespace-nowrap border-b-2 transition-colors ${
              activeTab === tab.key
                ? "border-[#0D9488] text-[#0D9488]"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-md bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </p>
      )}

      {/* Main 2-Column Layout: Left Review Cards (8 cols), Right Overall Satisfaction (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column */}
        <div className="lg:col-span-8 space-y-3.5">
          {loading && !usingSeedData ? (
            <div className="rounded-xl border border-slate-200/80 bg-white p-8 text-center text-xs text-slate-500">
              Loading reviews…
            </div>
          ) : visibleReviews.length === 0 ? (
            <div className="rounded-xl border border-slate-200/80 bg-white p-8 text-center text-xs text-slate-500">
              No reviews in this section.
            </div>
          ) : (
            visibleReviews.map((review) => (
              <div
                key={review._id}
                className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-3 mb-1.5">
                  <p className="text-xs text-slate-400">
                    <span className="font-bold text-slate-900">
                      {review.reviewerName}
                    </span>{" "}
                    · {review.origin} ·{" "}
                    <span className="text-slate-500">{review.destination}</span>
                  </p>

                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500 shrink-0">
                    <Star size={12} className="fill-amber-400 text-amber-400" />
                    <span>{Number(review.rating).toFixed(1)}</span>
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mb-3">
                  {review.comment}
                </p>

                <div className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">{review.dateLabel}</span>
                    <span
                      className={`font-semibold ${
                        review.status === "Published"
                          ? "text-[#0D9488]"
                          : "text-amber-500"
                      }`}
                    >
                      {review.status}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleStatus(review)}
                    className="font-medium text-slate-600 hover:text-slate-900 hover:underline"
                  >
                    {review.status === "Published" ? "Move to Pending" : "Approve"}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right Column: Overall Satisfaction */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500 mb-1">
            Overall Satisfaction
          </p>

          <div className="flex items-baseline gap-1.5 mb-5">
            <span className="text-3xl font-bold text-slate-900">
              {satisfaction.score}
            </span>
            <span className="text-xs text-slate-400">
              out of 5 · {Number(satisfaction.totalReviews).toLocaleString()} reviews
            </span>
          </div>

          <div className="space-y-2.5 mb-5">
            {(satisfaction.breakdown || RATING_BREAKDOWN).map((row) => (
              <div
                key={row.stars}
                className="flex items-center gap-2.5 text-[11px]"
              >
                <span className="w-6 inline-flex items-center justify-end gap-0.5 text-slate-500 font-medium shrink-0">
                  <span>{row.stars}</span>
                  <Star size={10} className="fill-amber-400 text-amber-400" />
                </span>

                <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0D9488]"
                    style={{ width: `${row.percent}%` }}
                  />
                </div>

                <span className="w-7 text-right text-slate-500 shrink-0">
                  {row.percent}%
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 pt-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Highest rated site</span>
              <span className="font-bold text-slate-900">
                {satisfaction.highestRatedSite}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-500">Avg. moderation time</span>
              <span className="font-bold text-slate-900">
                {satisfaction.avgModerationTime}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reviews;