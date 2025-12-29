import React, { useEffect, useState } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, AlertTriangle, TrendingDown, CheckCircle } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOverview();
  }, []);

  const fetchOverview = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/overview`);
      setOverview(response.data);
    } catch (error) {
      console.error("Error fetching overview:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  const stats = [
    {
      title: "Total Features",
      value: overview?.total_features || 0,
      icon: Activity,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Analyzed Features",
      value: overview?.analyzed_features || 0,
      icon: CheckCircle,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      title: "At Risk",
      value: overview?.status_distribution?.["At Risk"] || 0,
      icon: AlertTriangle,
      color: "text-yellow-600",
      bg: "bg-yellow-50",
    },
    {
      title: "Sunset Candidates",
      value: overview?.status_distribution?.["Candidate for Sunset"] || 0,
      icon: TrendingDown,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  return (
    <div data-testid="dashboard-page">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2" style={{fontFamily: 'Manrope'}}>Dashboard</h1>
        <p className="text-lg text-gray-600">Feature health overview and insights</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="border-none shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-900" data-testid={`stat-${stat.title.toLowerCase().replace(' ', '-')}`}>{stat.value}</p>
                  </div>
                  <div className={`${stat.bg} p-3 rounded-xl`}>
                    <Icon className={stat.color} size={28} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl" style={{fontFamily: 'Manrope'}}>Feature Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {overview?.status_distribution &&
                Object.entries(overview.status_distribution).map(([status, count]) => {
                  const percentage = overview.analyzed_features > 0 
                    ? ((count / overview.analyzed_features) * 100).toFixed(1)
                    : 0;
                  
                  let barColor = "bg-blue-500";
                  if (status === "Healthy") barColor = "bg-green-500";
                  if (status === "At Risk") barColor = "bg-yellow-500";
                  if (status === "Zombie Feature") barColor = "bg-orange-500";
                  if (status === "Candidate for Sunset") barColor = "bg-red-500";
                  if (status === "Legacy Burden") barColor = "bg-purple-500";

                  return (
                    <div key={status}>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">{status}</span>
                        <span className="text-sm font-semibold text-gray-900">{count} ({percentage}%)</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className={`${barColor} h-3 rounded-full transition-all duration-500`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl" style={{fontFamily: 'Manrope'}}>Health Score Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8">
              <div className="relative w-48 h-48">
                <svg className="transform -rotate-90 w-48 h-48">
                  <circle
                    cx="96"
                    cy="96"
                    r="80"
                    stroke="#e5e7eb"
                    strokeWidth="16"
                    fill="none"
                  />
                  <circle
                    cx="96"
                    cy="96"
                    r="80"
                    stroke="#3b82f6"
                    strokeWidth="16"
                    fill="none"
                    strokeDasharray={`${(overview?.average_health_score || 0) * 5.02} 502`}
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                  <span className="text-5xl font-bold text-gray-900" style={{fontFamily: 'Manrope'}}>
                    {overview?.average_health_score || 0}
                  </span>
                  <span className="text-sm text-gray-600 mt-1">Average Score</span>
                </div>
              </div>
              <p className="text-sm text-gray-600 text-center mt-6 max-w-xs">
                Overall health score across {overview?.analyzed_features || 0} analyzed features
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;