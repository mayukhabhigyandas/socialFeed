import  { useState } from 'react'
import { Send } from 'lucide-react'

interface PostFormProps {
  onSubmit: (content: string) => void
  loading?: boolean
}

function PostForm({ onSubmit, loading }: PostFormProps) {
  const [content, setContent] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (content.trim()) {
      onSubmit(content)
      setContent('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
      <div className="mb-4">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What's on your mind?"
          className="w-full px-3 py-2 border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          rows={3}
          maxLength={280}
        />
      </div>
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-500">
          {280 - content.length} characters remaining
        </span>
        <button
          type="submit"
          disabled={!content.trim() || loading}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send size={16} />
          <span>Post</span>
        </button>
      </div>
    </form>
  )
}

export default PostForm
 