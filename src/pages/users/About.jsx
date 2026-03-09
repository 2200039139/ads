import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaSpinner, FaUsers, FaTrophy, FaClock, FaHandshake } from 'react-icons/fa';
import api from '../../services/api';
import './About.css';

const About = () => {
  const [stats, setStats] = useState(null);
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAboutData();
  }, []);

  const fetchAboutData = async () => {
    try {
      const [statsRes, teamRes] = await Promise.all([
        api.get('/about/stats'),
        api.get('/about/team')
      ]);
      setStats(statsRes.data.stats);
      setTeam(teamRes.data.team || []);
    } catch (error) {
      console.error('Error fetching about data:', error);
    } finally {
      setLoading(false);
    }
  };

  const values = [
    { icon: <FaTrophy />, title: 'Excellence', desc: 'We strive for excellence in every campaign' },
    { icon: <FaHandshake />, title: 'Integrity', desc: 'Honest and transparent dealings' },
    { icon: <FaUsers />, title: 'Collaboration', desc: 'Working together to achieve goals' },
    { icon: <FaClock />, title: 'Reliability', desc: 'Consistent and dependable service' }
  ];

  if (loading) {
    return (
      <div className="loading-container">
        <FaSpinner className="spinner" />
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="about-page">
      {/* Hero Section */}
      <section className="about-hero">
        <div className="container">
          <motion.div 
            className="hero-content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1>About AutoRickshaw Ads</h1>
            <p>Pioneering mobile advertising solutions since 2015</p>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card">
              <h3>{stats?.years || '8+'}</h3>
              <p>Years Experience</p>
            </div>
            <div className="stat-card">
              <h3>{stats?.clients || '1000+'}</h3>
              <p>Happy Clients</p>
            </div>
            <div className="stat-card">
              <h3>{stats?.cities || '10+'}</h3>
              <p>Cities Covered</p>
            </div>
            <div className="stat-card">
              <h3>{stats?.campaigns || '500+'}</h3>
              <p>Campaigns Delivered</p>
            </div>
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="story-section">
        <div className="container">
          <div className="story-content">
            <h2>Our Story</h2>
            <p>
              AutoRickshaw Ads was founded in 2015 with a simple idea: to transform auto rickshaws 
              into mobile billboards. What started with 5 vehicles in one city has grown into a 
              fleet of {stats?.vehicles || '500+'} vehicles across {stats?.cities || '10+'} cities.
            </p>
            <p>
              Today, we serve over {stats?.clients || '1000+'} satisfied clients, helping them 
              achieve their marketing goals through innovative mobile advertising.
            </p>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="values-section">
        <div className="container">
          <h2>Our Core Values</h2>
          <div className="values-grid">
            {values.map((value, index) => (
              <div key={index} className="value-card">
                <div className="value-icon">{value.icon}</div>
                <h3>{value.title}</h3>
                <p>{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      {team.length > 0 && (
        <section className="team-section">
          <div className="container">
            <h2>Meet Our Team</h2>
            <div className="team-grid">
              {team.map(member => (
                <div key={member._id} className="team-card">
                  <div className="member-image">
                    <span>{member.name.charAt(0)}</span>
                  </div>
                  <h3>{member.name}</h3>
                  <p className="member-role">{member.role}</p>
                  <p className="member-desc">{member.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default About;