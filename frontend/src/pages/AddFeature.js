import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, PlusCircle } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AddFeature = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "Core",
    release_date: "",
    owner: "",
    dependencies: "",
    visibility_level: "Primary UI",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.description || !formData.release_date || !formData.owner) {
      toast.error("Please fill in all required fields");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        dependencies: formData.dependencies
          ? formData.dependencies.split(",").map((d) => d.trim()).filter(Boolean)
          : [],
      };
      
      const response = await axios.post(`${API}/features`, payload);
      toast.success("Feature added successfully");
      navigate(`/features/${response.data.id}`);
    } catch (error) {
      console.error("Error adding feature:", error);
      toast.error("Failed to add feature");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div data-testid="add-feature-page">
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
        <h1 className="text-4xl font-bold text-gray-900 mb-2" style={{fontFamily: 'Manrope'}}>Add New Feature</h1>
        <p className="text-lg text-gray-600">Add a feature to the registry for analysis and tracking</p>
      </div>

      <Card className="border-none shadow-lg max-w-3xl">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2" style={{fontFamily: 'Manrope'}}>
            <PlusCircle className="text-blue-600" />
            Feature Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="name" className="text-base font-semibold text-gray-900">Feature Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="e.g., Advanced Analytics Dashboard"
                className="mt-2"
                data-testid="feature-name-input"
                required
              />
            </div>

            <div>
              <Label htmlFor="description" className="text-base font-semibold text-gray-900">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Describe what this feature does and its purpose..."
                className="mt-2 min-h-[100px]"
                data-testid="feature-description-input"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label htmlFor="category" className="text-base font-semibold text-gray-900">Category *</Label>
                <Select value={formData.category} onValueChange={(value) => handleChange("category", value)}>
                  <SelectTrigger className="mt-2" data-testid="category-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Core">Core</SelectItem>
                    <SelectItem value="Supporting">Supporting</SelectItem>
                    <SelectItem value="Experimental">Experimental</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="visibility_level" className="text-base font-semibold text-gray-900">Visibility Level *</Label>
                <Select value={formData.visibility_level} onValueChange={(value) => handleChange("visibility_level", value)}>
                  <SelectTrigger className="mt-2" data-testid="visibility-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Primary UI">Primary UI</SelectItem>
                    <SelectItem value="Secondary UI">Secondary UI</SelectItem>
                    <SelectItem value="Hidden">Hidden</SelectItem>
                    <SelectItem value="API-only">API-only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label htmlFor="release_date" className="text-base font-semibold text-gray-900">Release Date *</Label>
                <Input
                  id="release_date"
                  type="date"
                  value={formData.release_date}
                  onChange={(e) => handleChange("release_date", e.target.value)}
                  className="mt-2"
                  data-testid="release-date-input"
                  required
                />
              </div>

              <div>
                <Label htmlFor="owner" className="text-base font-semibold text-gray-900">Owner *</Label>
                <Input
                  id="owner"
                  value={formData.owner}
                  onChange={(e) => handleChange("owner", e.target.value)}
                  placeholder="e.g., Product Team"
                  className="mt-2"
                  data-testid="owner-input"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="dependencies" className="text-base font-semibold text-gray-900">Dependencies (optional)</Label>
              <Input
                id="dependencies"
                value={formData.dependencies}
                onChange={(e) => handleChange("dependencies", e.target.value)}
                placeholder="e.g., User Authentication, Payment Gateway (comma-separated)"
                className="mt-2"
                data-testid="dependencies-input"
              />
              <p className="text-sm text-gray-600 mt-1">Separate multiple dependencies with commas</p>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                disabled={submitting}
                className="bg-[#2563eb] hover:bg-[#1e40af] text-white px-8"
                data-testid="submit-feature-button"
              >
                {submitting ? "Adding Feature..." : "Add Feature"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/features")}
                data-testid="cancel-button"
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddFeature;