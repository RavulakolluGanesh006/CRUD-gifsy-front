import React, { useState, useEffect } from "react";
import API from "../api";

export default function StudentPage() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ name: "", class: "" });
  const [photoFile, setPhotoFile] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [videoPreview, setVideoPreview] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [currentPreview, setCurrentPreview] = useState({ type: "", url: "" });
  const [loading, setLoading] = useState(false);

  // Helper function to get full URL for media files
  const getMediaUrl = (url) => {
    if (!url) return "";
    // If it's already a full URL (like blob URL for previews), return as is
    if (url.startsWith('blob:') || url.startsWith('http')) {
      return url;
    }
    // For server paths, prepend the base URL
    return `http://localhost:5000${url}`;
  };

  // Fetch students
  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await API.get("/students");
      setStudents(res.data);
    } catch (err) {
      console.error("Failed to fetch students:", err);
      alert("Error fetching students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Handle file selection with preview
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate image file type
      if (!file.type.startsWith('image/')) {
        alert("Please select an image file (JPEG, PNG, etc.)");
        e.target.value = "";
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB");
        e.target.value = "";
        return;
      }

      setPhotoFile(file);
      const previewUrl = URL.createObjectURL(file);
      setPhotoPreview(previewUrl);
    } else {
      setPhotoFile(null);
      if (photoPreview) URL.revokeObjectURL(photoPreview);
      setPhotoPreview("");
    }
  };

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate video file type
      if (!file.type.startsWith('video/')) {
        alert("Please select a video file (MP4, MOV, etc.)");
        e.target.value = "";
        return;
      }
      
      // Validate file size (max 50MB)
      if (file.size > 50 * 1024 * 1024) {
        alert("Video size should be less than 50MB");
        e.target.value = "";
        return;
      }

      setVideoFile(file);
      const previewUrl = URL.createObjectURL(file);
      setVideoPreview(previewUrl);
    } else {
      setVideoFile(null);
      if (videoPreview) URL.revokeObjectURL(videoPreview);
      setVideoPreview("");
    }
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("class", form.class);
      if (photoFile) formData.append("photo", photoFile);
      if (videoFile) formData.append("video", videoFile);

      if (editingId) {
        // Update student
        await API.put(`/students/upload/${editingId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("Student updated successfully!");
      } else {
        // Create new student
        await API.post("/students/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("Student created successfully!");
      }

      fetchStudents();
      resetForm();
    } catch (err) {
      console.error("Upload failed:", err);
      alert("Error uploading student data: " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setForm({ name: "", class: "" });
    
    // Clean up object URLs to prevent memory leaks
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    if (videoPreview) URL.revokeObjectURL(videoPreview);
    
    setPhotoFile(null);
    setVideoFile(null);
    setPhotoPreview("");
    setVideoPreview("");
    setEditingId(null);
    
    // Reset file inputs
    const photoInput = document.querySelector('input[type="file"][accept="image/*"]');
    const videoInput = document.querySelector('input[type="file"][accept="video/*"]');
    if (photoInput) photoInput.value = "";
    if (videoInput) videoInput.value = "";
  };

  // Handle edit
  const handleEdit = (student) => {
    setForm({ name: student.name, class: student.class });
    setPhotoPreview(getMediaUrl(student.photoURL));
    setVideoPreview(getMediaUrl(student.videoURL));
    setEditingId(student._id);
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      try {
        await API.delete(`/students/${id}`);
        fetchStudents();
        alert("Student deleted successfully!");
      } catch (err) {
        console.error("Delete failed:", err);
        alert("Error deleting student");
      }
    }
  };

  // Show preview in modal
  const showPreview = (type, url) => {
    if (!url) return;
    setCurrentPreview({ type, url: getMediaUrl(url) });
    setShowPreviewModal(true);
  };

  // Close preview modal
  const closePreview = () => {
    setShowPreviewModal(false);
    setCurrentPreview({ type: "", url: "" });
  };

  const filteredStudents = students.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
      <h2 style={{ color: "#333", marginBottom: "20px" }}>👨‍🎓 Student Management</h2>

      {/* Search */}
      <div style={{ marginBottom: "20px" }}>
        <input
          placeholder="Search students by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: "10px",
            width: "300px",
            border: "1px solid #ddd",
            borderRadius: "4px",
            fontSize: "16px"
          }}
        />
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} style={{ 
        marginBottom: "30px", 
        padding: "20px", 
        border: "1px solid #ddd", 
        borderRadius: "8px",
        backgroundColor: "#f9f9f9"
      }}>
        <h3 style={{ marginBottom: "15px" }}>
          {editingId ? "✏️ Edit Student" : "➕ Add New Student"}
        </h3>
        
        <div style={{ display: "flex", gap: "10px", marginBottom: "15px", flexWrap: "wrap" }}>
          <input
            placeholder="Student Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
            style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "4px", flex: "1", minWidth: "200px" }}
          />
          <input
            placeholder="Class"
            value={form.class}
            onChange={(e) => setForm({ ...form, class: e.target.value })}
            required
            style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "4px", flex: "1", minWidth: "200px" }}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "15px" }}>
          {/* Photo Upload Section */}
          <div>
            <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
              Photo Upload:
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              style={{ marginBottom: "10px" }}
              disabled={loading}
            />
            {photoPreview && (
              <div style={{ marginTop: "10px" }}>
                <p style={{ marginBottom: "5px", fontSize: "14px" }}>Photo Preview:</p>
                <div style={{ position: "relative", display: "inline-block" }}>
                  <img
                    src={photoPreview}
                    alt="preview"
                    style={{ 
                      width: "120px", 
                      height: "120px", 
                      objectFit: "cover",
                      borderRadius: "8px",
                      border: "2px solid #007bff",
                      cursor: "pointer"
                    }}
                    onClick={() => showPreview("image", photoPreview)}
                  />
                  <button
                    type="button"
                    onClick={() => showPreview("image", photoPreview)}
                    style={{
                      position: "absolute",
                      bottom: "5px",
                      right: "5px",
                      background: "rgba(0,0,0,0.7)",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      padding: "2px 8px",
                      fontSize: "12px",
                      cursor: "pointer"
                    }}
                  >
                    View
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Video Upload Section */}
          <div>
            <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
              Video Upload:
            </label>
            <input
              type="file"
              accept="video/*"
              onChange={handleVideoChange}
              style={{ marginBottom: "10px" }}
              disabled={loading}
            />
            {videoPreview && (
              <div style={{ marginTop: "10px" }}>
                <p style={{ marginBottom: "5px", fontSize: "14px" }}>Video Preview:</p>
                <div style={{ position: "relative", display: "inline-block" }}>
                  <video
                    width="120"
                    height="120"
                    style={{
                      borderRadius: "8px",
                      border: "2px solid #28a745",
                      objectFit: "cover",
                      cursor: "pointer"
                    }}
                    onClick={() => showPreview("video", videoPreview)}
                  >
                    <source src={videoPreview} />
                  </video>
                  <button
                    type="button"
                    onClick={() => showPreview("video", videoPreview)}
                    style={{
                      position: "absolute",
                      bottom: "5px",
                      right: "5px",
                      background: "rgba(0,0,0,0.7)",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      padding: "2px 8px",
                      fontSize: "12px",
                      cursor: "pointer"
                    }}
                  >
                    Play
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button 
            type="submit"
            disabled={loading}
            style={{
              padding: "10px 20px",
              backgroundColor: loading ? "#6c757d" : "#007bff",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? "⏳ Processing..." : editingId ? "Update Student" : "Add Student"}
          </button>
          <button 
            type="button" 
            onClick={resetForm}
            disabled={loading}
            style={{
              padding: "10px 20px",
              backgroundColor: "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              opacity: loading ? 0.7 : 1
            }}
          >
            Cancel
          </button>
        </div>
      </form>

      {/* Students Table */}
      <div style={{ overflowX: "auto" }}>
        <table style={{ 
          width: "100%", 
          borderCollapse: "collapse",
          backgroundColor: "white",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
        }}>
          <thead>
            <tr style={{ backgroundColor: "#f8f9fa" }}>
              <th style={{ padding: "12px", textAlign: "left", borderBottom: "2px solid #dee2e6" }}>Name</th>
              <th style={{ padding: "12px", textAlign: "left", borderBottom: "2px solid #dee2e6" }}>Class</th>
              <th style={{ padding: "12px", textAlign: "left", borderBottom: "2px solid #dee2e6" }}>Photo</th>
              <th style={{ padding: "12px", textAlign: "left", borderBottom: "2px solid #dee2e6" }}>Video</th>
              <th style={{ padding: "12px", textAlign: "left", borderBottom: "2px solid #dee2e6" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((s) => (
              <tr key={s._id} style={{ borderBottom: "1px solid #dee2e6" }}>
                <td style={{ padding: "12px" }}>{s.name}</td>
                <td style={{ padding: "12px" }}>{s.class}</td>
                <td style={{ padding: "12px" }}>
                  {s.photoURL ? (
                    <div style={{ position: "relative", display: "inline-block" }}>
                      <img
                        src={getMediaUrl(s.photoURL)}
                        alt={s.name}
                        style={{
                          width: "60px",
                          height: "60px",
                          objectFit: "cover",
                          borderRadius: "6px",
                          cursor: "pointer"
                        }}
                        onClick={() => showPreview("image", s.photoURL)}
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                      <button
                        onClick={() => showPreview("image", s.photoURL)}
                        style={{
                          position: "absolute",
                          bottom: "2px",
                          right: "2px",
                          background: "rgba(0,0,0,0.7)",
                          color: "white",
                          border: "none",
                          borderRadius: "3px",
                          padding: "1px 6px",
                          fontSize: "10px",
                          cursor: "pointer"
                        }}
                      >
                        View
                      </button>
                    </div>
                  ) : (
                    <span style={{ color: "#6c757d" }}>No Photo</span>
                  )}
                </td>
                <td style={{ padding: "12px" }}>
                  {s.videoURL ? (
                    <div style={{ position: "relative", display: "inline-block" }}>
                      <video
                        width="80"
                        height="60"
                        style={{
                          borderRadius: "6px",
                          objectFit: "cover",
                          cursor: "pointer"
                        }}
                        onClick={() => showPreview("video", s.videoURL)}
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      >
                        <source src={getMediaUrl(s.videoURL)} type="video/mp4" />
                      </video>
                      <button
                        onClick={() => showPreview("video", s.videoURL)}
                        style={{
                          position: "absolute",
                          bottom: "2px",
                          right: "2px",
                          background: "rgba(0,0,0,0.7)",
                          color: "white",
                          border: "none",
                          borderRadius: "3px",
                          padding: "1px 6px",
                          fontSize: "10px",
                          cursor: "pointer"
                        }}
                      >
                        Play
                      </button>
                    </div>
                  ) : (
                    <span style={{ color: "#6c757d" }}>No Video</span>
                  )}
                </td>
                <td style={{ padding: "12px" }}>
                  <button 
                    onClick={() => handleEdit(s)}
                    style={{
                      padding: "6px 12px",
                      backgroundColor: "#ffc107",
                      color: "black",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                      marginRight: "5px"
                    }}
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(s._id)}
                    style={{
                      padding: "6px 12px",
                      backgroundColor: "#dc3545",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Preview Modal */}
      {showPreviewModal && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.8)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 1000
        }} onClick={closePreview}>
          <div style={{
            background: "white",
            padding: "20px",
            borderRadius: "8px",
            maxWidth: "90%",
            maxHeight: "90%",
            position: "relative"
          }} onClick={(e) => e.stopPropagation()}>
            <button
              onClick={closePreview}
              style={{
                position: "absolute",
                top: "10px",
                right: "10px",
                background: "#dc3545",
                color: "white",
                border: "none",
                borderRadius: "50%",
                width: "30px",
                height: "30px",
                cursor: "pointer",
                fontSize: "16px"
              }}
            >
              ×
            </button>
            {currentPreview.type === "image" ? (
              <img
                src={currentPreview.url}
                alt="Full preview"
                style={{ maxWidth: "100%", maxHeight: "80vh", borderRadius: "4px" }}
                onError={(e) => {
                  alert("Failed to load image. The file might have been deleted or moved.");
                  closePreview();
                }}
              />
            ) : (
              <video
                controls
                autoPlay
                style={{ maxWidth: "100%", maxHeight: "80vh", borderRadius: "4px" }}
                onError={(e) => {
                  alert("Failed to load video. The file might have been deleted or moved.");
                  closePreview();
                }}
              >
                <source src={currentPreview.url} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            )}
          </div>
        </div>
      )}

      {filteredStudents.length === 0 && (
        <div style={{ textAlign: "center", padding: "40px", color: "#6c757d" }}>
          {loading ? "Loading students..." : "No students found"}
        </div>
      )}
    </div>
  );
}