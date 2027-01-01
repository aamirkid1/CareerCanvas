
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import axios from "axios";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
  faCloudArrowUp,
  faFilePdf,
  faFileWord,
  faDownload,
  faEye,
  faTrash,
  faRotate,
  faArrowLeft,
  faFolderOpen,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";

import "./resumeUploadPage.css";

const API = "/api/resumes";

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

const ResumeUploadPage = () => {
  const navigate = useNavigate();

  const replaceInputRef = useRef(null);
  const replaceIdRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [replacing, setReplacing] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [previewUrl, setPreviewUrl] = useState("");
  const [previewName, setPreviewName] = useState("");

  // =====================================
  // FETCH USER RESUMES
  // =====================================

  const fetchResumes = useCallback(async () => {
    try {
      const response = await axios.get(API, {
        headers: getAuthHeaders(),
      });

      setResumes(response.data.resumes || []);

    } catch (err) {
      console.error("Fetch resumes error:", err);

      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to load your resumes."
      );

    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  // =====================================
  // FILE SELECTION
  // =====================================

  const onDrop = (acceptedFiles, rejectedFiles) => {
    setError("");
    setMessage("");

    if (rejectedFiles.length > 0) {
      setError("Please select a PDF or DOCX file smaller than 10 MB.");
      return;
    }

    if (acceptedFiles.length > 0) {
      setSelectedFile(acceptedFiles[0]);
    }
  };

  const {
    getRootProps,
    getInputProps,
    isDragActive,
  } = useDropzone({
    onDrop,
    multiple: false,
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
        ".docx",
      ],
    },
  });

  // =====================================
  // UPLOAD RESUME
  // =====================================

  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select a resume first.");
      return;
    }

    setUploading(true);
    setError("");
    setMessage("");

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await axios.post(
        `${API}/upload`,
        formData,
        {
          headers: getAuthHeaders(),
        }
      );

      setMessage(response.data.message);
      setSelectedFile(null);

      await fetchResumes();

    } catch (err) {
      console.error("Upload error:", err);

      setError(
        err.response?.data?.message ||
        "Resume upload failed. Please try again."
      );

    } finally {
      setUploading(false);
    }
  };

  // =====================================
  // DOWNLOAD RESUME
  // =====================================

  const handleDownload = async (resume) => {
    try {
      setError("");

      const response = await axios.get(
        `${API}/${resume.id}/download`,
        {
          headers: getAuthHeaders(),
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(response.data);

      const link = document.createElement("a");
      link.href = url;
      link.download = resume.filename;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

    } catch (err) {
      console.error("Download error:", err);
      setError("Unable to download this resume.");
    }
  };

  // =====================================
  // PREVIEW RESUME
  // =====================================

  const handlePreview = async (resume) => {
    if (!resume.filename.toLowerCase().endsWith(".pdf")) {
      setError("Preview is currently available for PDF files only. Please download the DOCX file.");
      return;
    }

    try {
      setError("");

      const response = await axios.get(
        `${API}/${resume.id}/preview`,
        {
          headers: getAuthHeaders(),
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data], {
          type: "application/pdf",
        })
      );

      setPreviewUrl(url);
      setPreviewName(resume.filename);

    } catch (err) {
      console.error("Preview error:", err);
      setError("Unable to preview this resume.");
    }
  };

  // =====================================
  // CLOSE PREVIEW
  // =====================================

  const closePreview = () => {
    if (previewUrl) {
      window.URL.revokeObjectURL(previewUrl);
    }

    setPreviewUrl("");
    setPreviewName("");
  };

  // =====================================
  // DELETE RESUME
  // =====================================

  const handleDelete = async (resume) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${resume.filename}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      const response = await axios.delete(
        `${API}/${resume.id}`,
        {
          headers: getAuthHeaders(),
        }
      );

      setMessage(response.data.message);
      await fetchResumes();

    } catch (err) {
      console.error("Delete error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to delete resume."
      );
    }
  };

  // =====================================
  // OPEN REPLACE FILE SELECTOR
  // =====================================

  const openReplaceDialog = (resumeId) => {
    replaceIdRef.current = resumeId;
    replaceInputRef.current?.click();
  };

  // =====================================
  // REPLACE RESUME
  // =====================================

  const handleReplace = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedExtensions = [".pdf", ".docx"];
    const extension = file.name
      .slice(file.name.lastIndexOf("."))
      .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      setError("Only PDF and DOCX files are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must not exceed 10 MB.");
      e.target.value = "";
      return;
    }

    const resumeId = replaceIdRef.current;

    const formData = new FormData();
    formData.append("file", file);

    setReplacing(true);
    setError("");
    setMessage("");

    try {
      const response = await axios.put(
        `${API}/${resumeId}/replace`,
        formData,
        {
          headers: getAuthHeaders(),
        }
      );

      setMessage(response.data.message);
      await fetchResumes();

    } catch (err) {
      console.error("Replace error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to replace resume."
      );

    } finally {
      setReplacing(false);
      e.target.value = "";
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="resume-page">

      {/* HEADER */}
      <header className="resume-header">

        <div
          className="resume-brand"
          onClick={() => navigate("/homepage2")}
        >
          CareerCanvas
        </div>

        <button
          className="resume-back-button"
          onClick={() => navigate("/homepage2")}
        >
          <FontAwesomeIcon icon={faArrowLeft} />
          Back to Dashboard
        </button>

      </header>

      <main className="resume-main">

        {/* PAGE INTRODUCTION */}
        <section className="resume-intro">

          <span className="resume-eyebrow">
            RESUME MANAGEMENT
          </span>

          <h1>
            Manage Your <span>Resumes</span>
          </h1>

          <p>
            Upload, organize and manage your professional
            resumes in one place.
          </p>

        </section>

        {/* UPLOAD SECTION */}
        <section className="resume-upload-section">

          <div className="resume-section-title">
            <div>
              <h2>Upload Your Resume</h2>
              <p>Choose a PDF or DOCX file to get started.</p>
            </div>
          </div>

          <div className="resume-upload-card">

            <div
              {...getRootProps()}
              className={`resume-dropzone ${
                isDragActive ? "drag-active" : ""
              }`}
            >

              <input {...getInputProps()} />

              <div className="resume-upload-icon">
                <FontAwesomeIcon icon={faCloudArrowUp} />
              </div>

              {selectedFile ? (

                <div className="selected-file">

                  <FontAwesomeIcon
                    icon={
                      selectedFile.name.toLowerCase().endsWith(".pdf")
                        ? faFilePdf
                        : faFileWord
                    }
                  />

                  <div>
                    <strong>{selectedFile.name}</strong>
                    <small>
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                    </small>
                  </div>

                </div>

              ) : (

                <>
                  <h3>
                    {isDragActive
                      ? "Drop your resume here"
                      : "Drag & drop your resume here"}
                  </h3>

                  <p>
                    or <strong>browse files</strong> from your computer
                  </p>

                </>

              )}

              <span className="resume-file-info">
                Supported formats: PDF, DOCX · Maximum size: 10 MB
              </span>

            </div>

            {selectedFile && (
              <button
                className="resume-clear-button"
                onClick={() => setSelectedFile(null)}
              >
                Remove selected file
              </button>
            )}

            <button
              className="resume-upload-button"
              onClick={handleUpload}
              disabled={!selectedFile || uploading}
            >
              <FontAwesomeIcon icon={faCloudArrowUp} />

              {uploading ? "Uploading..." : "Upload Resume"}
            </button>

          </div>

        </section>

        {/* MESSAGES */}
        {error && (
          <div className="resume-alert resume-error">
            {error}
          </div>
        )}

        {message && (
          <div className="resume-alert resume-success">
            {message}
          </div>
        )}

        {/* MY RESUMES */}
        <section className="my-resumes-section">

          <div className="resume-list-heading">

            <div>
              <h2>My Resumes</h2>
              <p>All your uploaded resumes in one place.</p>
            </div>

            <span className="resume-count">
              {resumes.length} {resumes.length === 1 ? "Resume" : "Resumes"}
            </span>

          </div>

          {loading ? (

            <div className="resume-empty-state">
              Loading your resumes...
            </div>

          ) : resumes.length === 0 ? (

            <div className="resume-empty-state">

              <FontAwesomeIcon icon={faFolderOpen} />

              <h3>No resumes uploaded yet</h3>

              <p>
                Upload your first resume using the section above.
              </p>

            </div>

          ) : (

            <div className="resume-list">

              {resumes.map((resume) => (

                <div className="resume-item" key={resume.id}>

                  <div className="resume-file-details">

                    <div className="resume-file-icon">

                      <FontAwesomeIcon
                        icon={
                          resume.filename.toLowerCase().endsWith(".pdf")
                            ? faFilePdf
                            : faFileWord
                        }
                      />

                    </div>

                    <div className="resume-file-text">

                      <h3>{resume.filename}</h3>

                      <p>
                        Uploaded on {formatDate(resume.created_at)}
                      </p>

                    </div>

                  </div>

                  <div className="resume-actions">

                    <button
                      className="resume-action preview-action"
                      onClick={() => handlePreview(resume)}
                      title="Preview PDF"
                    >
                      <FontAwesomeIcon icon={faEye} />
                      Preview
                    </button>

                    <button
                      className="resume-action download-action"
                      onClick={() => handleDownload(resume)}
                      title="Download resume"
                    >
                      <FontAwesomeIcon icon={faDownload} />
                      Download
                    </button>

                    <button
                      className="resume-action replace-action"
                      onClick={() => openReplaceDialog(resume.id)}
                      disabled={replacing}
                      title="Replace resume"
                    >
                      <FontAwesomeIcon icon={faRotate} />
                      Replace
                    </button>

                    <button
                      className="resume-action delete-action"
                      onClick={() => handleDelete(resume)}
                      title="Delete resume"
                    >
                      <FontAwesomeIcon icon={faTrash} />
                      Delete
                    </button>

                  </div>

                </div>

              ))}

            </div>

          )}

        </section>

      </main>

      {/* HIDDEN REPLACE INPUT */}
      <input
        ref={replaceInputRef}
        type="file"
        accept=".pdf,.docx"
        style={{ display: "none" }}
        onChange={handleReplace}
      />

      {/* PDF PREVIEW MODAL */}
      {previewUrl && (

        <div className="resume-preview-overlay">

          <div className="resume-preview-modal">

            <div className="resume-preview-header">

              <h3>{previewName}</h3>

              <button onClick={closePreview}>
                <FontAwesomeIcon icon={faXmark} />
              </button>

            </div>

            <iframe
              src={previewUrl}
              title="Resume Preview"
              className="resume-preview-frame"
            />

          </div>

        </div>

      )}

    </div>
  );
};

export default ResumeUploadPage;
