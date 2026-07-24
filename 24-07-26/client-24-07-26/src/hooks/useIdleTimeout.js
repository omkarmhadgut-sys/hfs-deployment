import { useState, useEffect, useCallback, useRef } from 'react';

const useIdleTimeout = ({
    timeout = 15 * 60 * 1000, // 15 minutes in milliseconds
    warningTime = 2 * 60 * 1000, // 2 minutes before logout
    onIdle,
    onWarning,
    onActive,
    enabled = true
}) => {
    const [isIdle, setIsIdle] = useState(false);
    const [showWarning, setShowWarning] = useState(false);
    const [timeLeft, setTimeLeft] = useState(0);

    const timeoutRef = useRef(null);
    const warningRef = useRef(null);
    const countdownRef = useRef(null);
    const lastActivityRef = useRef(Date.now());

    // Activity events to track
    const events = [
        'mousedown',
        'mousemove',
        'keypress',
        'scroll',
        'touchstart',
        'click'
    ];

    // Reset the idle timer
    const resetTimer = useCallback(() => {
        if (!enabled) return;

        lastActivityRef.current = Date.now();

        // Clear existing timers
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        if (warningRef.current) {
            clearTimeout(warningRef.current);
        }
        if (countdownRef.current) {
            clearInterval(countdownRef.current);
        }

        // Reset states
        setIsIdle(false);
        setShowWarning(false);
        setTimeLeft(0);

        // Call onActive if user was idle
        if (isIdle && onActive) {
            onActive();
        }

        // Set warning timer
        warningRef.current = setTimeout(() => {
            setShowWarning(true);
            setTimeLeft(warningTime);

            if (onWarning) {
                onWarning();
            }

            // Start countdown
            countdownRef.current = setInterval(() => {
                setTimeLeft(prevTime => {
                    const newTime = prevTime - 1000;
                    if (newTime <= 0) {
                        clearInterval(countdownRef.current);
                        return 0;
                    }
                    return newTime;
                });
            }, 1000);

        }, timeout - warningTime);

        // Set logout timer
        timeoutRef.current = setTimeout(() => {
            setIsIdle(true);
            setShowWarning(false);

            if (countdownRef.current) {
                clearInterval(countdownRef.current);
            }

            if (onIdle) {
                onIdle();
            }
        }, timeout);

    }, [enabled, timeout, warningTime, onIdle, onWarning, onActive, isIdle]);

    // Handle activity events
    const handleActivity = useCallback((event) => {
        // Ignore mouse moves that are too frequent (throttle)
        if (event.type === 'mousemove') {
            const now = Date.now();
            if (now - lastActivityRef.current < 1000) {
                return; // Throttle mouse moves to once per second
            }
        }

        resetTimer();
    }, [resetTimer]);

    // Format time for display
    const formatTime = useCallback((milliseconds) => {
        const totalSeconds = Math.ceil(milliseconds / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }, []);

    // Start idle detection
    const start = useCallback(() => {
        if (!enabled) return;

        events.forEach(event => {
            document.addEventListener(event, handleActivity, true);
        });

        resetTimer();
    }, [enabled, handleActivity, resetTimer]);

    // Stop idle detection
    const stop = useCallback(() => {
        events.forEach(event => {
            document.removeEventListener(event, handleActivity, true);
        });

        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        if (warningRef.current) {
            clearTimeout(warningRef.current);
        }
        if (countdownRef.current) {
            clearInterval(countdownRef.current);
        }

        setIsIdle(false);
        setShowWarning(false);
        setTimeLeft(0);
    }, [handleActivity]);

    // Pause idle detection (for when user is in a modal, etc.)
    const pause = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        if (warningRef.current) {
            clearTimeout(warningRef.current);
        }
        if (countdownRef.current) {
            clearInterval(countdownRef.current);
        }
    }, []);

    // Resume idle detection
    const resume = useCallback(() => {
        if (enabled && !isIdle) {
            resetTimer();
        }
    }, [enabled, isIdle, resetTimer]);

    // Manual logout trigger
    const triggerIdle = useCallback(() => {
        if (onIdle) {
            stop();
            setIsIdle(true);
            setShowWarning(false);
            onIdle();
        }
    }, [onIdle, stop]);

    // Effect to start/stop based on enabled state
    useEffect(() => {
        if (enabled) {
            start();
        } else {
            stop();
        }

        return () => {
            stop();
        };
    }, [enabled, start, stop]);

    return {
        isIdle,
        showWarning,
        timeLeft,
        timeLeftFormatted: formatTime(timeLeft),
        resetTimer,
        start,
        stop,
        pause,
        resume,
        triggerIdle
    };
};

export default useIdleTimeout;