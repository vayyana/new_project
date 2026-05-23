import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Home = () => {
    const [pins, setPins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const { user } = useContext(AuthContext);

    const categories = ['All', 'General', 'Art', 'Photography', 'Travel', 'Fashion'];

    useEffect(() => {
        const fetchPins = async () => {
            setLoading(true);
            try {
                let url = 'http://localhost:5000/api/pins?';
                if (selectedCategory && selectedCategory !== 'All') {
                    url += `category=${selectedCategory}&`;
                }
                if (searchQuery) {
                    url += `search=${searchQuery}&`;
                }
                const { data } = await axios.get(url);
                setPins(data);
            } catch (error) {
                console.error('Failed to fetch pins', error);
            } finally {
                setLoading(false);
            }
        };
        fetchPins();
    }, [selectedCategory, searchQuery]);

    const handleDelete = async (e, id) => {
        e.stopPropagation();
        if (window.confirm('Are you sure you want to delete this Pin?')) {
            try {
                const config = {
                    headers: {
                        Authorization: `Bearer ${user.token}`,
                    },
                };
                await axios.delete(`http://localhost:5000/api/pins/${id}`, config);
                setPins(pins.filter((pin) => pin._id !== id));
            } catch (error) {
                console.error('Failed to delete pin', error);
                alert(error.response?.data?.message || 'Failed to delete pin');
            }
        }
    };

    return (
        <div style={{ padding: '0 2rem' }}>
            {/* Search and Filter Panel */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '2rem 0', gap: '1rem' }}>
                {/* Text Search Bar */}
                <div style={{ position: 'relative', width: '100%', maxWidth: '600px' }}>
                    <input
                        type="text"
                        placeholder="🔍 Search pins by title..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '0.8rem 1.5rem',
                            borderRadius: '24px',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            color: 'white',
                            fontSize: '1rem',
                            outline: 'none',
                            transition: 'all 0.2s',
                        }}
                        onFocus={(e) => {
                            e.target.style.border = '1px solid var(--accent-color)';
                            e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                        }}
                        onBlur={(e) => {
                            e.target.style.border = '1px solid rgba(255, 255, 255, 0.1)';
                            e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                        }}
                    />
                </div>

                {/* Category Pills */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.8rem', flexWrap: 'wrap' }}>
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            style={{
                                padding: '0.6rem 1.2rem',
                                borderRadius: '24px',
                                border: 'none',
                                fontWeight: '600',
                                cursor: 'pointer',
                                fontSize: '0.95rem',
                                transition: 'all 0.2s ease',
                                backgroundColor: selectedCategory === cat ? 'var(--accent-color)' : 'rgba(255, 255, 255, 0.1)',
                                color: 'white',
                                outline: 'none',
                            }}
                            onMouseEnter={(e) => {
                                if (selectedCategory !== cat) {
                                    e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (selectedCategory !== cat) {
                                    e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                                }
                            }}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', marginTop: '4rem' }}>Loading pins...</div>
            ) : (
                <div className="masonry-grid" style={{ padding: '0' }}>
                    {pins.length === 0 ? (
                        <div style={{ textAlign: 'center', gridColumn: '1 / -1', marginTop: '2rem' }}>
                            No pins yet in this category. Be the first to create one!
                        </div>
                    ) : (
                        pins.map((pin) => (
                            <div key={pin._id} className="masonry-item">
                                <img src={pin.imageUrl.startsWith('/uploads') ? `http://localhost:5000${pin.imageUrl}` : pin.imageUrl} alt={pin.title} />
                                <div className="masonry-overlay">
                                    <div style={{ alignSelf: 'flex-end', display: 'flex', gap: '0.5rem' }}>
                                        {user && <button className="btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.9rem' }}>Save</button>}
                                        {user && pin.creator && user._id === pin.creator._id && (
                                            <button 
                                                className="btn-primary" 
                                                style={{ padding: '0.4rem 1rem', fontSize: '0.9rem', backgroundColor: '#333' }}
                                                onClick={(e) => handleDelete(e, pin._id)}
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </div>
                                    <div>
                                        <span style={{ fontWeight: '600' }}>{pin.title}</span>
                                        {pin.creator && (
                                            <div style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>
                                                by <Link to={`/profile/${pin.creator.username}`} style={{ color: 'white', textDecoration: 'underline', fontWeight: '500' }} onClick={(e) => e.stopPropagation()}>{pin.creator.username}</Link>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default Home;
