import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaSpinner, FaMapMarkerAlt, FaClock, FaRoute } from 'react-icons/fa';
import api from '../../services/api';
import './FleetRoutes.css';

const FleetRoutes = () => {
  const [routes, setRoutes] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [routesRes, vehiclesRes] = await Promise.all([
        api.get('/routes'),
        api.get('/vehicles')
      ]);
      setRoutes(routesRes.data.routes || []);
      setVehicles(vehiclesRes.data.vehicles || []);
    } catch (error) {
      console.error('Error fetching fleet data:', error);
    } finally {
      setLoading(false);
    }
  };

  const routeCategories = [
    { id: 'all', name: 'All Routes' },
    { id: 'town', name: 'Town' },
    { id: 'rural', name: 'Rural' },
    { id: 'highway', name: 'Highway' },
    { id: 'commercial', name: 'Commercial' },
    { id: 'religious', name: 'Religious' }
  ];

  const filteredRoutes = routes.filter(route => 
    filterType === 'all' || route.category === filterType
  );

  if (loading) {
    return (
      <div className="loading-container">
        <FaSpinner className="spinner" />
        <p>Loading fleet data...</p>
      </div>
    );
  }

  return (
    <div className="fleet-routes-page">
      {/* Hero Section */}
      <section className="fleet-hero">
        <div className="container">
          <motion.div 
            className="hero-content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1>Our Fleet & Routes</h1>
            <p>Discover our extensive network covering 100km radius around Agrippalli</p>
            
            <div className="hero-stats">
              <div className="stat">
                <h3>{vehicles.length}</h3>
                <p>Active Vehicles</p>
              </div>
              <div className="stat">
                <h3>{routes.length}</h3>
                <p>Regular Routes</p>
              </div>
              <div className="stat">
                <h3>100km</h3>
                <p>Coverage Radius</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Route Categories */}
      <section className="route-categories">
        <div className="container">
          <div className="categories-list">
            {routeCategories.map(cat => (
              <button
                key={cat.id}
                className={`category-btn ${filterType === cat.id ? 'active' : ''}`}
                onClick={() => setFilterType(cat.id)}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Routes Grid */}
      <section className="routes-section">
        <div className="container">
          <div className="routes-grid">
            {filteredRoutes.map(route => (
              <motion.div 
                key={route._id}
                className="route-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -5 }}
                onClick={() => setSelectedRoute(route)}
              >
                <div className="route-icon">
                  <FaRoute />
                </div>
                <h3>{route.name}</h3>
                <p className="route-area">{route.area}</p>
                <div className="route-details">
                  <span><FaMapMarkerAlt /> {route.length}</span>
                  <span><FaClock /> {route.duration}</span>
                </div>
                <div className="route-villages">
                  {route.villages?.slice(0, 3).map((village, idx) => (
                    <span key={idx} className="village-tag">{village}</span>
                  ))}
                  {route.villages?.length > 3 && (
                    <span className="village-tag">+{route.villages.length - 3}</span>
                  )}
                </div>
                <div className="route-price">
                  <span className="price">₹{route.price}/day</span>
                  <Link to={`/booking?route=${route._id}`} className="book-btn">
                    Book Now
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default FleetRoutes;