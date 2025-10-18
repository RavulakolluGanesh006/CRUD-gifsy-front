import React, { useEffect, useState } from "react";
import API from "../api";

export default function BookPage() {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState({
    name: "",
    author: "",
    publication: "",
    year: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });

  // Fetch books
  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await API.get("/books");
      setBooks(res.data);
    } catch (error) {
      console.error("Failed to fetch books:", error);
      alert("Error loading books");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  // Handle form submit (create or update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingId) {
        await API.put(`/books/${editingId}`, form);
        alert("Book updated successfully!");
      } else {
        await API.post("/books", form);
        alert("Book added successfully!");
      }

      resetForm();
      fetchBooks();
    } catch (error) {
      console.error("Operation failed:", error);
      alert("Error saving book");
    } finally {
      setLoading(false);
    }
  };

  // Edit
  const handleEdit = (book) => {
    setForm({
      name: book.name,
      author: book.author,
      publication: book.publication,
      year: book.year,
    });
    setEditingId(book._id);
  };

  // Delete
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this book?")) {
      try {
        await API.delete(`/books/${id}`);
        alert("Book deleted successfully!");
        fetchBooks();
      } catch (error) {
        console.error("Delete failed:", error);
        alert("Error deleting book");
      }
    }
  };

  // Reset form
  const resetForm = () => {
    setForm({ name: "", author: "", publication: "", year: "" });
    setEditingId(null);
  };

  // Sort books
  const handleSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  // Search filter
  const filteredBooks = books.filter((b) =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    b.author.toLowerCase().includes(search.toLowerCase()) ||
    b.publication?.toLowerCase().includes(search.toLowerCase())
  );

  // Apply sorting
  const sortedBooks = [...filteredBooks].sort((a, b) => {
    if (!sortConfig.key) return 0;
    
    const aValue = a[sortConfig.key] || '';
    const bValue = b[sortConfig.key] || '';
    
    if (sortConfig.direction === 'ascending') {
      return aValue.toString().localeCompare(bValue.toString());
    } else {
      return bValue.toString().localeCompare(aValue.toString());
    }
  });

  // Get current year for validation
  const currentYear = new Date().getFullYear();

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
          📖 Book Management
        </h1>
        <p style={{ 
          color: "#7f8c8d", 
          fontSize: "16px",
          margin: 0
        }}>
          Manage your book collection with ease
        </p>
      </div>

      {/* Search and Stats */}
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
            placeholder="Search books by title, author, or publication..."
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
          <span>Total: {sortedBooks.length} books</span>
          <span>Showing: {filteredBooks.length}</span>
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
          {editingId ? "✏️ Edit Book" : "📚 Add New Book"}
        </h3>
        
        <form onSubmit={handleSubmit}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "16px",
            marginBottom: "20px"
          }}>
            {/* Book Name */}
            <div>
              <label style={{
                display: "block",
                marginBottom: "6px",
                fontWeight: "500",
                color: "#495057",
                fontSize: "14px"
              }}>
                Book Title *
              </label>
              <input
                placeholder="Enter book title"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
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
              />
            </div>

            {/* Author */}
            <div>
              <label style={{
                display: "block",
                marginBottom: "6px",
                fontWeight: "500",
                color: "#495057",
                fontSize: "14px"
              }}>
                Author *
              </label>
              <input
                placeholder="Enter author name"
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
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

            {/* Publication */}
            <div>
              <label style={{
                display: "block",
                marginBottom: "6px",
                fontWeight: "500",
                color: "#495057",
                fontSize: "14px"
              }}>
                Publication
              </label>
              <input
                placeholder="Enter publication"
                value={form.publication}
                onChange={(e) => setForm({ ...form, publication: e.target.value })}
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

            {/* Year */}
            <div>
              <label style={{
                display: "block",
                marginBottom: "6px",
                fontWeight: "500",
                color: "#495057",
                fontSize: "14px"
              }}>
                Publication Year
              </label>
              <input
                type="number"
                placeholder="YYYY"
                min="1000"
                max={currentYear}
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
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
              {loading ? "⏳" : editingId ? "💾 Update Book" : "➕ Add Book"}
            </button>
            
            {(editingId || form.name || form.author) && (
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

      {/* Books Table */}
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
          backgroundColor: "#f8f9fa",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px"
        }}>
          <h3 style={{ 
            margin: 0,
            color: "#2c3e50",
            fontSize: "18px",
            fontWeight: "600"
          }}>
            📋 Book Collection ({sortedBooks.length})
          </h3>
          
          {sortedBooks.length > 0 && (
            <div style={{ fontSize: "14px", color: "#6c757d" }}>
              Click column headers to sort
            </div>
          )}
        </div>

        {loading ? (
          <div style={{ 
            padding: "40px", 
            textAlign: "center",
            color: "#6c757d"
          }}>
            <div style={{ fontSize: "24px", marginBottom: "8px" }}>⏳</div>
            Loading books...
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
                  <th 
                    style={{ 
                      padding: "16px", 
                      textAlign: "left", 
                      borderBottom: "1px solid #e1e8ed",
                      fontWeight: "600",
                      color: "#495057",
                      fontSize: "14px",
                      cursor: "pointer",
                      userSelect: "none"
                    }}
                    onClick={() => handleSort('name')}
                  >
                    Book Title {sortConfig.key === 'name' && (
                      <span>{sortConfig.direction === 'ascending' ? '↑' : '↓'}</span>
                    )}
                  </th>
                  <th 
                    style={{ 
                      padding: "16px", 
                      textAlign: "left", 
                      borderBottom: "1px solid #e1e8ed",
                      fontWeight: "600",
                      color: "#495057",
                      fontSize: "14px",
                      cursor: "pointer",
                      userSelect: "none"
                    }}
                    onClick={() => handleSort('author')}
                  >
                    Author {sortConfig.key === 'author' && (
                      <span>{sortConfig.direction === 'ascending' ? '↑' : '↓'}</span>
                    )}
                  </th>
                  <th 
                    style={{ 
                      padding: "16px", 
                      textAlign: "left", 
                      borderBottom: "1px solid #e1e8ed",
                      fontWeight: "600",
                      color: "#495057",
                      fontSize: "14px",
                      cursor: "pointer",
                      userSelect: "none"
                    }}
                    onClick={() => handleSort('publication')}
                  >
                    Publication {sortConfig.key === 'publication' && (
                      <span>{sortConfig.direction === 'ascending' ? '↑' : '↓'}</span>
                    )}
                  </th>
                  <th 
                    style={{ 
                      padding: "16px", 
                      textAlign: "left", 
                      borderBottom: "1px solid #e1e8ed",
                      fontWeight: "600",
                      color: "#495057",
                      fontSize: "14px",
                      cursor: "pointer",
                      userSelect: "none"
                    }}
                    onClick={() => handleSort('year')}
                  >
                    Year {sortConfig.key === 'year' && (
                      <span>{sortConfig.direction === 'ascending' ? '↑' : '↓'}</span>
                    )}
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
                {sortedBooks.map((book) => (
                  <tr key={book._id} style={{ 
                    borderBottom: "1px solid #e1e8ed",
                    transition: "background-color 0.2s"
                  }}>
                    <td style={{ 
                      padding: "16px",
                      fontWeight: "500",
                      color: "#2c3e50"
                    }}>
                      {book.name}
                    </td>
                    <td style={{ padding: "16px", color: "#495057" }}>
                      {book.author}
                    </td>
                    <td style={{ padding: "16px", color: "#6c757d" }}>
                      {book.publication || (
                        <span style={{ color: "#bdc3c7", fontStyle: "italic" }}>
                          Not specified
                        </span>
                      )}
                    </td>
                    <td style={{ padding: "16px" }}>
                      {book.year ? (
                        <span style={{
                          color: "#27ae60",
                          fontWeight: "500",
                          padding: "4px 8px",
                          borderRadius: "4px",
                          backgroundColor: "#e6f4ea",
                          fontSize: "14px"
                        }}>
                          {book.year}
                        </span>
                      ) : (
                        <span style={{ color: "#bdc3c7", fontStyle: "italic" }}>
                          Unknown
                        </span>
                      )}
                    </td>
                    <td style={{ 
                      padding: "16px",
                      textAlign: "center"
                    }}>
                      <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                        <button 
                          onClick={() => handleEdit(book)}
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
                          onClick={() => handleDelete(book._id)}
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
                ))}
              </tbody>
            </table>
            
            {sortedBooks.length === 0 && (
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
                  {search ? "No books found" : "No books in collection"}
                </h4>
                <p>
                  {search 
                    ? "Try adjusting your search terms" 
                    : "Add your first book using the form above"
                  }
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}