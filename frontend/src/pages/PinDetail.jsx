import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Heart, Bookmark } from 'lucide-react';

const PinDetail = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [pin, setPin] = useState(null);
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    fetchPin();
  }, [id]);

  const fetchPin = async () => {
    const { data } = await axios.get(`http://localhost:5000/api/pins/${id}`);
    setPin(data);
  };

  const handleLike = async () => {
    if (!user) return alert('Login required');
    const config = { headers: { Authorization: `Bearer ${user.token}` } };
    await axios.put(`http://localhost:5000/api/pins/${id}/like`, {}, config);
    fetchPin();
  };

  const handleSave = async () => {
    if (!user) return alert('Login required');
    const config = { headers: { Authorization: `Bearer ${user.token}` } };
    await axios.put(`http://localhost:5000/api/pins/${id}/save`, {}, config);
    alert('Pin saved status toggled in your profile!');
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!user) return alert('Login required');
    if (!commentText) return;
    const config = { headers: { Authorization: `Bearer ${user.token}` } };
    await axios.post(`http://localhost:5000/api/pins/${id}/comment`, { text: commentText }, config);
    setCommentText('');
    fetchPin();
  };

  if (!pin) return <div style={{ textAlign:'center', marginTop:'4rem' }}>Loading pin details...</div>;

  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
      <div className="glass" style={{ display: 'flex', flexWrap: 'wrap', borderRadius: '24px', overflow: 'hidden', maxWidth: '1000px', width: '100%' }}>
        <div style={{ flex: '1 1 500px', backgroundColor: 'black', minHeight: '400px', display: 'flex', alignItems: 'center' }}>
          <img src={pin.imageUrl.startsWith('/uploads') ? `http://localhost:5000${pin.imageUrl}` : pin.imageUrl} alt={pin.title} style={{ width: '100%', maxHeight: '80vh', objectFit: 'contain' }} />
        </div>
        <div style={{ flex: '1 1 350px', padding: '2rem', display: 'flex', flexDirection: 'column', maxHeight: '80vh' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <Heart onClick={handleLike} size={28} style={{ cursor: 'pointer', fill: pin.likes.includes(user?._id) ? 'var(--accent-color)' : 'transparent', color: pin.likes.includes(user?._id) ? 'var(--accent-color)' : 'white' }} />
              <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{pin.likes.length}</span>
            </div>
            <button className="btn-primary" onClick={handleSave} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Bookmark size={18} /> Save</button>
          </div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{pin.title}</h1>
          <p style={{ margin: '1rem 0', color: '#ccc', fontSize: '1.1rem' }}>{pin.description}</p>
          <div style={{ margin: '1rem 0', fontWeight: '600', backgroundColor: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '12px' }}>
            Uploaded by: <Link to={`/profile/${pin.creator.username}`} style={{color: 'white', textDecoration:'underline'}}>{pin.creator.username}</Link>
          </div>
          
          <div style={{ marginTop: '1rem', flex: 1, overflowY: 'auto', paddingRight: '0.5rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Comments ({pin.comments.length})</h3>
            {pin.comments.length === 0 && <p style={{ color: '#aaa', fontStyle: 'italic' }}>No comments yet.</p>}
            {pin.comments.map((c) => (
              <div key={c._id} style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '12px' }}>
                <strong style={{ color: 'var(--accent-color)' }}>{c.user.username}</strong>
                <p style={{ marginTop: '0.4rem' }}>{c.text}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleComment} style={{ display: 'flex', marginTop: '1rem', boxShadow: '0 -10px 20px rgba(0,0,0,0.2)' }}>
            <input 
              type="text" 
              placeholder={user ? "Add a comment..." : "Log in to comment"} 
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              style={{ flex: 1, padding: '1rem', borderRadius: '24px 0 0 24px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'transparent', color:'white', outline:'none' }}
              disabled={!user}
            />
            <button className="btn-primary" style={{ borderRadius: '0 24px 24px 0', border: '1px solid var(--accent-color)' }} disabled={!user}>Post</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PinDetail;
