import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";



import StudentPage from "./component/Student";
import BookPage from "./component/Book";
import LibraryPage from "./component/Library";

function App() {
  return (
    <Router>
      <nav style={{ padding: "10px", background: "#f4f4f4" }}>
        <Link to="/">Students</Link> | <Link to="/books">Books</Link> |{" "}
        <Link to="/library">Library</Link>
      </nav>
      <Routes>
        <Route path="/" element={<StudentPage />} />
        <Route path="/books" element={<BookPage />} />
        <Route path="/library" element={<LibraryPage />} />
      </Routes>
    </Router>
  );
}

export default App;

