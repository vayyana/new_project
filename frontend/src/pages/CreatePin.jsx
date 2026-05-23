import React, { useState, useContext, useRef } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, Trash2, ArrowLeft } from 'lucide-react';

const CreatePin = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  if (!user) {
    return (
      <div style={{ textAlign: 'center', marginTop: '6rem', padding: '2rem' }}>
        <div className="glass" style={{ display: 'inline-block', padding: '3rem', borderRadius: '24px', maxWidth: '400px' }}>
          <h2 style={{ marginBottom: '1rem', color: '#ff4a5a' }}>Authentication Required</h2>
          <p style={{ color: '#aaa', marginBottom: '2rem' }}>Please sign in to your Fandary account to start sharing and uploading your pins.</p>
          <button className="btn-primary" onClick={() => navigate('/login')}>Go to Login</button>
        </div>
      </div>
    );
  }

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      processFile(selectedFile);
    }
  };

  const processFile = (selectedFile) => {
    if (!selectedFile.type.startsWith('image/')) {
      setError('Please upload an image file (JPG, PNG, WEBP).');
      return;
    }
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setError('');
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const removeImage = (e) => {
    e.stopPropagation();
    setFile(null);
    setPreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return setError('Please upload a visual asset to create your Pin.');
    
    setIsUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('image', file);

      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };
      await axios.post('http://localhost:5000/api/pins', formData, config);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to publish your Pin. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '3rem auto', padding: '0 2rem' }}>
      {/* Dynamic embedded CSS styling */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .create-pin-card {
          display: flex;
          background: rgba(26, 26, 28, 0.65);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 32px;
          overflow: hidden;
          box-shadow: 0 24px 64px rgba(0, 0, 0, 0.4);
          animation: fadeInUp 0.75s cubic-bezier(0.16, 1, 0.3, 1) both;
          flex-direction: row;
        }

        .upload-section {
          flex: 1.1;
          padding: 2.5rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: rgba(0, 0, 0, 0.15);
          border-right: 1px solid rgba(255, 255, 255, 0.05);
        }

        .form-section {
          flex: 1.3;
          padding: 3rem 2.5rem;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .upload-box {
          width: 100%;
          height: 450px;
          border-radius: 20px;
          border: 2px dashed rgba(255, 255, 255, 0.15);
          background: rgba(255, 255, 255, 0.02);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          position: relative;
          transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
          overflow: hidden;
        }

        .upload-box:hover {
          background: rgba(255, 255, 255, 0.04);
          border-color: var(--accent-color);
          transform: scale(1.005);
        }

        .upload-box.drag-active {
          background: rgba(230, 0, 35, 0.05);
          border-color: var(--accent-color);
        }

        .preview-container {
          width: 100%;
          height: 100%;
          position: relative;
        }

        .preview-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 18px;
        }

        .image-overlay {
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(0, 0, 0, 0.6);
          opacity: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: opacity 0.3s ease;
          border-radius: 18px;
        }

        .preview-container:hover .image-overlay {
          opacity: 1;
        }

        .form-input {
          width: 100%;
          padding: 1rem 1.2rem;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.15);
          background: rgba(0, 0, 0, 0.25);
          color: white;
          font-size: 1rem;
          outline: none;
          transition: all 0.25s ease;
        }

        .form-input:focus {
          border-color: var(--accent-color);
          background: rgba(0, 0, 0, 0.4);
          box-shadow: 0 0 0 3px rgba(230, 0, 35, 0.15);
        }

        .floating-label {
          font-size: 0.85rem;
          color: #aaa;
          font-weight: 500;
          margin-bottom: 0.4rem;
        }

        .back-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          color: #aaa;
          text-decoration: none;
          font-weight: 500;
          margin-bottom: 1.5rem;
          transition: color 0.2s;
          cursor: pointer;
        }

        .back-btn:hover {
          color: white;
        }

        .creator-badge {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          margin-bottom: 2rem;
        }

        .creator-avatar {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: var(--accent-color);
          color: white;
          font-weight: bold;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.1rem;
          border: 1px solid rgba(255,255,255,0.2);
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .create-pin-card {
            flex-direction: column;
          }
          .upload-section {
            border-right: none;
            border-bottom: 1px solid rgba(255, 255, 255, 0.05);
            padding: 1.5rem;
          }
          .upload-box {
            height: 300px;
          }
          .form-section {
            padding: 2rem 1.5rem;
          }
        }
      `}</style>

      {/* Back navigation button */}
      <span onClick={() => navigate(-1)} className="back-btn">
        <ArrowLeft size={18} />
        Back to feed
      </span>

      {/* Main card */}
      <div className="create-pin-card">
        {/* Upload section */}
        <div className="upload-section">
          <div 
            className={`upload-box ${dragActive ? 'drag-active' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              style={{ display: 'none' }}
            />
            {preview ? (
              <div className="preview-container">
                <img src={preview} alt="Pin Preview" className="preview-img" />
                <div className="image-overlay">
                  <button 
                    onClick={removeImage}
                    style={{
                      background: 'rgba(230, 0, 35, 0.9)',
                      color: 'white',
                      border: 'none',
                      padding: '0.8rem 1.5rem',
                      borderRadius: '24px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
                      transition: 'transform 0.2s',
                    }}
                    onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                    onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                  >
                    <Trash2 size={16} />
                    Delete Asset
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.05)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'rgba(255, 255, 255, 0.4)',
                  transition: 'all 0.3s',
                }}>
                  <UploadCloud size={32} />
                </div>
                <div>
                  <p style={{ fontWeight: '600', fontSize: '1.05rem', margin: '0 0 0.4rem 0' }}>Drag & drop an image here</p>
                  <p style={{ color: '#777', fontSize: '0.9rem', margin: '0' }}>Support high-quality JPG, PNG or WEBP formats</p>
                </div>
                <span 
                  className="btn-primary" 
                  style={{ 
                    padding: '0.5rem 1.2rem', 
                    fontSize: '0.9rem', 
                    backgroundColor: 'rgba(255, 255, 255, 0.1)', 
                    color: 'white',
                    marginTop: '0.5rem'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'}
                >
                  Choose File
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Form inputs section */}
        <form onSubmit={handleSubmit} className="form-section">
          <div>
            {/* Creator user badge */}
            <div className="creator-badge">
              <div className="creator-avatar">
                {user.username ? user.username.charAt(0).toUpperCase() : 'U'}
              </div>
              <div>
                <p style={{ fontWeight: '600', margin: '0' }}>{user.username}</p>
                <p style={{ color: '#777', fontSize: '0.8rem', margin: '0' }}>Publishing as Creator</p>
              </div>
            </div>

            {/* Error banner */}
            {error && (
              <div style={{
                color: 'white',
                background: 'rgba(230, 0, 35, 0.25)',
                border: '1px solid rgba(230, 0, 35, 0.4)',
                padding: '0.8rem 1.2rem',
                borderRadius: '12px',
                marginBottom: '1.5rem',
                fontSize: '0.9rem',
              }}>
                ⚠️ {error}
              </div>
            )}

            {/* Form Fields */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <div className="floating-label">Pin Title</div>
                <input 
                  type="text" 
                  placeholder="Add a catchy, descriptive title..." 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="form-input"
                  required
                />
              </div>

              <div>
                <div className="floating-label">Description (Optional)</div>
                <textarea 
                  placeholder="Explain what your Pin is about in detail..." 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="form-input"
                  style={{ height: '120px', resize: 'none' }}
                />
              </div>

              <div>
                <div className="floating-label">Category Filter</div>
                <select 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value)}
                  className="form-input"
                  style={{ cursor: 'pointer' }}
                >
                  <option value="General" style={{ color: 'black' }}>General</option>
                  <option value="Art" style={{ color: 'black' }}>Art</option>
                  <option value="Photography" style={{ color: 'black' }}>Photography</option>
                  <option value="Travel" style={{ color: 'black' }}>Travel</option>
                  <option value="Fashion" style={{ color: 'black' }}>Fashion</option>
                </select>
              </div>
            </div>
          </div>

          {/* Submit button */}
          <button 
            type="submit" 
            className="btn-primary" 
            disabled={isUploading}
            style={{ 
              marginTop: '2.5rem', 
              width: '100%', 
              padding: '1rem', 
              fontSize: '1.1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              opacity: isUploading ? 0.7 : 1,
              cursor: isUploading ? 'not-allowed' : 'pointer'
            }}
          >
            {isUploading ? (
              <>
                <div style={{
                  width: '18px',
                  height: '18px',
                  border: '2px solid rgba(255,255,255,0.3)',
                  borderTopColor: 'white',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite'
                }} />
                Publishing Pin...
              </>
            ) : (
              'Publish Pin'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreatePin;
