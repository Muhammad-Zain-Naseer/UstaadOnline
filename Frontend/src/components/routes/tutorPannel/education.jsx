import React, { useState, useEffect } from "react";
import axios from "axios";
const apiUrl = import.meta.env.VITE_API_URL;

const EducationForm = () => {
  const [educationEntries, setEducationEntries] = useState([]);
  const [errors, setErrors] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [submitStatus, setSubmitStatus] = useState({ message: "", type: "" });
  const [downloadStatus, setDownloadStatus] = useState({ id: null, isLoading: false });
  
  const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
  };

  useEffect(() => {
    fetchEducationData();
  }, []);

  const fetchEducationData = async () => {
    try {
      const token = getCookie('token');
      setIsLoading(true);
      const response = await axios.get(`${apiUrl}/education`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.data && response.data.educationEntries) {
        setEducationEntries(response.data.educationEntries);
      } else {
     
        setEducationEntries([{ 
          id: Date.now(),
          institution: "",
          degree: "",
          field: "",
          startYear: "",
          endYear: "",
          current: false,
          documents: []
        }]);
        setIsEditing(true);
      }
    } catch (error) {
      console.error("Error fetching education data:", error);
      setSubmitStatus({
        message: "Failed to load education data. Please try again later.",
        type: "error"
      });
      
      setEducationEntries([{ 
        id: Date.now(),
        institution: "",
        degree: "",
        field: "",
        startYear: "",
        endYear: "",
        current: false,
        documents: []
      }]);
      setIsEditing(true);
    } finally {
      setIsLoading(false);
    }
  };

  const openDocument = async (documentId, documentName, documentType) => {
    try {
      setDownloadStatus({ id: documentId, isLoading: true });
      const token = getCookie('token');
      
      const response = await axios.get(`${apiUrl}/education/documents/${documentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        responseType: 'blob' 
      });
      
      const blob = new Blob([response.data], { type: response.headers['content-type'] });
      const url = window.URL.createObjectURL(blob);
      

      const canOpenInBrowser = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'].includes(documentType);

      const link = document.createElement('a');
      link.href = url;

      if (canOpenInBrowser) {
        link.target = '_blank';
      } else {
        link.setAttribute('download', documentName);
      }
      
      document.body.appendChild(link);
      link.click();
      
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        document.body.removeChild(link);
      }, 100);
      
    } catch (error) {
      console.error("Error accessing document:", error);
      setSubmitStatus({
        message: "Failed to open the document. Please try again.",
        type: "error"
      });
      
      setTimeout(() => {
        setSubmitStatus({ message: "", type: "" });
      }, 5000);
    } finally {
      setDownloadStatus({ id: null, isLoading: false });
    }
  };

  const handleEducationChange = (index, field, value) => {
    const updatedEntries = [...educationEntries];
    updatedEntries[index][field] = value;
    
    if (field === 'current' && value === true) {
      updatedEntries[index].endYear = '';
    }
    
    setEducationEntries(updatedEntries);
  };

  const handleFileUpload = (index, e) => {
    const files = Array.from(e.target.files);
    if (!files || files.length === 0) return;
    
    const validFiles = files.filter(file => {
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
       
        return false;
      }
      
      if (file.size > 5 * 1024 * 1024) {
       
        return false;
      }
      
      return true;
    });
    
    if (validFiles.length === 0) return;
    
    const updatedEntries = [...educationEntries];

    updatedEntries[index].documents = [
      ...(updatedEntries[index].documents || []),
      ...validFiles.map(file => ({
        id: Date.now() + Math.random().toString(36).substr(2, 9),
        file: file,
        name: file.name,
        size: file.size,
        type: file.type,
        isNew: true 
      }))
    ];
    
    setEducationEntries(updatedEntries);
    
    e.target.value = "";
  };

  const removeDocument = (entryIndex, docIndex) => {
    if (!isEditing) return;
    
    const updatedEntries = [...educationEntries];
    const docToRemove = updatedEntries[entryIndex].documents[docIndex];
    
    if (!docToRemove.isNew && docToRemove.id) {
      if (!updatedEntries[entryIndex].documentsToDelete) {
        updatedEntries[entryIndex].documentsToDelete = [];
      }
      updatedEntries[entryIndex].documentsToDelete.push(docToRemove.id);
    }
    
    updatedEntries[entryIndex].documents.splice(docIndex, 1);
    setEducationEntries(updatedEntries);
  };

  const addEducationEntry = () => {
    if (!isEditing) return;
    
    setEducationEntries([
      ...educationEntries,
      { 
        id: Date.now(), 
        institution: "", 
        degree: "", 
        field: "", 
        startYear: "", 
        endYear: "", 
        current: false,
        documents: [],
        isNew: true 
      }
    ]);
  };

  const removeEducationEntry = (index) => {
    if (!isEditing) return;
    
    const updatedEntries = [...educationEntries];
    const entryToRemove = updatedEntries[index];
    
    if (!entryToRemove.isNew && entryToRemove.id) {
      if (!updatedEntries.entriesToDelete) {
        updatedEntries.entriesToDelete = [];
      }
      updatedEntries.entriesToDelete.push(entryToRemove.id);
    }
    
    updatedEntries.splice(index, 1);
    
    if (updatedEntries.length === 0) {
      updatedEntries.push({ 
        id: Date.now(), 
        institution: "", 
        degree: "", 
        field: "", 
        startYear: "", 
        endYear: "", 
        current: false,
        documents: [],
        isNew: true
      });
    }
    
    setEducationEntries(updatedEntries);
  };

  const validateForm = () => {
    if (!isEditing) return true;
    
    const newErrors = {};

    educationEntries.forEach((entry, index) => {
      if (!entry.institution.trim()) {
        newErrors[`institution_${index}`] = "Institution name is required";
      }
      if (!entry.degree.trim()) {
        newErrors[`degree_${index}`] = "Degree is required";
      }
      if (!entry.startYear) {
        newErrors[`startYear_${index}`] = "Start year is required";
      }
      if (!entry.current && !entry.endYear) {
        newErrors[`endYear_${index}`] = "End year is required for completed education";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const prepareFormData = () => {
    const formData = new FormData();
    
    const entriesForJson = educationEntries.map((entry, entryIndex) => {

      const entryCopy = { ...entry };
      
      if (entryCopy.documents) {
        entryCopy.documents = entryCopy.documents.map((doc, docIndex) => {
          if (doc.isNew) {
            const fileKey = `file_${entryIndex}_${docIndex}`;
            formData.append(fileKey, entry.documents[docIndex].file);
            
            return {
              name: doc.name,
              fileKey: fileKey,
              isNew: true
            };
          } else {
            return {
              id: doc.id,
              name: doc.name,
              size: doc.size,
              type: doc.type
            };
          }
        });
      }
      
      return entryCopy;
    });
    
    formData.append('educationData', JSON.stringify({
      entries: entriesForJson,
      entriesToDelete: educationEntries.entriesToDelete || []
    }));
    
    return formData;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isEditing) {

      if (validateForm()) {
        try {
          const token = getCookie('token');
          setSubmitStatus({ message: "Saving your education information...", type: "info" });
          
          const formData = prepareFormData();
          
          
          const response = await axios.post(`${apiUrl}/education`, formData, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'multipart/form-data'
            }
          });
          
          
          if (response.data && response.data.success) {
            if (response.data.educationEntries && 
                response.data.educationEntries.some(entry => entry.documents && entry.documents.length > 0)) {
              
              setEducationEntries(response.data.educationEntries);
            } else {
              await fetchEducationData();
            }
          }
          
          setIsEditing(false);
          setSubmitStatus({ 
            message: "Education information saved successfully!", 
            type: "success" 
          });
          
          setTimeout(() => {
            setSubmitStatus({ message: "", type: "" });
          }, 5000);
          
        } catch (error) {
          console.error("Error saving education data:", error);
          setSubmitStatus({ 
            message: "Failed to save education information. Please try again.", 
            type: "error" 
          });
        }
      }
    } else {
      setIsEditing(true);
      setSubmitStatus({ message: "", type: "" });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg p-8 shadow-md max-w-3xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Educational Background</h1>
        <button
          type="button"
          onClick={handleSubmit}
          className={`px-4 py-2 rounded-md ${
            isEditing
              ? "bg-green-600 hover:bg-green-700"
              : "bg-blue-600 hover:bg-blue-700"
          } text-white transition-colors duration-300`}
        >
          {isEditing ? "Save Changes" : "Edit Information"}
        </button>
      </div>
      
      {submitStatus.message && (
        <div className={`mb-4 p-3 rounded-md ${
          submitStatus.type === 'success' ? 'bg-green-100 text-green-700' :
          submitStatus.type === 'error' ? 'bg-red-100 text-red-700' :
          'bg-blue-100 text-blue-700'
        }`}>
          {submitStatus.message}
        </div>
      )}
      
      <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
        {educationEntries.map((entry, index) => (
          <div 
            key={entry.id || index} 
            className={`p-5 border rounded-md mb-5 transition-colors duration-200 ${
              isEditing ? "border-blue-200 bg-white" : "border-gray-200 bg-gray-50"
            }`}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Education {index + 1}</h3>
              {isEditing && educationEntries.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeEducationEntry(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  Remove
                </button>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col">
                <label className="text-gray-600 font-medium mb-1">Institution Name *</label>
                <input
                  type="text"
                  value={entry.institution}
                  onChange={(e) => handleEducationChange(index, 'institution', e.target.value)}
                  className={`p-2.5 rounded-md border ${
                    isEditing ? "border-gray-300" : "border-transparent bg-gray-100"
                  }`}
                  placeholder="University or school name"
                  disabled={!isEditing}
                />
                {errors[`institution_${index}`] && (
                  <span className="text-red-500 text-xs mt-1">{errors[`institution_${index}`]}</span>
                )}
              </div>
              
              <div className="flex flex-col">
                <label className="text-gray-600 font-medium mb-1">Degree/Certificate *</label>
                <input
                  type="text"
                  value={entry.degree}
                  onChange={(e) => handleEducationChange(index, 'degree', e.target.value)}
                  className={`p-2.5 rounded-md border ${
                    isEditing ? "border-gray-300" : "border-transparent bg-gray-100"
                  }`}
                  placeholder="B.Sc., M.A., Ph.D., etc."
                  disabled={!isEditing}
                />
                {errors[`degree_${index}`] && (
                  <span className="text-red-500 text-xs mt-1">{errors[`degree_${index}`]}</span>
                )}
              </div>
            </div>
            
            <div className="mt-4">
              <label className="text-gray-600 font-medium mb-1">Field of Study</label>
              <input
                type="text"
                value={entry.field}
                onChange={(e) => handleEducationChange(index, 'field', e.target.value)}
                className={`w-full p-2.5 rounded-md border ${
                  isEditing ? "border-gray-300" : "border-transparent bg-gray-100"
                }`}
                placeholder="Computer Science, Mathematics, etc."
                disabled={!isEditing}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
              <div className="flex flex-col">
                <label className="text-gray-600 font-medium mb-1">Start Year *</label>
                <input
                  type="number"
                  value={entry.startYear}
                  onChange={(e) => handleEducationChange(index, 'startYear', e.target.value)}
                  className={`p-2.5 rounded-md border ${
                    isEditing ? "border-gray-300" : "border-transparent bg-gray-100"
                  }`}
                  placeholder="YYYY"
                  min="1950"
                  max="2025"
                  disabled={!isEditing}
                />
                {errors[`startYear_${index}`] && (
                  <span className="text-red-500 text-xs mt-1">{errors[`startYear_${index}`]}</span>
                )}
              </div>
              
              <div className="flex flex-col">
                <label className="text-gray-600 font-medium mb-1">End Year</label>
                <input
                  type="number"
                  value={entry.endYear}
                  onChange={(e) => handleEducationChange(index, 'endYear', e.target.value)}
                  className={`p-2.5 rounded-md border ${
                    isEditing 
                      ? entry.current ? 'bg-gray-100 border-gray-300' : 'border-gray-300' 
                      : 'border-transparent bg-gray-100'
                  }`}
                  placeholder={entry.current ? "Present" : "YYYY"}
                  min={entry.startYear || "1950"}
                  max="2030"
                  disabled={!isEditing || entry.current}
                />
                {errors[`endYear_${index}`] && (
                  <span className="text-red-500 text-xs mt-1">{errors[`endYear_${index}`]}</span>
                )}
              </div>
            </div>
            
            <div className="mt-4 flex items-center">
              <input
                type="checkbox"
                id={`current_${index}`}
                checked={entry.current}
                onChange={(e) => handleEducationChange(index, 'current', e.target.checked)}
                className="mr-2"
                disabled={!isEditing}
              />
              <label htmlFor={`current_${index}`} className="text-gray-600">
                I am currently studying here
              </label>
            </div>
            
       
            <div className="mt-6 pt-4 border-t border-gray-200">
              <h4 className="text-md font-medium mb-3">Proof of Education</h4>
              
              {isEditing && (
                <div className="mb-4">
                  <input
                    type="file"
                    id={`documents_${index}`}
                    onChange={(e) => handleFileUpload(index, e)}
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png"
                    multiple
                    disabled={!isEditing}
                  />
                  <label
                    htmlFor={`documents_${index}`}
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer border-blue-300 hover:bg-blue-50"
                  >
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <svg className="w-8 h-8 mb-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                      </svg>
                      <p className="mb-1 text-sm text-gray-500">
                        <span className="font-semibold">Click to upload multiple files</span> or drag and drop
                      </p>
                      <p className="text-xs text-gray-500">PDF, JPG or PNG (Max. 5MB each)</p>
                    </div>
                  </label>
                </div>
              )}
              
          
              {entry.documents && entry.documents.length > 0 ? (
                <div className="space-y-3">
                  <h5 className="text-sm font-medium text-gray-700 mb-2">
                    Uploaded Documents ({entry.documents.length})
                  </h5>
                  {entry.documents.map((doc, docIndex) => (
                    <div 
                      key={doc.id || docIndex} 
                      className="flex items-center justify-between p-3 bg-gray-50 border rounded-lg"
                    >
                      <div 
                        className={`flex items-center ${!isEditing ? "cursor-pointer hover:bg-gray-100 w-full rounded-lg" : ""}`}
                        onClick={() => {

                          if (!isEditing && doc.id && !doc.isNew) {
                            openDocument(doc.id, doc.name, doc.type);
                          }
                        }}
                      >
                   
                        {downloadStatus.id === doc.id && downloadStatus.isLoading ? (
                          <div className="w-8 h-8 mr-3 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-blue-500"></div>
                          </div>
                        ) : (
                          <svg className={`w-8 h-8 mr-3 ${!isEditing && doc.id && !doc.isNew ? "text-blue-500" : "text-gray-500"}`} 
                               fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                          </svg>
                        )}
                        
                        <div>
                          <p className={`text-sm font-medium ${!isEditing && doc.id && !doc.isNew ? "text-blue-600" : ""}`}>{doc.name}</p>
                          <p className="text-xs text-gray-500">
                            {doc.size ? `${(doc.size / 1024 / 1024).toFixed(2)} MB` : ""}
                            {!isEditing && doc.id && !doc.isNew && (
                              <span className="ml-1">
                                {(['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'].includes(doc.type)) 
                                  ? "(Click to view)" 
                                  : "(Click to download)"}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                      
                      {isEditing && (
                        <button
                          type="button"
                          onClick={() => removeDocument(index, docIndex)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                          </svg>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">No documents uploaded yet.</p>
              )}
              
              <p className="text-xs text-gray-500 mt-4">
                Upload copies of your diploma, degree certificate, transcript, or other related documents as proof of education
              </p>
            </div>
          </div>
        ))}
        
        {isEditing && (
          <button
            type="button"
            onClick={addEducationEntry}
            className="bg-white text-blue-600 border border-blue-600 py-2 px-4 rounded-md hover:bg-blue-50 transition-colors duration-300"
          >
            + Add Another Education
          </button>
        )}
        
        {isEditing && (
          <div className="flex justify-end mt-6">
            <button
              type="button"
              onClick={handleSubmit}
              className="bg-green-600 text-white py-2.5 px-5 rounded-md hover:bg-green-700 transition-colors duration-300"
            >
              Save Education Information
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

export default EducationForm;