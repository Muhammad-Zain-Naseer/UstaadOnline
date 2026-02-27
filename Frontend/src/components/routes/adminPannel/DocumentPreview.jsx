import React, { useState } from "react";
import "./document_preview.css";

const DocumentPreview = ({ document: docData }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const apiUrl = import.meta.env.VITE_API_URL;

    const handleViewDocument = async () => {
        try {
            setIsLoading(true);
            setError(null);

            let userToken;
            if (typeof window !== 'undefined' && window.document) {
                userToken = document.cookie
                    .split("; ")
                    .find(row => row.startsWith("token="))
                    ?.split("=")[1];
            }

            if (!userToken) {
                throw new Error("Authentication token not found. Please log in again.");
            }

            const response = await fetch(`${apiUrl}/admin/documents/${docData.document_id}`, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${userToken}`
                }
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch document: ${response.status}`);
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            window.open(url, '_blank');

            setIsLoading(false);
        } catch (err) {
            console.error("Error fetching document:", err);
            setError(err.message);
            setIsLoading(false);
        }
    };

    const getFileIcon = (fileName) => {
        const extension = fileName.split('.').pop().toLowerCase();
        switch (extension) {
            case 'pdf':
                return "📄";
            case 'doc':
            case 'docx':
                return "📝";
            case 'jpg':
            case 'jpeg':
            case 'png':
                return "🖼️";
            default:
                return "📎";
        }
    };

    return (
        <div className="document-preview">
            <div className="document-info">
                <span className="document-icon">{getFileIcon(docData.file_name)}</span>
                <span className="document-name">{docData.file_name}</span>
                <span className="document-size">({(docData.file_size / 1024).toFixed(2)} KB)</span>
            </div>

            <button
                className="view-document-btn"
                onClick={handleViewDocument}
                disabled={isLoading}
            >
                {isLoading ? "Loading..." : "View"}
            </button>

            {error && <div className="document-error">Error: {error}</div>}
        </div>
    );
};

export default DocumentPreview;