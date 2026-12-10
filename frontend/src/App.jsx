import { BrowserRouter, Routes, Route } from "react-router";

import Home from "./pages/Home.jsx";

import Login from "./components/Login.jsx";
import Signup from "./components/Signup.jsx";
import Feed from "./pages/Feed.jsx";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/feed" element={<Feed />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
