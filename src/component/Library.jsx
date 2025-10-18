import React, { useEffect, useState } from "react";
import API from "../api";

export default function LibraryPage() {
  const [libraries, setLibraries] = useState([]);
  const [students, setStudents] = useState([]);
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState({
    studentName: "",
    bookName: "",
    startDate: "",
    endDate: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch data
  const fetchData = async () => {
    setLoading(true);
    try {
      const [libRes, stuRes, bookRes] = await Promise.all([
        API.get("/libraries"),
        API.get("/students"),
        API.get("/books"),
      ]);
      
      console.log("Library Data:", libRes.data);
      console.log("Student Data:", stuRes.data);
      console.log("Book Data:", bookRes.data);
      
      setLibraries(libRes.data);
      setStudents(stuRes.data);
      setBooks(bookRes.data);
    } catch (error) {
      console.error("Failed to fetch data:", error);
      alert("Error loading data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log("Submitting form:", form); // Debug log
      
      if (editingId) {
        await API.put(`/libraries/${editingId}`, form);
        alert("Library record updated successfully!");
      } else {
        await API.post("/libraries", form);
        alert("Library record created successfully!");
      }

      resetForm();
      fetchData();
    } catch (error) {
      console.error("Operation failed:", error);
      alert("Error saving record: " + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (record) => {
    console.log("Editing record:", record);
    
    setForm({
      studentName: record.studentName || record.student_name || "",
      bookName: record.bookName || record.book_name || "",
      startDate: record.startDate ? record.startDate.slice(0, 10) : 
                 record.start_date ? record.start_date.slice(0, 10) : "",
      endDate: record.endDate ? record.endDate.slice(0, 10) : 
               record.end_date ? record.end_date.slice(0, 10) : "",
    });
    setEditingId(record._id || record.id);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this library record?")) {
      try {
        await API.delete(`/libraries/${id}`);
        alert("Library record deleted successfully!");
        fetchData();
      } catch (error) {
        console.error("Delete failed:", error);
        alert("Error deleting record");
      }
    }
  };

  const resetForm = () => {
    setForm({ studentName: "", bookName: "", startDate: "", endDate: "" });
    setEditingId(null);
  };

  // Safe filtering
  const filteredLibraries = libraries.filter((l) => {
    const studentName = l.studentName || l.student_name || '';
    return studentName.toLowerCase().includes(search.toLowerCase());
  });

  // Safe display functions
  const getStudentName = (record) => {
    return record.studentName || record.student_name || 'Unknown';
  };

  const getBookName = (record) => {
    return record.bookName || record.book_name || 'Unknown';
  };

  const getDate = (dateField) => {
    if (!dateField) return new Date();
    return new Date(dateField);
  };

  // Check if dates are valid for highlighting
  const isOverdue = (endDate) => {
    return getDate(endDate) < new Date();
  };

  const isDueSoon = (endDate) => {
    const today = new Date();
    const dueDate = getDate(endDate);
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 3 && diffDays >= 0;
  };

  return (
    <div style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ 
          color: "#2c3e50", 
          marginBottom: "8px",
          fontSize: "28px",
          fontWeight: "600"
        }}>
          📚 Library Management
        </h1>
        <p style={{ 
          color: "#7f8c8d", 
          fontSize: "16px",
          margin: 0
        }}>
          Manage book borrowing records for students
        </p>
      </div>

      {/* Search Bar */}
      <div style={{ 
        marginBottom: "24px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "16px"
      }}>
        <div style={{ position: "relative", flex: "1", minWidth: "300px" }}>
          <input
            placeholder="Search by student name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              padding: "12px 16px 12px 40px",
              width: "100%",
              border: "1px solid #e1e8ed",
              borderRadius: "8px",
              fontSize: "16px",
              backgroundColor: "#f8f9fa",
              transition: "all 0.2s"
            }}
          />
          <span style={{
            position: "absolute",
            left: "12px",
            top: "50%",
            transform: "translateY(-50%)",
            color: "#6c757d"
          }}>
            🔍
          </span>
        </div>
        
        {/* Stats */}
        <div style={{ 
          display: "flex", 
          gap: "16px",
          fontSize: "14px",
          color: "#6c757d"
        }}>
          <span>Total: {filteredLibraries.length} records</span>
          <span>Students: {students.length}</span>
          <span>Books: {books.length}</span>
        </div>
      </div>

      {/* Form Card */}
      <div style={{ 
        backgroundColor: "white",
        borderRadius: "12px",
        padding: "24px",
        marginBottom: "32px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        border: "1px solid #e1e8ed"
      }}>
        <h3 style={{ 
          marginBottom: "20px", 
          color: "#2c3e50",
          fontSize: "18px",
          fontWeight: "600"
        }}>
          {editingId ? "✏️ Edit Library Record" : "➕ Add New Library Record"}
        </h3>
        
        <form onSubmit={handleSubmit}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "16px",
            marginBottom: "20px"
          }}>
            {/* Student Select */}
            <div>
              <label style={{
                display: "block",
                marginBottom: "6px",
                fontWeight: "500",
                color: "#495057",
                fontSize: "14px"
              }}>
                Student Name *
              </label>
              <select
                value={form.studentName}
                onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                required
                style={{
                  width: "100%",
                  padding: "12px",
                  border: "1px solid #e1e8ed",
                  borderRadius: "8px",
                  fontSize: "16px",
                  backgroundColor: "white",
                  transition: "border-color 0.2s"
                }}
              >
                <option value="">Select a student</option>
                {students.map((s) => (
                  <option key={s._id || s.id} value={s.name}>
                    {s.name} ({s.class})
                  </option>
                ))}
              </select>
            </div>

            {/* Book Select */}
            <div>
              <label style={{
                display: "block",
                marginBottom: "6px",
                fontWeight: "500",
                color: "#495057",
                fontSize: "14px"
              }}>
                Book Name *
              </label>
              <select
                value={form.bookName}
                onChange={(e) => setForm({ ...form, bookName: e.target.value })}
                required
                style={{
                  width: "100%",
                  padding: "12px",
                  border: "1px solid #e1e8ed",
                  borderRadius: "8px",
                  fontSize: "16px",
                  backgroundColor: "white"
                }}
              >
                <option value="">Select a book</option>
                {books.map((b) => (
                  <option key={b._id || b.id} value={b.title || b.name}>
                    {b.title || b.name} by {b.author}
                  </option>
                ))}
              </select>
            </div>

            {/* Start Date */}
            <div>
              <label style={{
                display: "block",
                marginBottom: "6px",
                fontWeight: "500",
                color: "#495057",
                fontSize: "14px"
              }}>
                Start Date *
              </label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                required
                style={{
                  width: "100%",
                  padding: "12px",
                  border: "1px solid #e1e8ed",
                  borderRadius: "8px",
                  fontSize: "16px",
                  backgroundColor: "white"
                }}
              />
            </div>

            {/* End Date */}
            <div>
              <label style={{
                display: "block",
                marginBottom: "6px",
                fontWeight: "500",
                color: "#495057",
                fontSize: "14px"
              }}>
                Due Date *
              </label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                required
                style={{
                  width: "100%",
                  padding: "12px",
                  border: "1px solid #e1e8ed",
                  borderRadius: "8px",
                  fontSize: "16px",
                  backgroundColor: "white"
                }}
              />
            </div>
          </div>

          {/* Form Actions */}
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <button 
              type="submit"
              disabled={loading}
              style={{
                padding: "12px 24px",
                backgroundColor: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "8px",
                fontSize: "16px",
                fontWeight: "500",
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.7 : 1,
                transition: "all 0.2s",
                display: "flex",
                alignItems: "center",
                gap: "8px"
              }}
            >
              {loading ? "⏳" : editingId ? "💾 Update Record" : "➕ Add Record"}
            </button>
            
            {editingId && (
              <button 
                type="button" 
                onClick={resetForm}
                disabled={loading}
                style={{
                  padding: "12px 24px",
                  backgroundColor: "#6c757d",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "16px",
                  fontWeight: "500",
                  cursor: "pointer",
                  transition: "all 0.2s"
                }}
              >
                ❌ Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Records Table */}
      <div style={{ 
        backgroundColor: "white",
        borderRadius: "12px",
        overflow: "hidden",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        border: "1px solid #e1e8ed"
      }}>
        <div style={{
          padding: "20px 24px",
          borderBottom: "1px solid #e1e8ed",
          backgroundColor: "#f8f9fa"
        }}>
          <h3 style={{ 
            margin: 0,
            color: "#2c3e50",
            fontSize: "18px",
            fontWeight: "600"
          }}>
            📋 Library Records ({filteredLibraries.length})
          </h3>
        </div>

        {loading ? (
          <div style={{ 
            padding: "40px", 
            textAlign: "center",
            color: "#6c757d"
          }}>
            <div style={{ fontSize: "24px", marginBottom: "8px" }}>⏳</div>
            Loading library records...
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ 
              width: "100%", 
              borderCollapse: "collapse",
              minWidth: "800px"
            }}>
              <thead>
                <tr style={{ backgroundColor: "#f8f9fa" }}>
                  <th style={{ 
                    padding: "16px", 
                    textAlign: "left", 
                    borderBottom: "1px solid #e1e8ed",
                    fontWeight: "600",
                    color: "#495057",
                    fontSize: "14px"
                  }}>
                    Student
                  </th>
                  <th style={{ 
                    padding: "16px", 
                    textAlign: "left", 
                    borderBottom: "1px solid #e1e8ed",
                    fontWeight: "600",
                    color: "#495057",
                    fontSize: "14px"
                  }}>
                    Book
                  </th>
                  <th style={{ 
                    padding: "16px", 
                    textAlign: "left", 
                    borderBottom: "1px solid #e1e8ed",
                    fontWeight: "600",
                    color: "#495057",
                    fontSize: "14px"
                  }}>
                    Start Date
                  </th>
                  <th style={{ 
                    padding: "16px", 
                    textAlign: "left", 
                    borderBottom: "1px solid #e1e8ed",
                    fontWeight: "600",
                    color: "#495057",
                    fontSize: "14px"
                  }}>
                    Due Date
                  </th>
                  <th style={{ 
                    padding: "16px", 
                    textAlign: "left", 
                    borderBottom: "1px solid #e1e8ed",
                    fontWeight: "600",
                    color: "#495057",
                    fontSize: "14px"
                  }}>
                    Status
                  </th>
                  <th style={{ 
                    padding: "16px", 
                    textAlign: "center", 
                    borderBottom: "1px solid #e1e8ed",
                    fontWeight: "600",
                    color: "#495057",
                    fontSize: "14px"
                  }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredLibraries.map((record) => {
                  const studentName = getStudentName(record);
                  const bookName = getBookName(record);
                  const startDate = getDate(record.startDate || record.start_date);
                  const endDate = getDate(record.endDate || record.end_date);
                  const recordId = record._id || record.id;
                  
                  const overdue = isOverdue(record.endDate || record.end_date);
                  const dueSoon = isDueSoon(record.endDate || record.end_date);
                  
                  return (
                    <tr key={recordId} style={{ 
                      borderBottom: "1px solid #e1e8ed",
                      backgroundColor: overdue ? "#fff5f5" : dueSoon ? "#fffbf0" : "white"
                    }}>
                      <td style={{ 
                        padding: "16px",
                        fontWeight: "500",
                        color: "#2c3e50"
                      }}>
                        {studentName}
                      </td>
                      <td style={{ padding: "16px" }}>
                        <div>
                          <div style={{ fontWeight: "500", color: "#2c3e50" }}>
                            {bookName}
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: "16px", color: "#6c757d" }}>
                        {startDate.toLocaleDateString()}
                      </td>
                      <td style={{ padding: "16px" }}>
                        <span style={{
                          color: overdue ? "#dc3545" : dueSoon ? "#ffc107" : "#28a745",
                          fontWeight: "500",
                          padding: "4px 8px",
                          borderRadius: "4px",
                          backgroundColor: overdue ? "#ffe6e6" : dueSoon ? "#fff3cd" : "#e6f4ea",
                          fontSize: "14px"
                        }}>
                          {endDate.toLocaleDateString()}
                          {overdue && " ⚠️ Overdue"}
                          {dueSoon && " 🔔 Due Soon"}
                        </span>
                      </td>
                      <td style={{ padding: "16px" }}>
                        <span style={{
                          color: overdue ? "#dc3545" : dueSoon ? "#e67e22" : "#27ae60",
                          fontWeight: "500",
                          fontSize: "14px"
                        }}>
                          {overdue ? "Overdue" : dueSoon ? "Due Soon" : "Active"}
                        </span>
                      </td>
                      <td style={{ 
                        padding: "16px",
                        textAlign: "center"
                      }}>
                        <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                          <button 
                            onClick={() => handleEdit(record)}
                            style={{
                              padding: "8px 12px",
                              backgroundColor: "#ffc107",
                              color: "black",
                              border: "none",
                              borderRadius: "6px",
                              cursor: "pointer",
                              fontSize: "14px",
                              fontWeight: "500",
                              transition: "all 0.2s"
                            }}
                          >
                            ✏️ Edit
                          </button>
                          <button 
                            onClick={() => handleDelete(recordId)}
                            style={{
                              padding: "8px 12px",
                              backgroundColor: "#dc3545",
                              color: "white",
                              border: "none",
                              borderRadius: "6px",
                              cursor: "pointer",
                              fontSize: "14px",
                              fontWeight: "500",
                              transition: "all 0.2s"
                            }}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            
            {filteredLibraries.length === 0 && (
              <div style={{ 
                padding: "60px 20px", 
                textAlign: "center",
                color: "#6c757d"
              }}>
                <div style={{ fontSize: "48px", marginBottom: "16px" }}>📚</div>
                <h4 style={{ 
                  marginBottom: "8px",
                  color: "#495057"
                }}>
                  No library records found
                </h4>
                <p>Create your first library record using the form above.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}