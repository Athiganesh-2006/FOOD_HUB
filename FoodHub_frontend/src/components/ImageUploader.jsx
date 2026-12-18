import { useState, useRef } from "react";
import api from "../api/client";

/**
 * Senior UI/UX ImageUploader Component
 *
 * Supports drag-and-drop, click-to-browse, instant preview,
 * upload progress indication, and image removal/replacement.
 *
 * Props:
 *  - value: current image URL (string)
 *  - onChange: callback with new image URL
 *  - folder: "foods" | "shops" (default "foods")
 *  - label: string label for the field
 *  - helperText: format & size guidelines
 *  - aspectRatio: "4/3" | "16/9" | "1/1"
 */
const ImageUploader = ({
  value,
  onChange,
  folder = "foods",
  label = "Image",
  helperText = "Recommended: JPG, PNG, WEBP up to 5MB",
  aspectRatio = "4/3",
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const handleFileUpload = async (file) => {
    // Basic client-side validation
    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/svg+xml"];
    if (!validTypes.includes(file.type)) {
      setUploadError("Invalid file type. Please upload a JPG, PNG, or WEBP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError("File is too large. Maximum size is 5MB.");
      return;
    }

    setUploadError("");
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const response = await api.post("/api/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const uploadedUrl = response.data?.url;
      if (uploadedUrl) {
        onChange(uploadedUrl);
      } else {
        throw new Error("No URL returned from server");
      }
    } catch (err) {
      setUploadError(err.message || "Failed to upload image. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    onChange("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="image-uploader-wrapper">
      {label && <label className="uploader-label">{label}</label>}

      {value ? (
        /* Preview State */
        <div className="image-uploader-preview-container">
          <div
            className="uploader-preview-box"
            style={{ aspectRatio: aspectRatio }}
          >
            <img
              src={value}
              alt="Uploaded preview"
              className="uploader-preview-img"
            />
            <div className="uploader-preview-overlay">
              <button
                type="button"
                className="uploader-overlay-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: "middle", marginRight: 5 }}>
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                  <circle cx="12" cy="13" r="4"></circle>
                </svg>
                Change Photo
              </button>
              <button
                type="button"
                className="uploader-overlay-btn remove"
                onClick={handleRemove}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: "middle", marginRight: 5 }}>
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
                Remove
              </button>
            </div>
          </div>
          <span className="uploader-url-hint">{value}</span>
        </div>
      ) : (
        /* Empty / Dropzone State */
        <div
          className={`image-dropzone ${isDragging ? "dragging" : ""} ${
            uploading ? "uploading" : ""
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !uploading && fileInputRef.current?.click()}
        >
          {uploading ? (
            <div className="uploader-loading-state">
              <div className="uploader-spinner"></div>
              <p>Uploading to server...</p>
            </div>
          ) : (
            <div className="dropzone-content">
              <div className="dropzone-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="17 8 12 3 7 8"></polyline>
                  <line x1="12" y1="3" x2="12" y2="15"></line>
                </svg>
              </div>
              <p className="dropzone-title">
                <strong>Click to browse</strong> or drag & drop photo here
              </p>
              <span className="dropzone-hint">{helperText}</span>
            </div>
          )}
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        style={{ display: "none" }}
        onChange={handleFileSelect}
      />

      {uploadError && (
        <p className="uploader-error-text">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: "middle", marginRight: 5 }}>
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          {uploadError}
        </p>
      )}
    </div>
  );
};

export default ImageUploader;

