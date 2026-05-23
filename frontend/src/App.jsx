import React, { useContext } from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import { Compass, User as UserIcon, Plus } from 'lucide-react'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import CreatePin from './pages/CreatePin'
import Profile from './pages/Profile'
import { AuthContext } from './context/AuthContext'

function App() {
  const { user, logout } = useContext(AuthContext);
  return (
    <>
      <nav className="glass">
        <Link to="/" className="logo">
          <Compass size={28} />
          Fandary
        </Link>
        <div className="nav-links">
          <Link to="/">Home</Link>
          {user && <Link to="/create">Create</Link>}
          {user ? (
            <>
              <button className="btn-primary" style={{ padding: '0.5rem 1rem' }} onClick={logout}>Logout</button>
              <Link to={`/profile/${user.username}`} style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                  <UserIcon />
                </div>
              </Link>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register"><button className="btn-primary">Sign Up</button></Link>
            </>
          )}
        </div>
      </nav>

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/create" element={<CreatePin />} />
          <Route path="/profile/:username" element={<Profile />} />
        </Routes>
      </main>
    </>
  )
}

export default App
