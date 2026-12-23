import { Fragment } from "react";
import { Toaster } from "react-hot-toast";
import { Route, Routes } from "react-router-dom";

import Layout from "./components/Layout";

import Accounts from "./pages/Accounts";
import AIComposer from "./pages/AIComposer";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Scheduler from "./pages/Scheduler";

export default function App() {
  return (
    <Fragment>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/accounts" element={<Accounts />} />
          <Route path="/schedule" element={<Scheduler />} />
          <Route path="/ai-composer" element={<AIComposer />} />
          <Route path="/accounts" element={<Accounts />} />
        </Route>
      </Routes>
    </Fragment>
  );
}
