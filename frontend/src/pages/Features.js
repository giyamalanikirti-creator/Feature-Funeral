import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, TrendingUp, AlertCircle } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Features = () => {
  const [features, setFeatures] = useState([]);
  const [insights, setInsights] = useState({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchFeatures();
  }, []);

  const fetchFeatures = async () => {
    try {
      const [featuresRes, overviewRes] = await Promise.all([
        axios.get(`${API}/features`),
        axios.get(`${API}/dashboard/overview`)
      ]);
      
      setFeatures(featuresRes.data);
      
      const insightsMap = {};
      for (const feature of featuresRes.data) {
        try {
          const insightRes = await axios.get(`${API}/features/${feature.id}/insights`);
          insightsMap[feature.id] = insightRes.data;
        } catch (err) {
          insightsMap[feature.id] = null;
        }
      }
      setInsights(insightsMap);
    } catch (error) {
      console.error("Error fetching features:", error);
    } finally {
      setLoading(false);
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
        <div className="text-lg text-gray-600">Loading features...</div>
      </div>
    );
  }

  return (
    <div data-testid="features-page">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2" style={{fontFamily: 'Manrope'}}>Features</h1>
          <p className="text-lg text-gray-600">Manage and analyze your product features</p>
        </div>
        <Button 
          onClick={() => navigate("/add-feature")}
          className="bg-[#2563eb] hover:bg-[#1e40af] text-white px-6 py-2 rounded-lg"
          data-testid="add-feature-button"
        >
          Add Feature
        </Button>
      </div>

      {features.length === 0 ? (
        <Card className="border-2 border-dashed border-gray-300 shadow-none">
          <CardContent className="py-12 text-center">
            <AlertCircle className="mx-auto mb-4 text-gray-400" size={48} />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No features yet</h3>
            <p className="text-gray-600 mb-6">Get started by adding your first feature to the registry</p>
            <Button 
              onClick={() => navigate("/add-feature")}
              className="bg-[#2563eb] hover:bg-[#1e40af] text-white"
            >
              Add Your First Feature
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {features.map((feature) => {
            const insight = insights[feature.id];
            return (
              <Card key={feature.id} className="border-none shadow-lg hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-900 mb-2" style={{fontFamily: 'Manrope'}}>
                        {feature.name}
                      </h3>
                      <p className="text-gray-600 mb-3">{feature.description}</p>
                      <div className="flex gap-3 flex-wrap">
                        <Badge variant="outline" className="px-3 py-1">
                          {feature.category}
                        </Badge>
                        <Badge variant="outline" className="px-3 py-1">
                          {feature.visibility_level}
                        </Badge>
                        <Badge variant="outline" className="px-3 py-1">
                          Owner: {feature.owner}
                        </Badge>
                      </div>
                    </div>
                    <div className="ml-6">
                      {insight ? (
                        <Badge className={`${getStatusColor(insight.status_classification)} px-4 py-2 text-sm font-semibold border`}>
                          {insight.status_classification}
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="px-4 py-2 text-sm">
                          Not Analyzed
                        </Badge>
                      )}
                    </div>
                  </div>

                  {insight && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                      <div className="flex items-start gap-3">
                        <TrendingUp className="text-blue-600 mt-1" size={20} />
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-blue-900 mb-1">Health Score: {insight.health_score}/100</p>
                          <p className="text-sm text-blue-800">{insight.evidence_summary}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <Button
                      onClick={() => navigate(`/features/${feature.id}`)}
                      variant="outline"
                      className="flex items-center gap-2"
                      data-testid={`view-feature-${feature.id}`}
                    >
                      <Eye size={16} />
                      View Details
                    </Button>
                    {insight && insight.status_classification === "Candidate for Sunset" && (
                      <Button
                        onClick={() => navigate(`/features/${feature.id}/sunset`)}
                        className="bg-red-600 hover:bg-red-700 text-white"
                        data-testid={`sunset-plan-${feature.id}`}
                      >
                        View Sunset Plan
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Features;