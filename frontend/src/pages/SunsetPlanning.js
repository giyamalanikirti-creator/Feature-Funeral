import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, FileText, Users, Calendar, BarChart } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SunsetPlanning = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [feature, setFeature] = useState(null);
  const [plan, setPlan] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSunsetPlan();
  }, [id]);

  const fetchSunsetPlan = async () => {
    try {
      const featureRes = await axios.get(`${API}/features/${id}`);
      setFeature(featureRes.data);

      try {
        const planRes = await axios.get(`${API}/features/${id}/sunset-plan`);
        setPlan(planRes.data);
      } catch (err) {
        setPlan(null);
      }
    } catch (error) {
      console.error("Error fetching sunset plan:", error);
      toast.error("Failed to load feature");
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePlan = async () => {
    setGenerating(true);
    try {
      const response = await axios.post(`${API}/features/${id}/sunset-plan`);
      setPlan(response.data);
      toast.success("Sunset plan generated successfully");
    } catch (error) {
      console.error("Error generating sunset plan:", error);
      toast.error("Failed to generate sunset plan");
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading sunset plan...</div>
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
    <div data-testid="sunset-planning-page">
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => navigate(`/features/${id}`)}
          className="mb-4 flex items-center gap-2"
          data-testid="back-button"
        >
          <ArrowLeft size={16} />
          Back to Feature Details
        </Button>
        <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-lg p-6">
          <h1 className="text-4xl font-bold text-gray-900 mb-2" style={{fontFamily: 'Manrope'}}>Feature Funeral</h1>
          <p className="text-xl text-gray-700">{feature.name}</p>
        </div>
      </div>

      {!plan ? (
        <Card className="border-2 border-dashed border-gray-300 shadow-none">
          <CardContent className="py-12 text-center">
            <FileText className="mx-auto mb-4 text-gray-400" size={48} />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Sunset Plan Generated</h3>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Generate a comprehensive sunset plan including funeral dossier, stakeholder summary, and implementation playbook.
            </p>
            <Button
              onClick={handleGeneratePlan}
              disabled={generating}
              className="bg-[#2563eb] hover:bg-[#1e40af] text-white px-8 py-3 text-lg"
              data-testid="generate-sunset-plan-button"
            >
              {generating ? "Generating Plan..." : "Generate Sunset Plan"}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          <Card className="border-none shadow-lg bg-gradient-to-br from-red-50 to-white">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2" style={{fontFamily: 'Manrope'}}>
                <FileText className="text-red-600" />
                Funeral Dossier
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-800 leading-relaxed text-lg">{plan.funeral_dossier}</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2" style={{fontFamily: 'Manrope'}}>
                <Users className="text-blue-600" />
                Stakeholder Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <p className="text-gray-800 leading-relaxed whitespace-pre-line">{plan.stakeholder_summary}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2" style={{fontFamily: 'Manrope'}}>
                <Calendar className="text-green-600" />
                Sunset Playbook
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3 text-lg">User Communication</h4>
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <p className="text-gray-800 leading-relaxed">{plan.sunset_playbook.user_communication}</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold text-gray-900 mb-3 text-lg">Timeline</h4>
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <p className="text-gray-800 leading-relaxed">{plan.sunset_playbook.timeline}</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold text-gray-900 mb-3 text-lg">Rollback Plan</h4>
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <p className="text-gray-800 leading-relaxed">{plan.sunset_playbook.rollback_plan}</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold text-gray-900 mb-3 text-lg flex items-center gap-2">
                    <BarChart size={18} className="text-purple-600" />
                    Success Metrics
                  </h4>
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <p className="text-gray-800 leading-relaxed">{plan.sunset_playbook.success_metrics}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <Button
                  onClick={handleGeneratePlan}
                  disabled={generating}
                  variant="outline"
                  data-testid="regenerate-plan-button"
                >
                  {generating ? "Regenerating..." : "Regenerate Plan"}
                </Button>
                <Button
                  className="bg-green-600 hover:bg-green-700 text-white"
                  onClick={() => {
                    toast.success("Plan exported (implementation pending)");
                  }}
                >
                  Export Plan
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default SunsetPlanning;