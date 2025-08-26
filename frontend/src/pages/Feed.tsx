import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import PostForm from '../components/PostForm';
import Post, { PostType } from '../components/Post';
import { postsAPI } from '../utils/api';

function Feed() {
  const [posts, setPosts] = useState<PostType[]>([]);
  const [loading, setLoading] = useState(true);
  const [creatingPost, setCreatingPost] = useState(false);
  const [reactingPostId, setReactingPostId] = useState<string | null>(null);

  // Fetch posts from backend
  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await postsAPI.getPosts();
      setPosts(res.data); // backend returns PostWithReactions[]
    } catch (err) {
      console.error('Error fetching posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // Handle post creation
  const handleCreatePost = async (content: string) => {
    setCreatingPost(true);
    try {
      await postsAPI.createPost(content);
      await fetchPosts();
    } catch (err) {
      console.error('Error creating post:', err);
    } finally {
      setCreatingPost(false);
    }
  };

  // Handle reactions
  const handleReaction = async (postId: string, reaction: 'like' | 'dislike') => {
    setReactingPostId(postId);
    try {
      const updatedPost = await postsAPI.reactToPost(postId, reaction);
      setPosts(prevPosts =>
        prevPosts.map(post => (post._id === postId ? { ...post, ...updatedPost } : post))
      );
    } catch (err) {
      console.error('Error reacting to post:', err);
    } finally {
      setReactingPostId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-2xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <PostForm onSubmit={handleCreatePost} loading={creatingPost} />
        </div>

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map(post => (
              <Post key={post._id} post={post} onReaction={handleReaction} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Feed;
