import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaSpinner, FaCalendarAlt, FaUser, FaTag } from 'react-icons/fa';
import api from '../../services/api';
// import './Blog.css';

const Blog = () => {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    fetchBlogData();
  }, []);

  const fetchBlogData = async () => {
    try {
      const [postsRes, categoriesRes] = await Promise.all([
        api.get('/blog/posts'),
        api.get('/blog/categories')
      ]);
      setPosts(postsRes.data.posts || []);
      setCategories(categoriesRes.data.categories || []);
    } catch (error) {
      console.error('Error fetching blog data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPosts = selectedCategory === 'all' 
    ? posts 
    : posts.filter(post => post.category === selectedCategory);

  if (loading) {
    return (
      <div className="loading-container">
        <FaSpinner className="spinner" />
        <p>Loading articles...</p>
      </div>
    );
  }

  return (
    <div className="blog-page">
      {/* Hero Section */}
      <section className="blog-hero">
        <div className="container">
          <motion.div 
            className="hero-content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1>Blog & Resources</h1>
            <p>Insights, tips, and guides for mobile advertising</p>
          </motion.div>
        </div>
      </section>

      <div className="container">
        <div className="blog-layout">
          {/* Sidebar */}
          <aside className="blog-sidebar">
            <div className="sidebar-widget">
              <h3>Categories</h3>
              <ul className="category-list">
                <li>
                  <button 
                    className={selectedCategory === 'all' ? 'active' : ''}
                    onClick={() => setSelectedCategory('all')}
                  >
                    All Posts
                  </button>
                </li>
                {categories.map(cat => (
                  <li key={cat.id}>
                    <button
                      className={selectedCategory === cat.id ? 'active' : ''}
                      onClick={() => setSelectedCategory(cat.id)}
                    >
                      {cat.name} ({cat.count})
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="sidebar-widget">
              <h3>Popular Tags</h3>
              <div className="tags-cloud">
                {['Advertising', 'Marketing', 'ROI', 'Local Business', 'Tips', 'Success'].map(tag => (
                  <span key={tag} className="tag">#{tag}</span>
                ))}
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="blog-main">
            <div className="posts-grid">
              {filteredPosts.map((post, index) => (
                <motion.article 
                  key={post._id}
                  className="post-card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="post-image">
                    <img src={post.image || '/api/placeholder/400/300'} alt={post.title} />
                  </div>
                  <div className="post-content">
                    <div className="post-meta">
                      <span><FaCalendarAlt /> {new Date(post.date).toLocaleDateString()}</span>
                      <span><FaUser /> {post.author}</span>
                      <span><FaTag /> {post.category}</span>
                    </div>
                    <h2>{post.title}</h2>
                    <p className="post-excerpt">{post.excerpt}</p>
                    <Link to={`/blog/${post.slug}`} className="read-more">
                      Read More →
                    </Link>
                  </div>
                </motion.article>
              ))}
            </div>

            {filteredPosts.length === 0 && (
              <div className="no-posts">
                <p>No articles found in this category.</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Blog;