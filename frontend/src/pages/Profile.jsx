import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const Profile = () => {
    const { username } = useParams();
    const { user: currentUser } = useContext(AuthContext);

    const [profileUser, setProfileUser] = useState(null);
    const [createdPins, setCreatedPins] = useState([]);
    const [savedPins, setSavedPins] = useState([]);
    const [activeTab, setActiveTab] = useState('created'); // 'created' or 'saved'
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            setLoading(true);
            setError('');
            try {
                const { data } = await axios.get(`http://localhost:5000/api/users/${username}`);
                setProfileUser(data.user);
                setCreatedPins(data.createdPins || []);
                setSavedPins(data.savedPins || []);
            } catch (err) {
                console.error('Failed to fetch profile', err);
                setError(err.response?.data?.message || 'Failed to load profile');
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [username]);

    if (loading) return <div style={{ textAlign: 'center', marginTop: '4rem' }}>Loading profile...</div>;
    if (error) return <div style={{ textAlign: 'center', marginTop: '4rem', color: 'var(--accent-color)' }}>{error}</div>;
    if (!profileUser) return <div style={{ textAlign: 'center', marginTop: '4rem' }}>User not found</div>;

    const displayPins = activeTab === 'created' ? createdPins : savedPins;

    // Get first letter of username for avatar fallback
    const userInitial = profileUser.username ? profileUser.username.charAt(0).toUpperCase() : '?';

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
            {/* Header section */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '3rem', gap: '0.8rem' }}>
                <div style={{
                    width: '120px',
                    height: '120px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '3rem',
                    fontWeight: '700',
                    color: 'var(--accent-color)',
                    border: '3px solid rgba(255, 255, 255, 0.2)',
                    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)'
                }}>
                    {profileUser.avatar ? (
                        <img src={profileUser.avatar} alt={profileUser.username} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                        userInitial
                    )}
                </div>
                <h1 style={{ fontSize: '2.5rem', fontWeight: '700', margin: '0' }}>{profileUser.username}</h1>
                <p style={{ color: '#aaa', margin: '0', fontSize: '1rem' }}>@{profileUser.username.toLowerCase()}</p>
                {currentUser && currentUser._id === profileUser._id && (
                    <p style={{ color: '#777', margin: '0', fontSize: '0.9rem' }}>{profileUser.email}</p>
                )}
            </div>

            {/* Tabs selector */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem', marginBottom: '2rem' }}>
                <button
                    onClick={() => setActiveTab('created')}
                    style={{
                        padding: '0.6rem 1.5rem',
                        borderRadius: '24px',
                        border: 'none',
                        fontWeight: '600',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        transition: 'all 0.2s ease',
                        backgroundColor: activeTab === 'created' ? 'white' : 'transparent',
                        color: activeTab === 'created' ? 'black' : 'white',
                        outline: 'none',
                    }}
                >
                    Created ({createdPins.length})
                </button>
                <button
                    onClick={() => setActiveTab('saved')}
                    style={{
                        padding: '0.6rem 1.5rem',
                        borderRadius: '24px',
                        border: 'none',
                        fontWeight: '600',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        transition: 'all 0.2s ease',
                        backgroundColor: activeTab === 'saved' ? 'white' : 'transparent',
                        color: activeTab === 'saved' ? 'black' : 'white',
                        outline: 'none',
                    }}
                >
                    Saved ({savedPins.length})
                </button>
            </div>

            {/* Pins Grid */}
            <div className="masonry-grid" style={{ padding: '0' }}>
                {displayPins.length === 0 ? (
                    <div style={{ textAlign: 'center', gridColumn: '1 / -1', marginTop: '2rem', color: '#888' }}>
                        {activeTab === 'created' 
                            ? "No created pins yet." 
                            : "No saved pins yet."}
                    </div>
                ) : (
                    displayPins.map((pin) => (
                        <div key={pin._id} className="masonry-item">
                            <img src={pin.imageUrl.startsWith('/uploads') ? `http://localhost:5000${pin.imageUrl}` : pin.imageUrl} alt={pin.title} />
                            <div className="masonry-overlay">
                                <div>
                                    <span style={{ fontWeight: '600' }}>{pin.title}</span>
                                    {pin.creator && <div style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>by {pin.creator.username}</div>}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Profile;
