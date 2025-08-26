import { useState } from 'react';
import { ThumbsUp, ThumbsDown, MessageCircle, Clock, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { postsAPI } from '../utils/api';

export interface CommentType {
  _id: string;
  post_id: string;
  author_id: string;
  username?: string;
  text: string;
  created_at: string;
}

export interface PostType {
  _id: string;
  title: string;
  content: string;
  likes: number;
  dislikes: number;
  userReaction?: 'like' | 'dislike' | null;
  createdAt: Date | null;
  username?: string;
}

interface PostProps {
  post: PostType;
  onReaction: (postId: string, reaction: 'like' | 'dislike') => void;
}

function Post({ post, onReaction }: PostProps) {
  const [localReaction, setLocalReaction] = useState(post.userReaction);
  const [localLikes, setLocalLikes] = useState(post.likes || 0);
  const [localDislikes, setLocalDislikes] = useState(post.dislikes || 0);

  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<CommentType[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [newComment, setNewComment] = useState('');

  // Reaction handler (optimistic UI)
  const handleReaction = (reaction: 'like' | 'dislike') => {
    const prevReaction = localReaction;

    if (prevReaction === reaction) {
      setLocalReaction(null);
      reaction === 'like'
        ? setLocalLikes(prev => Math.max(prev - 1, 0))
        : setLocalDislikes(prev => Math.max(prev - 1, 0));
    } else {
      setLocalReaction(reaction);
      if (reaction === 'like') {
        setLocalLikes(prev => prev + 1);
        if (prevReaction === 'dislike') setLocalDislikes(prev => Math.max(prev - 1, 0));
      } else {
        setLocalDislikes(prev => prev + 1);
        if (prevReaction === 'like') setLocalLikes(prev => Math.max(prev - 1, 0));
      }
    }

    onReaction(post._id, reaction);
  };

  // Toggle comments section and fetch comments
  const toggleComments = async () => {
    if (!showComments) {
      setLoadingComments(true);
      try {
        console.log('Fetching comments for post:', post);
        console.log('Fetching comments for post:', post._id);
        const res = await postsAPI.getComments(post._id);
        console.log('Fetched comments:', res.data);
        setComments(res.data);
      } catch (err) {
        console.error('Error fetching comments:', err);
      } finally {
        setLoadingComments(false);
      }
    }
    setShowComments(prev => !prev);
  };

  // Submit a new comment
  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      const res = await postsAPI.addComment(post._id, newComment);
      setComments(prev => [res, ...prev]); // add new comment to top
      setNewComment('');
    } catch (err) {
      console.error('Error adding comment:', err);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center mb-4">
        {post.username && (
          <Link to={`/profile/${post.username}`} className="font-semibold text-blue-600 hover:text-blue-800">
            {post.username}
          </Link>
        )}
        <div className="flex items-center ml-auto text-gray-500 text-sm">
          <Clock size={14} className="mr-1" />
          {post.createdAt ? new Date(post.createdAt).toLocaleString() : ''}
        </div>
      </div>

      {post.title && <h3 className="font-semibold mb-2">{post.title}</h3>}
      <p className="text-gray-800 mb-4">{post.content}</p>

      <div className="flex items-center space-x-6 mb-4">
        <button
          onClick={() => handleReaction('like')}
          className={`flex items-center space-x-2 px-3 py-1 rounded-full transition-colors ${
            localReaction === 'like' ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          <ThumbsUp size={16} />
          <span>{localLikes}</span>
        </button>

        <button
          onClick={() => handleReaction('dislike')}
          className={`flex items-center space-x-2 px-3 py-1 rounded-full transition-colors ${
            localReaction === 'dislike' ? 'bg-red-100 text-red-600' : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          <ThumbsDown size={16} />
          <span>{localDislikes}</span>
        </button>

        <button
          onClick={toggleComments}
          className="flex items-center space-x-2 text-gray-500 hover:text-gray-700"
        >
          <MessageCircle size={16} />
          <span>{showComments ? 'Hide Comments' : 'Comments'}</span>
        </button>
      </div>

      {/* Comments section */}
      {showComments && (
        <div className="mt-4 border-t pt-4 space-y-3">
          {/* New comment input */}
          <div className="flex items-center space-x-2">
            <input
              type="text"
              className="flex-1 border rounded px-3 py-1"
              placeholder="Add a comment..."
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleAddComment(); }}
            />
            <button onClick={handleAddComment} className="p-2 bg-blue-500 rounded text-white hover:bg-blue-600">
              <Send size={16} />
            </button>
          </div>

          {/* Existing comments */}
          {loadingComments ? (
            <div className="text-gray-500 text-sm">Loading comments...</div>
          ) : comments.length === 0 ? (
            <div className="text-gray-500 text-sm">No comments yet.</div>
          ) : (
            comments.map(comment => (
              <div key={comment._id} className="text-sm">
                <span className="font-semibold">{comment.username || 'User'}</span>: {comment.text}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default Post;
