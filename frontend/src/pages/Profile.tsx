import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Calendar, Mail, Edit2, Check, X } from 'lucide-react'
import Navbar from '../components/Navbar'
import Post from '../components/Post'
import { usersAPI, postsAPI } from '../utils/api'

function Profile() {
  const { id } = useParams<{ id: string }>()
  const [userProfile, setUserProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', bio: '' })

  // Fetch user profile
  const fetchUser = async () => {
    if (!id) return setError('Invalid profile ID')
    try {
      setLoading(true)
      const res = await usersAPI.getUserById(id)
      setUserProfile(res.data)
      setFormData({
        name: res.data.name || '',
        email: res.data.email || '',
        bio: res.data.bio || '',
      })
      setError(null)
    } catch (err: any) {
      setError(err.message || 'Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUser()
  }, [id])

  // Update profile (send full object)
  const handleUpdate = async () => {
    if (!id || !userProfile) return
    try {
      const updatedData = {
        ...userProfile,      // keep all existing fields
        name: formData.name, // overwrite editable ones
        bio: formData.bio,
      }

      await usersAPI.updateUser(id, updatedData)
      setEditing(false)
      fetchUser()
    } catch (err) {
      console.error('Failed to update profile:', err)
    }
  }

  // React to posts
  const handleReaction = async (postId: string, reaction: 'like' | 'dislike') => {
    try {
      await postsAPI.reactToPost(postId, reaction)
      fetchUser()
    } catch (err) {
      console.error('Failed to react:', err)
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-gray-600">Loading user profile...</p>
      </div>
    </div>
  )

  if (error) return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="text-center py-8">
        <p className="text-red-500 mb-4">{error}</p>
        <button onClick={fetchUser} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          Retry
        </button>
      </div>
    </div>
  )

  if (!userProfile) return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="text-center py-8 text-gray-500">User not found</div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-2xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Profile Card */}
        <div className="bg-white rounded-lg shadow p-6 mb-8 text-center">
          <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
            {userProfile.name?.charAt(0)?.toUpperCase() || '?'}
          </div>

          {!editing ? (
            <>
              <h1 className="text-2xl font-bold text-gray-900">{userProfile.name}</h1>
              <div className="space-y-3 mt-4">
                <div className="flex items-center justify-center text-gray-600">
                  <Mail size={16} className="mr-2" /> {userProfile.email}
                </div>
                {userProfile.bio && (
                  <div className="text-gray-600 mt-2">{userProfile.bio}</div>
                )}
                {userProfile.created_at && (
                  <div className="flex items-center justify-center text-gray-600">
                    <Calendar size={16} className="mr-2" /> Joined {new Date(userProfile.created_at).toLocaleDateString()}
                  </div>
                )}
              </div>
              <button
                className="mt-4 px-4 py-2 bg-yellow-400 text-white rounded hover:bg-yellow-500 flex items-center mx-auto"
                onClick={() => setEditing(true)}
              >
                <Edit2 size={16} className="mr-2" /> Edit Profile
              </button>
            </>
          ) : (
            <>
              {/* Editable Name */}
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Name"
                className="border rounded px-3 py-2 w-full mb-3"
              />

              {/* Read-only Email */}
              <input
                type="email"
                value={formData.email}
                readOnly
                className="border rounded px-3 py-2 w-full mb-3 bg-gray-100 cursor-not-allowed"
              />

              {/* Editable Bio */}
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Bio"
                className="border rounded px-3 py-2 w-full mb-3"
              />

              <div className="flex justify-center space-x-4 mt-2">
                <button
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 flex items-center"
                  onClick={handleUpdate}
                >
                  <Check size={16} className="mr-2" /> Save
                </button>
                <button
                  className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 flex items-center"
                  onClick={() => setEditing(false)}
                >
                  <X size={16} className="mr-2" /> Cancel
                </button>
              </div>
            </>
          )}
        </div>

        {/* Posts Section */}
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Posts by {userProfile.name}
        </h2>

        <div className="space-y-6">
          {userProfile.posts?.length ? (
            userProfile.posts.map((post: any) => (
              <Post key={post.id} post={post} onReaction={handleReaction} />
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">No posts yet</div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Profile
