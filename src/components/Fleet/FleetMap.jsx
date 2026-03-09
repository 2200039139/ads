import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  FaMapMarkerAlt, 
  FaRoute, 
  FaCircle, 
  FaPlay, 
  FaPause, 
  FaMotorcycle,
  FaTree,
  FaTractor,
  FaHome,
  FaChurch,
  FaSchool,
  FaStore,
  FaWater,
  FaMountain
} from 'react-icons/fa';
import './FleetMap.css';

const FleetMap = ({ routes, selectedRoute }) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [selectedMarker, setSelectedMarker] = useState(null);

  // Extended routes covering Agrippalli and nearby villages (up to 100km radius)
  const extendedRoutes = [
    {
      id: 1,
      name: 'Agrippalli Main Route',
      description: 'Covers Agrippalli town center and surrounding residential areas',
      length: '45 km',
      duration: '3.5 hrs',
      stops: 28,
      category: 'town',
      path: 'M 150,100 L 200,120 L 250,100 L 300,130 L 350,110 L 400,140 L 450,120 L 500,150'
    },
    {
      id: 2,
      name: 'Village Cluster - North',
      description: 'Connects Agrippalli to 12 northern villages including Ramapuram, Krishnapuram',
      length: '85 km',
      duration: '6 hrs',
      stops: 42,
      category: 'rural',
      path: 'M 180,250 L 230,220 L 280,250 L 330,220 L 380,250 L 430,220 L 480,250 L 530,220'
    },
    {
      id: 3,
      name: 'Village Cluster - South',
      description: 'Covers southern villages: Lakshmipuram, Govindapuram, Sivan Kovil',
      length: '78 km',
      duration: '5.5 hrs',
      stops: 38,
      category: 'rural',
      path: 'M 200,400 L 250,430 L 300,400 L 350,430 L 400,400 L 450,430 L 500,400 L 550,430'
    },
    {
      id: 4,
      name: 'Village Cluster - East',
      description: 'East corridor connecting 15 villages, weekly market routes',
      length: '92 km',
      duration: '6.5 hrs',
      stops: 45,
      category: 'rural',
      path: 'M 120,500 L 170,470 L 220,500 L 270,470 L 320,500 L 370,470 L 420,500 L 470,470'
    },
    {
      id: 5,
      name: 'Village Cluster - West',
      description: 'Western villages including Annanagar, Periyakulam, forest fringe areas',
      length: '88 km',
      duration: '6 hrs',
      stops: 40,
      category: 'rural',
      path: 'M 90,350 L 140,380 L 190,350 L 240,380 L 290,350 L 340,380 L 390,350 L 440,380'
    },
    {
      id: 6,
      name: 'Highway Corridor',
      description: '100km stretch connecting Agrippalli to district headquarters',
      length: '100 km',
      duration: '7 hrs',
      stops: 35,
      category: 'highway',
      path: 'M 50,600 L 150,580 L 250,600 L 350,580 L 450,600 L 550,580 L 650,600'
    }
  ];

  const villages = [
    // North Cluster
    { name: 'Ramapuram', top: '18%', left: '28%', type: 'village' },
    { name: 'Krishnapuram', top: '15%', left: '38%', type: 'village' },
    { name: 'Venkatagiri', top: '12%', left: '48%', type: 'village' },
    { name: 'Thirumalai', top: '17%', left: '58%', type: 'village' },
    { name: 'Narasimhapura', top: '14%', left: '68%', type: 'village' },
    
    // South Cluster
    { name: 'Lakshmipuram', top: '78%', left: '32%', type: 'village' },
    { name: 'Govindapuram', top: '82%', left: '42%', type: 'village' },
    { name: 'Sivan Kovil', top: '85%', left: '52%', type: 'temple' },
    { name: 'Mariamman Kovil', top: '80%', left: '62%', type: 'temple' },
    { name: 'Pillaiyar Kovil', top: '83%', left: '72%', type: 'temple' },
    
    // East Cluster
    { name: 'Pudhukottai', top: '45%', left: '82%', type: 'village' },
    { name: 'Kallakurichi', top: '48%', left: '88%', type: 'village' },
    { name: 'Weekly Market', top: '52%', left: '85%', type: 'market' },
    { name: 'Paddy Fields', top: '55%', left: '92%', type: 'farm' },
    { name: 'Sugarcane Farms', top: '58%', left: '95%', type: 'farm' },
    
    // West Cluster
    { name: 'Annanagar', top: '38%', left: '12%', type: 'village' },
    { name: 'Periyakulam', top: '42%', left: '8%', type: 'village' },
    { name: 'Forest Checkpost', top: '35%', left: '5%', type: 'forest' },
    { name: 'Eco Tourism', top: '30%', left: '10%', type: 'tourist' },
    { name: 'Lake View', top: '28%', left: '15%', type: 'water' },
    
    // Highway Corridor
    { name: 'Bus Stand', top: '62%', left: '25%', type: 'transport' },
    { name: 'Railway Station', top: '65%', left: '45%', type: 'transport' },
    { name: 'District HQ', top: '68%', left: '75%', type: 'city' },
    { name: 'Industrial Estate', top: '72%', left: '85%', type: 'industry' }
  ];

  const displayRoutes = extendedRoutes;

  return (
    <motion.div 
      className="fleet-map"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <div className="map-container">
        <div className="map-header">
          <div className="map-controls">
            <button 
              className={`animate-btn ${isAnimating ? 'active' : ''}`}
              onClick={() => setIsAnimating(!isAnimating)}
            >
              {isAnimating ? <FaPause /> : <FaPlay />}
              {isAnimating ? 'Stop Animation' : 'Show Fleet Movement'}
            </button>
            <div className="map-legend">
              <div className="legend-item">
                <FaMotorcycle className="legend-icon active-fleet" />
                <span>Agrippalli Fleet</span>
              </div>
              <div className="legend-item">
                <FaRoute className="legend-icon route" />
                <span>Village Routes (100km)</span>
              </div>
              <div className="legend-item">
                <FaMapMarkerAlt className="legend-icon hotspot" />
                <span>Villages & Landmarks</span>
              </div>
              <div className="legend-item">
                <FaTree className="legend-icon rural" />
                <span>Rural Areas</span>
              </div>
            </div>
          </div>
        </div>

        <div className="map-placeholder">
          {/* Rural Background */}
          <div className="rural-background">
            <div className="grid-lines"></div>
            <div className="topography"></div>
            
            {/* Fields and Farms */}
            <div className="farmlands">
              <div className="field-pattern" style={{ top: '10%', left: '15%' }}></div>
              <div className="field-pattern" style={{ top: '20%', left: '75%' }}></div>
              <div className="field-pattern" style={{ top: '60%', left: '10%' }}></div>
              <div className="field-pattern" style={{ top: '70%', left: '85%' }}></div>
            </div>

            {/* Water Bodies */}
            <div className="water-bodies">
              <div className="lake" style={{ top: '25%', left: '18%' }}></div>
              <div className="pond" style={{ top: '55%', left: '88%' }}></div>
              <div className="river" style={{ top: '40%', left: '50%' }}></div>
            </div>

            {/* Main Town - Agrippalli */}
            <div className="town-center" style={{ top: '50%', left: '50%' }}>
              <div className="town-pulse"></div>
              <span className="town-label">Agrippalli</span>
            </div>

            {/* All Villages */}
            {villages.map((village, index) => (
              <div 
                key={index}
                className={`village-marker ${village.type}`}
                style={{ top: village.top, left: village.left }}
              >
                {village.type === 'temple' && <FaChurch className="village-icon" />}
                {village.type === 'village' && <FaHome className="village-icon" />}
                {village.type === 'market' && <FaStore className="village-icon" />}
                {village.type === 'farm' && <FaTractor className="village-icon" />}
                {village.type === 'forest' && <FaTree className="village-icon" />}
                {village.type === 'water' && <FaWater className="village-icon" />}
                {village.type === 'transport' && <FaRoute className="village-icon" />}
                {village.type === 'city' && <FaMapMarkerAlt className="village-icon" />}
                {village.type === 'industry' && <FaMapMarkerAlt className="village-icon" />}
                {village.type === 'tourist' && <FaMountain className="village-icon" />}
                <span className="village-label">{village.name}</span>
              </div>
            ))}

            {/* Route Lines */}
            <svg className="route-svg">
              {displayRoutes.map((route) => (
                <path 
                  key={route.id}
                  className={`route-path ${selectedRoute?.id === route.id ? 'selected' : ''} ${route.category}`}
                  d={route.path}
                />
              ))}
              {/* Connecting paths between villages */}
              <path className="connector-path" d="M 250,100 L 230,120 L 210,140" />
              <path className="connector-path" d="M 400,140 L 380,160 L 360,180" />
              <path className="connector-path" d="M 480,250 L 460,270 L 440,290" />
            </svg>

            {/* Fleet Vehicles */}
            <div className={`fleet-vehicles ${isAnimating ? 'animating' : ''}`}>
              <div className="vehicle-marker" style={{ top: '48%', left: '52%' }}>
                <FaMotorcycle className="vehicle-icon" />
              </div>
              <div className="vehicle-marker" style={{ top: '18%', left: '28%' }}>
                <FaMotorcycle className="vehicle-icon" />
              </div>
              <div className="vehicle-marker" style={{ top: '78%', left: '32%' }}>
                <FaMotorcycle className="vehicle-icon" />
              </div>
              <div className="vehicle-marker" style={{ top: '45%', left: '82%' }}>
                <FaMotorcycle className="vehicle-icon" />
              </div>
              <div className="vehicle-marker" style={{ top: '38%', left: '12%' }}>
                <FaMotorcycle className="vehicle-icon" />
              </div>
              <div className="vehicle-marker" style={{ top: '62%', left: '25%' }}>
                <FaMotorcycle className="vehicle-icon" />
              </div>
              <div className="vehicle-marker" style={{ top: '82%', left: '42%' }}>
                <FaMotorcycle className="vehicle-icon" />
              </div>
              <div className="vehicle-marker" style={{ top: '28%', left: '68%' }}>
                <FaMotorcycle className="vehicle-icon" />
              </div>
            </div>

            {/* Coverage Radius - 100km */}
            <div className="coverage-radius">
              <div className="radius-circle"></div>
              <span className="radius-label">100km Coverage</span>
            </div>
          </div>
        </div>

        <div className="map-footer">
          <div className="coverage-badge">
            <span className="badge">Agrippalli + 40 Villages</span>
            <span className="badge">100km Radius</span>
            <span className="badge">6 Rural Clusters</span>
            <span className="badge">Daily Market Routes</span>
          </div>
          <div className="map-actions">
            <button className="map-action-btn">View Route Schedule</button>
            <button className="map-action-btn">Download Village Map</button>
          </div>
        </div>
      </div>

      {/* Route Info Panel */}
      {selectedRoute && (
        <motion.div 
          className="route-info-panel"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h4>{selectedRoute.name}</h4>
          <p>{selectedRoute.description}</p>
          <div className="route-stats rural-stats">
            <div className="stat">
              <span>Distance</span>
              <strong>{selectedRoute.length}</strong>
            </div>
            <div className="stat">
              <span>Duration</span>
              <strong>{selectedRoute.duration}</strong>
            </div>
            <div className="stat">
              <span>Villages</span>
              <strong>{selectedRoute.stops}</strong>
            </div>
            <div className="stat">
              <span>Type</span>
              <strong className="route-type">{selectedRoute.category}</strong>
            </div>
          </div>
          <div className="village-list">
            <span>Key villages on route:</span>
            <div className="village-tags">
              {selectedRoute.id === 1 && (
                <>
                  <span>Agrippalli Town</span>
                  <span>Bus Stand</span>
                  <span>Market</span>
                </>
              )}
              {selectedRoute.id === 2 && (
                <>
                  <span>Ramapuram</span>
                  <span>Krishnapuram</span>
                  <span>Venkatagiri</span>
                </>
              )}
              {selectedRoute.id === 3 && (
                <>
                  <span>Lakshmipuram</span>
                  <span>Govindapuram</span>
                  <span>Sivan Kovil</span>
                </>
              )}
              {selectedRoute.id === 4 && (
                <>
                  <span>Pudhukottai</span>
                  <span>Kallakurichi</span>
                  <span>Weekly Market</span>
                </>
              )}
              {selectedRoute.id === 5 && (
                <>
                  <span>Annanagar</span>
                  <span>Periyakulam</span>
                  <span>Forest Area</span>
                </>
              )}
              {selectedRoute.id === 6 && (
                <>
                  <span>District HQ</span>
                  <span>Industrial Estate</span>
                  <span>Railway Station</span>
                </>
              )}
            </div>
          </div>
          <Link to={`/booking?route=${selectedRoute.id}`} className="route-book-btn">
            Advertise on This Route
          </Link>
        </motion.div>
      )}
    </motion.div>
  );
};

export default FleetMap;