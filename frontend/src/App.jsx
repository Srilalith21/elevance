import { BrowserRouter, Routes, Route, Navigate } from "react-router";

import Home from "./pages/Home.jsx";

import Login from "./components/Login.jsx";
import Signup from "./components/Signup.jsx";
import Feed from "./pages/Feed.jsx";
import Questions from "./pages/Question.jsx";
import QuestionDetail from "./pages/QuestionDetail.jsx";
import Profile from "./pages/Profile.jsx";
import Subscription from "./pages/Subscription.jsx";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/feed" element={<Feed />} />
        <Route path="/questions" element={<Questions />} />
        <Route path="/questions/:questionId" element={<QuestionDetail />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/subscription" element={<Subscription />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
