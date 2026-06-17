import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import Dashboard from "@/pages/Dashboard";
import CourseList from "@/pages/CourseList";
import LearningClassroom from "@/pages/LearningClassroom";
import Analytics from "@/pages/Analytics";
import AuthorWorkspace from "@/pages/AuthorWorkspace";
import NotFound from "@/pages/NotFound";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout><Dashboard /></Layout>} path="/" />
        <Route element={<Layout><CourseList /></Layout>} path="/courses" />
        <Route element={<Layout><LearningClassroom /></Layout>} path="/course/:courseId/lesson/:lessonId" />
        <Route element={<Layout><Analytics /></Layout>} path="/analytics" />
        <Route element={<Layout><AuthorWorkspace /></Layout>} path="/author" />
        <Route element={<Layout><NotFound /></Layout>} path="*" />
      </Routes>
    </Router>
  );
}
