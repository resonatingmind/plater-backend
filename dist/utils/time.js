"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCurrentMinutes = exports.timeToMinutes = void 0;
/**
 * Converts "HH:mm" format string into minutes from midnight.
 * Example: "09:30" -> 570, "22:00" -> 1320
 */
const timeToMinutes = (time) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
};
exports.timeToMinutes = timeToMinutes;
/**
 * Gets the current time in minutes from midnight.
 */
const getCurrentMinutes = () => {
    const now = new Date();
    // Using local time as per requirements if not specified otherwise, 
    // but usually servers use UTC. The prompt says "compute current time in minutes".
    // The current local time was provided in the metadata as 04:26:50+05:30.
    // We'll use the local hours and minutes.
    return now.getHours() * 60 + now.getMinutes();
};
exports.getCurrentMinutes = getCurrentMinutes;
