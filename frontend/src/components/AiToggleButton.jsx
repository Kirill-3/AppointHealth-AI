import React, { useState } from 'react';
import { patchConversation } from '../api/conversationDetailApi';
import '../styles/AiToggleButton.css';


const AiToggleButton = ({ conversationId, initialAiStatus, currentStatus }) => {
    const [isAiEnabled, setIsAiEnabled] = useState(initialAiStatus);
    const [isLoading, setIsLoading] = useState(false);

    const handleToggle = async () => {
        const newStatus = !isAiEnabled;
        setIsAiEnabled(newStatus);
        setIsLoading(true);

        try {
            // Update DB with new status
            await patchConversation(conversationId, { ai_enabled: newStatus, status: currentStatus });
        } catch (error) {
            // Revert change if DB fails
            setIsAiEnabled(!newStatus);
            console.error("Failed to toggle AI:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <button
            onClick={handleToggle}
            disabled={isLoading}
            className={`ai-button ${
                isAiEnabled
                    ? 'enabled'
                    : 'disabled'
            } ${isLoading ? 'loading' : ''}`}
        >
            {isAiEnabled ? 'AI ENABLED' : 'AI DISABLED'}
        </button>
    );
};

export default AiToggleButton;