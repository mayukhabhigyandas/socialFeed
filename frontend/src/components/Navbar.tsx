import  { Link } from 'react-router-dom'
import { User, LogOut } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useEffect } from 'react';

function Navbar() {
  const { user, logout } = useAuth()
  
  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/feed" className="text-xl font-bold text-blue-600">
              SocialFeed
            </Link>
          </div>
          
          <div className="flex items-center space-x-4">
            <Link
              to={`/profile/${user?.id}`}
              className="flex items-center space-x-1 text-gray-700 hover:text-blue-600"
            >
              <User size={20} />
              <span>My Profile</span>
            </Link>
            <button
              onClick={logout}
              className="flex items-center space-x-1 text-gray-700 hover:text-red-600"
            >
              <LogOut size={20} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
 