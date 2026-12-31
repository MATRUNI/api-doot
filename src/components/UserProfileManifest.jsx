import React, { useState, useContext, useEffect } from 'react';
import { UserContext } from '../context/UserContext';
import { getUserProfile } from '../services/AuthCall';
import { useNavigate } from 'react-router-dom';
import '../style/UserProfileManifest.css';
import Overview from './profile/Overview';
import MatrixStats from './profile/MatrixStats';
import SteedLoader from './SteedLoader';
import { LayoutDashboard, BarChart3, User, Code2, Shield, Sparkles } from 'lucide-react';
import { becomeDeveloper } from '../services/devAdminApi';

export default function UserDashboard() {
    const { user, setUser, handleLogout } = useContext(UserContext);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isOverview, setIsOverview] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [upgradingDev, setUpgradingDev] = useState(false);
    const navigate = useNavigate();

    const currentRole = user?.role || profile?.role || 'user';

    const handleBecomeDev = async () => {
        setUpgradingDev(true);
        try {
            const data = await becomeDeveloper();
            const nextRole = data?.role || 'dev';
            setUser((prev) => (prev ? { ...prev, role: nextRole } : prev));
            setProfile((prev) => (prev ? { ...prev, role: nextRole } : prev));
            if (nextRole === 'dev' || nextRole === 'admin') {
                navigate('/studio');
            }
        } catch (err) {
            console.error("Become developer error:", err);
        } finally {
            setUpgradingDev(false);
        }
    };

    useEffect(() => {
        async function fetchDashboardData() {
            try {
                const data = await getUserProfile();
                if (!data || !data.success) {
                    return navigate('/auth');
                }
                setProfile(data.data?.profile || data.profile);
            } catch (err) {
                console.error("Dashboard link exception:", err);
                navigate('/auth');
            } finally {
                setLoading(false);
            }
        }
        fetchDashboardData();   
    }, [navigate]);

    if (loading) {
        return <SteedLoader statusText="SYNCHRONIZING_DASHBOARD" variant="fullscreen" />;
    }

    return (
        <div className="t-bg t-text u-sans u-flex u-flex-col u-w-full" style={{ minHeight: '100vh', overflowX: 'hidden', boxSizing: 'border-box' }}>
            <div className="profile-subnav-container">
                <div className="profile-subnav-tabs">
                    <button 
                        className={`btn ${activeTab === 'overview' ? 'active' : ''}`} 
                        onClick={() => { setActiveTab('overview'); setIsOverview(true); }}
                    >
                        <LayoutDashboard size={15} />
                        <span>OVERVIEW</span>
                    </button>
                    <button 
                        className={`btn ${activeTab === 'analytics' ? 'active' : ''}`} 
                        onClick={() => { setActiveTab('analytics'); setIsOverview(false); }}
                    >
                        <BarChart3 size={15} />
                        <span>METRICS</span>
                    </button>
                </div>
                <div className="profile-subnav-actions">
                    <span className="p-badge c-neutral profile-operator-badge">
                        <User size={13} />
                        <span>{user?.username || profile?.username || 'OPERATOR'}</span>
                    </span>
                    <span className={`p-pill p-pill-sm u-upper ${currentRole === 'admin' ? 'c-warn' : currentRole === 'dev' ? 'c-brand' : 'c-neutral'}`}>
                        {currentRole}
                    </span>
                    {currentRole === 'user' && (
                        <button
                            type="button"
                            className="p-btn p-btn-sm c-brand"
                            disabled={upgradingDev}
                            onClick={handleBecomeDev}
                            title="Unlock Developer Studio to publish APIs"
                        >
                            <Sparkles size={13} />
                            <span>{upgradingDev ? 'UPGRADING...' : 'BECOME DEV'}</span>
                        </button>
                    )}
                    {(currentRole === 'dev' || currentRole === 'admin') && (
                        <button type="button" className="p-btn p-btn-sm c-brand" onClick={() => navigate('/studio')}>
                            <Code2 size={13} />
                            <span>STUDIO</span>
                        </button>
                    )}
                    {currentRole === 'admin' && (
                        <button type="button" className="p-btn p-btn-sm c-warn" onClick={() => navigate('/admin')}>
                            <Shield size={13} />
                            <span>ADMIN</span>
                        </button>
                    )}
                    <button className="p-btn p-btn-sm p-btn-danger" onClick={() => handleLogout()} title="Sign out of operator session">
                        ⏻ LOGOUT
                    </button>
                </div>
            </div>

            {isOverview ? (
                <Overview
                    username={profile?.username} 
                    email={profile?.email}
                    isVerified={profile?.isVerified} 
                    createdAt={profile?.createdAt}
                />
            ) : (
                <MatrixStats 
                    stats={profile?.stats}
                />
            )}
        </div>
    );
}