import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Database, House, Box, Book, History, MessageSquareCodeIcon } from "lucide-react";
import { UserContext } from '../context/UserContext';
import { prismMotion, fadeFromLeft, fadeFromRight } from "../animations/Motion.js"
import SteedIcon from './SteedIcon';
import '../style/HomeHero.css';

function HomeHero() {
  const navigate = useNavigate();
  const { user } = useContext(UserContext);

  return (
    <motion.div className="home-hero-prism t-bg u-relative u-overflow-hidden u-flex u-flex-col u-sans" initial="hidden" animate="visible" {...prismMotion}>
      <div className="prism-backdrop">
        <div className="line-y"></div>
        <div className="line-x"></div>
      </div>

      <div className="prism-content u-relative u-flex u-flex-col u-gap-4 u-h-full">
        <div className="u-flex u-items-center u-justify-between">
          <motion.div className="p-pill p-pill-sm c-ok" {...fadeFromLeft}>
            <House size={14} />
            SYSTEM_READY
          </motion.div>
          <motion.div className="u-mono u-inline-flex u-items-center u-gap-1 u-text-xs u-muted" {...fadeFromRight}>
            <Box size={14} />
            BUILD_2026.05
          </motion.div>
        </div>

        <div className="u-flex-1 u-flex u-flex-col u-justify-center">
          <motion.div className="hero-text-area" {...fadeFromLeft}>
            <div className="hero-brand-row u-flex u-items-center">
              <SteedIcon className="hero-brand-icon" />
              <h1 className="huge-title t-text">API<span className="t-brand">Doot</span></h1>
            </div>
            <p className="tagline u-muted">DISPATCH DATA THROUGH THE VOID.</p>
          </motion.div>

          <div className={`split-nav u-grid u-gap-3 ${user ? 'logged-in' : 'logged-out'}`}>
            <motion.div 
              className="nav-item p-card start u-relative u-overflow-hidden u-pointer" 
              onClick={() => navigate('/endpoints')}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="item-bg"></div>
              <div className="item-label u-relative u-mono u-flex u-justify-between u-muted">
                <Terminal size={18} className="nav-icon" />
                01 / WORKBENCH
              </div>
              <h2 className="item-title u-relative">INITIALIZE_HUB</h2>
              <div className="item-desc u-relative u-text-sm u-muted">Open the primary testing environment.</div>
            </motion.div>

            <motion.div 
              className="nav-item p-card docs u-relative u-overflow-hidden u-pointer" 
              onClick={() => navigate('/docs')}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="item-bg"></div>
              <div className="item-label u-relative u-mono u-flex u-justify-between u-muted">
                <Book size={18} className="nav-icon" />
                02 / DOCUMENTATION
              </div>
              <h2 className="item-title u-relative">READ_DOCS</h2>
              <div className="item-desc u-relative u-text-sm u-muted">Access system references and guidelines.</div>
            </motion.div>

            <motion.div 
              className="nav-item p-card console u-relative u-overflow-hidden u-pointer" 
              onClick={() => navigate('/console')}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="item-bg"></div>
              <div className="item-label u-relative u-mono u-flex u-justify-between u-muted">
                <History size={18} className="nav-icon" />
                03 / HISTORY
              </div>
              <h2 className="item-title u-relative">SYSTEM_CONSOLE</h2>
              <div className="item-desc u-relative u-text-sm u-muted">Monitor live telemetry and output logs.</div>
            </motion.div>

            <AnimatePresence>
              {user && (
                <motion.div 
                  className="nav-item p-card chat u-relative u-overflow-hidden u-pointer" 
                  onClick={() => navigate('/chat')}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="item-bg"></div>
                  <div className="item-label u-relative u-mono u-flex u-justify-between u-muted">
                    <MessageSquareCodeIcon size={18} className="nav-icon" />
                    04 / SECURE_LINK
                  </div>
                  <h2 className="item-title u-relative">OPEN_CHAT</h2>
                  <div className="item-desc u-relative u-text-sm u-muted">Establish direct encrypted comms.</div>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div 
              className="nav-item p-card fetch u-relative u-overflow-hidden u-pointer" 
              onClick={() => navigate('/fetch')}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="item-bg"></div>
              <div className="item-label u-relative u-mono u-flex u-justify-between u-muted">
                <Database size={18} className="nav-icon" /> 
                {user ? '05 / LIBRARY' : '04 / LIBRARY'}
              </div>
              <h2 className="item-title u-relative">FETCH_SCHEMAS</h2>
              <div className="item-desc u-relative u-text-sm u-muted">Browse pre-configured API blueprints.</div>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default HomeHero;