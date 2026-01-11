import React, { useState } from 'react';
import './App.css';
import axios from 'axios';

const API_URL = 'http://localhost:8000';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [language, setLanguage] = useState('en');

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain'
      ];
      
      if (!allowedTypes.includes(file.type)) {
        setError('Please select a PDF, DOCX, or TXT file');
        setSelectedFile(null);
        return;
      }
      
      setSelectedFile(file);
      setError(null);
      setSuccess(null);
      setAudioUrl(null);
    }
  };

  const handleConvert = async () => {
    if (!selectedFile) {
      setError('Please select a file first');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);
    setAudioUrl(null);

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('language', language);

    try {
      const response = await axios.post(`${API_URL}/convert`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setSuccess('Document converted successfully!');
      setAudioUrl(`${API_URL}${response.data.audio_file}`);
    } catch (err) {
      setError(
        err.response?.data?.detail || 
        'An error occurred during conversion. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (audioUrl) {
      try {
        const response = await fetch(audioUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = 'audio.mp3';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } catch (err) {
        setError('Failed to download audio file');
      }
    }
  };

  return (
    <div className="App">
      <div className="container">
        <h1>📄➡️🔊 Document to Audio Converter</h1>
        <p className="subtitle">
          Upload a document (PDF, DOCX, or TXT) and convert it to audio using text-to-speech
        </p>

        <div className="upload-section">
          <div className="file-input-wrapper">
            <input
              type="file"
              id="file-input"
              accept=".pdf,.docx,.txt"
              onChange={handleFileChange}
              className="file-input"
            />
            <label htmlFor="file-input" className="file-label">
              {selectedFile ? selectedFile.name : 'Choose a file...'}
            </label>
          </div>

          <div className="language-selector">
            <label htmlFor="language-select">Language:</label>
            <select
              id="language-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="language-select"
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
              <option value="it">Italian</option>
              <option value="pt">Portuguese</option>
            </select>
          </div>

          <button
            onClick={handleConvert}
            disabled={loading || !selectedFile}
            className="convert-button"
          >
            {loading ? 'Converting...' : 'Convert to Audio'}
          </button>
        </div>

        {error && (
          <div className="message error">
            <span>⚠️</span> {error}
          </div>
        )}

        {success && (
          <div className="message success">
            <span>✅</span> {success}
          </div>
        )}

        {audioUrl && (
          <div className="download-section">
            <button onClick={handleDownload} className="download-button">
              ⬇️ Download Audio File
            </button>
            <audio controls className="audio-player">
              <source src={audioUrl} type="audio/mpeg" />
              Your browser does not support the audio element.
            </audio>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
