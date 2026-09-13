import React, { useState, useEffect } from "react";
import { ShieldCheck, Users, Rss, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

const AdminPage = () => {
  const [metrics, setMetrics] = useState(null);
  const [reports, setReports] = useState([]);

  useEffect(() => {
    axiosInstance
      .get("/moderation/metrics")
      .then((res) => setMetrics(res.data))
      .catch(() => {});

    axiosInstance
      .get("/moderation/reports")
      .then((res) => setReports(res.data))
      .catch(() => {});
  }, []);

  const handleUpdateReport = async (reportId, status) => {
    try {
      await axiosInstance.put(`/moderation/reports/${reportId}`, { status });
      toast.success(`Report marked as ${status}`);
      setReports(reports.map((r) => (r._id === reportId ? { ...r, status } : r)));
    } catch (e) {
      toast.error("Failed to update report");
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-y-auto p-4 lg:p-8 custom-scrollbar space-y-6">
      <div className="max-w-5xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <ShieldCheck className="size-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100">Admin Console & Safety Moderation</h1>
              <p className="text-xs text-slate-400">
                Monitor system metrics, review safety reports, and enforce platform guidelines.
              </p>
            </div>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <div className="text-xs text-slate-400 font-semibold">Total Platform Users</div>
            <div className="text-2xl font-extrabold text-slate-100">{metrics?.totalUsers || 0}</div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <div className="text-xs text-slate-400 font-semibold">Active Daily Users (DAU)</div>
            <div className="text-2xl font-extrabold text-emerald-400">{metrics?.activeDAU || 0}</div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <div className="text-xs text-slate-400 font-semibold">Total Posts Published</div>
            <div className="text-2xl font-extrabold text-slate-100">{metrics?.totalPosts || 0}</div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <div className="text-xs text-slate-400 font-semibold">Pending Moderation Reports</div>
            <div className="text-2xl font-extrabold text-rose-400">{metrics?.pendingReports || 0}</div>
          </div>
        </div>

        {/* Reports Queue */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <AlertTriangle className="size-4 text-amber-400" /> User Reports Queue ({reports.length})
          </h3>

          <div className="space-y-3">
            {reports.map((rep) => (
              <div key={rep._id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="flex items-center gap-2 font-bold text-slate-200">
                    <span>Target: {rep.targetType}</span>
                    <Badge variant={rep.status === "actioned" ? "primary" : "secondary"}>
                      {rep.status}
                    </Badge>
                  </div>
                  <div className="text-slate-400 mt-1">Reason: <span className="font-semibold text-rose-400">{rep.reason}</span></div>
                  <div className="text-slate-500 mt-0.5">Reported by: {rep.reporter?.fullName}</div>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="xs" onClick={() => handleUpdateReport(rep._id, "actioned")}>
                    <CheckCircle className="size-3 text-emerald-400" /> Action
                  </Button>
                  <Button variant="ghost" size="xs" onClick={() => handleUpdateReport(rep._id, "dismissed")}>
                    <XCircle className="size-3 text-slate-400" /> Dismiss
                  </Button>
                </div>
              </div>
            ))}

            {reports.length === 0 && (
              <div className="py-12 text-center text-slate-500 text-sm">No pending safety reports.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;

