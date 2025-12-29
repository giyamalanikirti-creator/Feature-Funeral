import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Brain, AlertTriangle, TrendingUp, Activity } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const FeatureDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [feature, setFeature] = useState(null);
  const [insight, setInsight] = useState(null);
  const [health, setHealth] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeatureData();
  }, [id]);

  const fetchFeatureData = async () => {
    try {
      const featureRes = await axios.get(`${API}/features/${id}`);
      setFeature(featureRes.data);

      try {
        const insightRes = await axios.get(`${API}/features/${id}/insights`);
        setInsight(insightRes.data);
      } catch (err) {
        setInsight(null);
      }

      try {
        const healthRes = await axios.get(`${API}/features/${id}/health`);
        setHealth(healthRes.data);
      } catch (err) {
        setHealth(null);
      }
    } catch (error) {
      console.error("Error fetching feature:", error);
      toast.error("Failed to load feature details");
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const response = await axios.post(`${API}/features/${id}/analyze`);
      setInsight(response.data);
      toast.success("Feature analysis completed");
      
      const healthRes = await axios.get(`${API}/features/${id}/health`);
      setHealth(healthRes.data);
    } catch (error) {
      console.error("Error analyzing feature:", error);
      toast.error("Failed to analyze feature");
    } finally {
      setAnalyzing(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      "Healthy": "bg-green-100 text-green-800 border-green-300",
      "At Risk": "bg-yellow-100 text-yellow-800 border-yellow-300",
      "Zombie Feature": "bg-orange-100 text-orange-800 border-orange-300",
      "Legacy Burden": "bg-purple-100 text-purple-800 border-purple-300",
      "Candidate for Sunset": "bg-red-100 text-red-800 border-red-300",
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-300";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading feature details...</div>
      </div>
    );
  }

  if (!feature) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Feature not found</h2>
        <Button onClick={() => navigate("/features")}>Back to Features</Button>
      </div>
    );
  }

  return (
    <div data-testid="feature-detail-page">
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => navigate("/features")}
          className="mb-4 flex items-center gap-2"
          data-testid="back-button"
        >
          <ArrowLeft size={16} />
          Back to Features
        </Button>
        <h1 className="text-4xl font-bold text-gray-900 mb-2" style={{fontFamily: 'Manrope'}}>{feature.name}</h1>
        <p className="text-lg text-gray-600">{feature.description}</p>
      </div>

      <div className="grid gap-6 mb-6">
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl" style={{fontFamily: 'Manrope'}}>Feature Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600 mb-1">Category</p>
                <p className="text-base font-semibold text-gray-900">{feature.category}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Release Date</p>
                <p className="text-base font-semibold text-gray-900">{feature.release_date}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Owner</p>
                <p className="text-base font-semibold text-gray-900">{feature.owner}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Visibility Level</p>
                <p className="text-base font-semibold text-gray-900">{feature.visibility_level}</p>
              </div>
            </div>
            {feature.dependencies && feature.dependencies.length > 0 && (
              <div className="mt-4">
                <p className="text-sm text-gray-600 mb-2">Dependencies</p>
                <div className="flex gap-2 flex-wrap">
                  {feature.dependencies.map((dep, idx) => (
                    <Badge key={idx} variant="outline">{dep}</Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {health && (
          <Card className="border-none shadow-lg">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-xl flex items-center gap-2" style={{fontFamily: 'Manrope'}}>
                  <Activity className="text-blue-600" />
                  Health Metrics
                </CardTitle>
                <Badge className="px-4 py-2 text-lg font-bold bg-blue-600 text-white">
                  {health.health_score}/100
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <p className="text-3xl font-bold text-gray-900" style={{fontFamily: 'Manrope'}}>{health.total_events}</p>
                  <p className="text-sm text-gray-600 mt-1">Total Events</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-gray-900" style={{fontFamily: 'Manrope'}}>{health.unique_users}</p>
                  <p className="text-sm text-gray-600 mt-1">Unique Users</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-gray-900" style={{fontFamily: 'Manrope'}}>{health.avg_depth}</p>
                  <p className="text-sm text-gray-600 mt-1">Avg Depth</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-gray-900" style={{fontFamily: 'Manrope'}}>{health.support_tickets}</p>
                  <p className="text-sm text-gray-600 mt-1">Support Tickets</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {!insight ? (
        <Card className="border-2 border-dashed border-blue-300 bg-blue-50 shadow-none">
          <CardContent className="py-12 text-center">
            <Brain className="mx-auto mb-4 text-blue-600" size={48} />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">AI Analysis Not Yet Performed</h3>
            <p className="text-gray-700 mb-6 max-w-2xl mx-auto">
              Generate an AI-powered analysis to understand feature health, identify potential issues, and receive data-driven recommendations.
            </p>
            <Button
              onClick={handleAnalyze}
              disabled={analyzing}
              className="bg-[#2563eb] hover:bg-[#1e40af] text-white px-8 py-3 text-lg"
              data-testid="analyze-feature-button"
            >
              {analyzing ? "Analyzing..." : "Analyze Feature"}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          <Card className="border-none shadow-lg">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-xl flex items-center gap-2" style={{fontFamily: 'Manrope'}}>
                  <Brain className="text-purple-600" />
                  AI-Powered Insights
                </CardTitle>
                <Badge className={`${getStatusColor(insight.status_classification)} px-4 py-2 text-base font-semibold border`}>
                  {insight.status_classification}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                    <TrendingUp size={18} className="text-blue-600" />
                    Evidence Summary
                  </h4>
                  <p className="text-gray-700 leading-relaxed">{insight.evidence_summary}</p>
                </div>

                <Separator />

                {insight.failure_mode && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                      <AlertTriangle size={18} className="text-yellow-600" />
                      Failure Mode Diagnosis
                    </h4>
                    <p className="text-gray-700 leading-relaxed">{insight.failure_mode}</p>
                  </div>
                )}

                <Separator />

                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Sunset Risk Assessment</h4>
                  <p className="text-gray-700 leading-relaxed">{insight.sunset_risk}</p>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Recommendation</h4>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-blue-900 font-semibold">{insight.recommendation}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <Button
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  variant="outline"
                  data-testid="reanalyze-button"
                >
                  {analyzing ? "Analyzing..." : "Re-analyze Feature"}
                </Button>
                {insight.status_classification === "Candidate for Sunset" && (
                  <Button
                    onClick={() => navigate(`/features/${id}/sunset`)}
                    className="bg-red-600 hover:bg-red-700 text-white"
                    data-testid="create-sunset-plan-button"
                  >
                    Create Sunset Plan
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default FeatureDetail;