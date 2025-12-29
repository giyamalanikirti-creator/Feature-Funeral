import React from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "@/pages/Dashboard";
import Features from "@/pages/Features";
import FeatureDetail from "@/pages/FeatureDetail";
import SunsetPlanning from "@/pages/SunsetPlanning";
import AddFeature from "@/pages/AddFeature";
import Layout from "@/components/Layout";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="features" element={<Features />} />
            <Route path="features/:id" element={<FeatureDetail />} />
            <Route path="features/:id/sunset" element={<SunsetPlanning />} />
            <Route path="add-feature" element={<AddFeature />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;