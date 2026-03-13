"use client"

import { useMemo, useState } from "react"
import { useComplaints } from "@/hooks/use-complaints"

export default function AnalyticsReports() {
  const { getComplaintsByAdmin } = useComplaints()
  const allComplaints = getComplaintsByAdmin()
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")

  const filteredComplaints = useMemo(() => {
    return allComplaints.filter((c) => {
      const created = new Date(c.createdAt)
      const from = dateFrom ? new Date(dateFrom) : null
      const to = dateTo ? new Date(dateTo) : null
      if (from && created < from) return false
      if (to && created > to) return false
      return true
    })
  }, [allComplaints, dateFrom, dateTo])

  const stats = useMemo(() => {
    const total = filteredComplaints.length
    const newComplaints = filteredComplaints.filter((c) => c.status === "new").length
    const validated = filteredComplaints.filter((c) => c.status === "validated").length
    const assigned = filteredComplaints.filter((c) => c.status === "assigned").length
    const inProgress = filteredComplaints.filter((c) => c.status === "in-progress").length
    const resolved = filteredComplaints.filter((c) => c.status === "resolved").length
    const rejected = filteredComplaints.filter((c) => c.status === "rejected").length
    const closed = filteredComplaints.filter((c) => c.status === "closed").length

    const highPriority = filteredComplaints.filter((c) => c.priority === "high").length
    const mediumPriority = filteredComplaints.filter((c) => c.priority === "medium").length
    const lowPriority = filteredComplaints.filter((c) => c.priority === "low").length

    const categoryCount = filteredComplaints.reduce(
      (acc, c) => {
        acc[c.category] = (acc[c.category] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    const resolutionRate = total > 0 ? ((resolved / total) * 100).toFixed(1) : "0"
    const avgResolutionTime =
      filteredComplaints.length > 0
        ? Math.round(
            filteredComplaints
              .filter((c) => c.status === "resolved")
              .reduce((sum, c) => {
                const created = new Date(c.createdAt).getTime()
                const updated = new Date(c.updatedAt).getTime()
                return sum + (updated - created)
              }, 0) /
              (filteredComplaints.filter((c) => c.status === "resolved").length || 1) /
              (1000 * 60 * 60 * 24),
          )
        : 0

    const avgAssignmentTime =
      filteredComplaints.length > 0
        ? Math.round(
            filteredComplaints
              .filter((c) => c.status !== "new")
              .reduce((sum, c) => {
                const created = new Date(c.createdAt).getTime()
                const assigned = c.assignment?.repliedAt ? new Date(c.assignment.repliedAt).getTime() : new Date(c.updatedAt).getTime()
                return sum + (assigned - created)
              }, 0) /
              (filteredComplaints.filter((c) => c.status !== "new").length || 1) /
              (1000 * 60 * 60),
          )
        : 0

    const departmentStats = filteredComplaints.reduce(
      (acc, c) => {
        const dept = c.category || 'Unknown';
        if (!acc[dept]) acc[dept] = { total: 0, seen: 0, replied: 0, resolved: 0 };
        acc[dept].total++;
        if (c.assignment?.seenAt) acc[dept].seen++;
        if (c.assignment?.repliedAt) acc[dept].replied++;
        if (c.status === 'resolved') acc[dept].resolved++;
        return acc;
      },
      {} as Record<string, { total: number; seen: number; replied: number; resolved: number }>,
    )

    return {
      total,
      newComplaints,
      validated,
      assigned,
      inProgress,
      resolved,
      rejected,
      closed,
      highPriority,
      mediumPriority,
      lowPriority,
      categoryCount,
      resolutionRate,
      avgResolutionTime,
      avgAssignmentTime,
      departmentStats,
    }
  }, [filteredComplaints])

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Analytics & Reports</h2>

      {/* Date Filters */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Date Range Filter</h3>
        <div className="flex gap-4 flex-wrap">
          <div>
            <label htmlFor="date-from" className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
            <input
              id="date-from"
              aria-label="From Date"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label htmlFor="date-to" className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
            <input
              id="date-to"
              aria-label="To Date"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={() => { setDateFrom(""); setDateTo(""); }}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-600 mb-2">Total Complaints</p>
          <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-600 mb-2">Resolution Rate</p>
          <p className="text-3xl font-bold text-green-600">{stats.resolutionRate}%</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-600 mb-2">Avg Resolution Time</p>
          <p className="text-3xl font-bold text-blue-600">{stats.avgResolutionTime} days</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-600 mb-2">Avg Assignment Time</p>
          <p className="text-3xl font-bold text-purple-600">{stats.avgAssignmentTime} hours</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-600 mb-2">High Priority</p>
          <p className="text-3xl font-bold text-red-600">{stats.highPriority}</p>
        </div>
      </div>

      {/* Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Distribution</h3>
          <div className="space-y-4">
            {[
              { label: "New", value: stats.newComplaints, color: "bg-gray-500" },
              { label: "Validated", value: stats.validated, color: "bg-yellow-500" },
              { label: "Assigned", value: stats.assigned, color: "bg-blue-500" },
              { label: "In Progress", value: stats.inProgress, color: "bg-purple-500" },
              { label: "Resolved", value: stats.resolved, color: "bg-green-500" },
              { label: "Closed", value: stats.closed, color: "bg-green-600" },
              { label: "Rejected", value: stats.rejected, color: "bg-red-500" },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">{item.label}</span>
                  <span className="text-sm font-semibold text-gray-900">{item.value}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${item.color}`}
                    style={{ width: `${stats.total > 0 ? (item.value / stats.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Priority Distribution</h3>
          <div className="space-y-4">
            {[
              { label: "High Priority", value: stats.highPriority, color: "bg-red-500" },
              { label: "Medium Priority", value: stats.mediumPriority, color: "bg-orange-500" },
              { label: "Low Priority", value: stats.lowPriority, color: "bg-green-500" },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">{item.label}</span>
                  <span className="text-sm font-semibold text-gray-900">{item.value}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${item.color}`}
                    style={{ width: `${stats.total > 0 ? (item.value / stats.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Complaints by Category</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(stats.categoryCount).map(([category, count]) => (
            <div key={category} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-700 font-medium">{category}</span>
              <span className="text-gray-900 font-bold text-lg">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Department Performance */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Department Performance</h3>
        <div className="space-y-4">
          {Object.entries(stats.departmentStats).map(([dept, data]) => (
            <div key={dept} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">{dept}</p>
                <p className="text-sm text-gray-600">Total: {data.total}</p>
              </div>
              <div className="flex space-x-4 text-sm">
                <span className="text-blue-600">Seen: {data.seen}</span>
                <span className="text-yellow-600">Replied: {data.replied}</span>
                <span className="text-green-600">Resolved: {data.resolved}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Export Report */}
      <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Export Report</h3>
        <p className="text-gray-600 mb-4">Generate a detailed report for management review</p>
        <button
          onClick={() => {
            const report = {
              generatedAt: new Date().toISOString(),
              dateRange: { from: dateFrom, to: dateTo },
              totalComplaints: stats.total,
              resolutionRate: stats.resolutionRate,
              avgResolutionTime: stats.avgResolutionTime,
              avgAssignmentTime: stats.avgAssignmentTime,
              statusDistribution: {
                new: stats.newComplaints,
                validated: stats.validated,
                assigned: stats.assigned,
                inProgress: stats.inProgress,
                resolved: stats.resolved,
                closed: stats.closed,
                rejected: stats.rejected,
              },
              priorityDistribution: {
                high: stats.highPriority,
                medium: stats.mediumPriority,
                low: stats.lowPriority,
              },
              categoryBreakdown: stats.categoryCount,
            }
            const element = document.createElement("a")
            element.setAttribute(
              "href",
              "data:text/plain;charset=utf-8," + encodeURIComponent(JSON.stringify(report, null, 2)),
            )
            element.setAttribute("download", `complaint-report-${new Date().toISOString().split("T")[0]}.json`)
            element.style.display = "none"
            document.body.appendChild(element)
            element.click()
            document.body.removeChild(element)
          }}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
        >
          Download Report
        </button>
      </div>
    </div>
  )
}
