import React, { useState } from 'react';
import DayGrid from './DayGrid';
import SocialPage from './SocialPage';
import '../styles/MainPage.css';

const MainPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'journey' | 'community'>('journey');

    return (
        <div className="main-page-container">
            <header className="main-header">
                <h1>The Advent Ascent</h1>
                <div className="tabs">
                    <button
                        className={`tab-btn ${activeTab === 'journey' ? 'active' : ''}`}
                        onClick={() => setActiveTab('journey')}
                    >
                        My Journey
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'community' ? 'active' : ''}`}
                        onClick={() => setActiveTab('community')}
                    >
                        Community
                    </button>
                </div>
            </header>

            <div className="tab-content">
                {activeTab === 'journey' ? (
                    <DayGrid isEmbedded={true} />
                ) : (
                    <SocialPage isEmbedded={true} />
                )}
            </div>
        </div>
    );
};

export default MainPage;
