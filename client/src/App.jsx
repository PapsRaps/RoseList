import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';

import { getAppMode, saveAppMode } from './utils/appMode.js';

import GuestMode from './modes/GuestMode.jsx';
import AccountMode from './modes/AccountMode.jsx';

import NotFoundPage from './pages/NotFoundPage.jsx';

function App() {
    const [appMode, setAppMode] = useState(() => getAppMode());

    const handleSwitchMode = (mode) => {
        saveAppMode(mode);
        setAppMode(mode);
    };

    return (
        <Routes>
            <Route
                path="/"
                element={
                    appMode === 'account' ? (
                        <AccountMode onSwitchMode={handleSwitchMode} />
                    ) : (
                        <GuestMode onSwitchMode={handleSwitchMode} />
                    )
                }
            />

            <Route path="*" element={<NotFoundPage />} />
        </Routes>
    );
}

export default App;