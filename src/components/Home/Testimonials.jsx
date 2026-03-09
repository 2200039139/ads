import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaStar, 
  FaQuoteLeft, 
  FaChevronLeft, 
  FaChevronRight,
  FaPlayCircle,
  FaPauseCircle,
  FaRedoAlt,
  FaRandom,
  FaSpinner
} from 'react-icons/fa';
import api from '../../services/api';
import './Testimonials.css';

const Testimonials = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [clients, setClients] = useState([]);
  const [caseStudy, setCaseStudy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [slideDirection, setSlideDirection] = useState('right');
  const [slideMethod, setSlideMethod] = useState('auto');
  const intervalRef = useRef(null);

  useEffect(() => {
    fetchTestimonialsData();
  }, []);

  const fetchTestimonialsData = async () => {
    try {
      const [testimonialsRes, clientsRes, caseStudyRes] = await Promise.all([
        api.get('/public/testimonials'),
        api.get('/public/clients'),
        api.get('/public/case-study')
      ]);
      
      setTestimonials(testimonialsRes.data.testimonials || []);
      setClients(clientsRes.data.clients || []);
      setCaseStudy(caseStudyRes.data);
    } catch (error) {
      console.error('Error fetching testimonials:', error);
    } finally {
      setLoading(false);
    }
  };

  // Auto-sliding logic
  useEffect(() => {
    if (isAutoPlaying && testimonials.length > 0) {
      startAutoSlide();
    } else {
      stopAutoSlide();
    }
    return () => stopAutoSlide();
  }, [isAutoPlaying, activeIndex, slideMethod, testimonials.length]);

  const startAutoSlide = () => {
    stopAutoSlide();
    intervalRef.current = setInterval(() => {
      if (slideMethod === 'auto') {
        setSlideDirection('right');
        setActiveIndex((prev) => (prev + 1) % testimonials.length);
      } else if (slideMethod === 'loop') {
        setSlideDirection((prev) => prev === 'right' ? 'right' : 'left');
        setActiveIndex((prev) => {
          if (prev === testimonials.length - 1) {
            setSlideDirection('left');
            return prev - 1;
          } else if (prev === 0) {
            setSlideDirection('right');
            return prev + 1;
          } else {
            return slideDirection === 'right' ? prev + 1 : prev - 1;
          }
        });
      } else if (slideMethod === 'random') {
        setSlideDirection(Math.random() > 0.5 ? 'right' : 'left');
        let randomIndex;
        do {
          randomIndex = Math.floor(Math.random() * testimonials.length);
        } while (randomIndex === activeIndex);
        setActiveIndex(randomIndex);
      }
    }, 4000);
  };

  const stopAutoSlide = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const nextTestimonial = () => {
    setSlideDirection('right');
    setActiveIndex((prev) => (prev + 1) % testimonials.length);
    if (isAutoPlaying) startAutoSlide();
  };

  const prevTestimonial = () => {
    setSlideDirection('left');
    setActiveIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    if (isAutoPlaying) startAutoSlide();
  };

  const goToTestimonial = (index) => {
    setSlideDirection(index > activeIndex ? 'right' : 'left');
    setActiveIndex(index);
  };

  const toggleAutoPlay = () => setIsAutoPlaying(!isAutoPlaying);

  const changeSlideMethod = (method) => {
    setSlideMethod(method);
    setActiveIndex(0);
    setSlideDirection('right');
  };

  if (loading) {
    return (
      <section className="testimonials-section">
        <div className="container">
          <div className="loading-spinner">
            <FaSpinner className="spinner" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="testimonials-section" id="testimonials">
      <div className="container">
        <motion.div 
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <span className="section-subtitle">Client Success Stories</span>
          <h2>What Our Clients Say</h2>
          <p>Hear from businesses that have achieved remarkable results with our advertising solutions</p>
        </motion.div>

        {/* Slide Controls */}
        <div className="slide-controls">
          <div className="slide-methods">
            <button 
              className={`method-btn ${slideMethod === 'auto' ? 'active' : ''}`}
              onClick={() => changeSlideMethod('auto')}
            >
              <FaRedoAlt /> Auto
            </button>
            <button 
              className={`method-btn ${slideMethod === 'loop' ? 'active' : ''}`}
              onClick={() => changeSlideMethod('loop')}
            >
              <FaRedoAlt className="loop-icon" /> Loop
            </button>
            <button 
              className={`method-btn ${slideMethod === 'random' ? 'active' : ''}`}
              onClick={() => changeSlideMethod('random')}
            >
              <FaRandom /> Random
            </button>
          </div>
          <div className="auto-play-control">
            <button 
              className={`play-btn ${isAutoPlaying ? 'active' : ''}`}
              onClick={toggleAutoPlay}
            >
              {isAutoPlaying ? <FaPauseCircle /> : <FaPlayCircle />}
            </button>
          </div>
        </div>

        {/* Testimonials Carousel */}
        <div className="testimonials-wrapper">
          <div className="testimonials-carousel">
            <button className="nav-btn prev-btn" onClick={prevTestimonial}>
              <FaChevronLeft />
            </button>

            <div className="carousel-container">
              <AnimatePresence mode="wait" custom={slideDirection}>
                <motion.div 
                  key={activeIndex}
                  className="testimonial-card"
                  custom={slideDirection}
                  variants={{
                    enter: (direction) => ({
                      x: direction === 'right' ? 300 : -300,
                      opacity: 0
                    }),
                    center: { x: 0, opacity: 1 },
                    exit: (direction) => ({
                      x: direction === 'right' ? -300 : 300,
                      opacity: 0
                    })
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.5 }}
                >
                  <div className="testimonial-content">
                    <div className="quote-header">
                      <FaQuoteLeft className="quote-icon" />
                      <div className="testimonial-rating">
                        {[...Array(5)].map((_, i) => (
                          <FaStar 
                            key={i} 
                            className={`star ${i < testimonials[activeIndex].rating ? 'filled' : ''}`}
                          />
                        ))}
                      </div>
                    </div>
                    
                    <p className="testimonial-text">{testimonials[activeIndex].text}</p>
                    
                    <div className="testimonial-author">
                      <div className="author-avatar">
                        {testimonials[activeIndex].image ? (
                          <img 
                            src={testimonials[activeIndex].image} 
                            alt={testimonials[activeIndex].name}
                            className="author-image"
                          />
                        ) : (
                          <div className="avatar-placeholder">
                            {testimonials[activeIndex].initial}
                          </div>
                        )}
                      </div>
                      <div className="author-details">
                        <h4 className="author-name">{testimonials[activeIndex].name}</h4>
                        <p className="author-company">{testimonials[activeIndex].company}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <button className="nav-btn next-btn" onClick={nextTestimonial}>
              <FaChevronRight />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="progress-bar-container">
            <div 
              className="progress-bar"
              style={{ 
                width: `${((activeIndex + 1) / testimonials.length) * 100}%`,
                transition: isAutoPlaying ? 'width 4s linear' : 'width 0.3s ease'
              }}
            />
          </div>

          {/* Slide Indicators */}
          <div className="carousel-indicators">
            {testimonials.map((_, index) => (
              <button
                key={index}
                className={`indicator ${index === activeIndex ? 'active' : ''}`}
                onClick={() => goToTestimonial(index)}
              />
            ))}
          </div>

          <div className="slide-counter">
            <span>{activeIndex + 1}</span> / <span>{testimonials.length}</span>
          </div>
        </div>

        {/* Client Logos */}
        <div className="clients-section">
          <h3 className="clients-title">Trusted by Leading Brands</h3>
          <div className="clients-scroll">
            <div className="clients-track">
              {[...clients, ...clients].map((client, index) => (
                <div key={`${client}-${index}`} className="client-logo">
                  <div className="logo-container">
                    <span className="logo-text">{client}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Case Study */}
        {caseStudy && (
          <motion.div 
            className="case-study"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="case-study-header">
              <h3>{caseStudy.title}</h3>
              <p className="case-study-subtitle">{caseStudy.subtitle}</p>
            </div>
            
            <div className="case-study-stats">
              {caseStudy.stats?.map((stat, index) => (
                <div key={index} className="stat-item">
                  <div className="stat-value">{stat.value}</div>
                  <div className="stat-label">{stat.label}</div>
                </div>
              ))}
            </div>

            <div className="case-study-details">
              <h4 className="details-title">Campaign Strategy:</h4>
              <ul className="details-list">
                {caseStudy.strategy?.map((item, index) => (
                  <li key={index} className="detail-item">{item}</li>
                ))}
              </ul>
            </div>

            <div className="case-study-actions">
              <button className="cta-btn primary-btn">View Full Case Study</button>
              <button className="cta-btn secondary-btn">Download Report (PDF)</button>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default Testimonials;