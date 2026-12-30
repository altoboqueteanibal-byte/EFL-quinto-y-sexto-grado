import React from "react";

interface IconProps {
  className?: string;
  size?: number;
}

/** Official Institutional MEDUCA Crest / Shield Icon */
export const MeducaLogoIcon: React.FC<IconProps> = ({ className = "w-6 h-6", size }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={size ? { width: size, height: size } : undefined}
    aria-hidden="true"
  >
    <path
      d="M24 4L37 9.5C37 22.5 24 33.5 24 33.5C24 33.5 11 22.5 11 9.5L24 4Z"
      fill="currentColor"
      fillOpacity="0.15"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path
      d="M24 16C22.5 14.8 19 14 16 14.5V26C19 25.5 22.5 26.5 24 28C25.5 26.5 29 25.5 32 26V14.5C29 14 25.5 14.8 24 16Z"
      fill="currentColor"
      fillOpacity="0.8"
    />
    <path d="M24 16V28" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path
      d="M24 7.5L25.3 10.2L28.3 10.5L26 12.6L26.7 15.5L24 14L21.3 15.5L22 12.6L19.7 10.5L22.7 10.2L24 7.5Z"
      fill="#F59E0B"
    />
    <path
      d="M14 36.5H34C35.1 36.5 36 37.4 36 38.5C36 39.6 35.1 40.5 34 40.5H14C12.9 40.5 12 39.6 12 38.5C12 37.4 12.9 36.5 14 36.5Z"
      fill="currentColor"
    />
  </svg>
);

/** Module 1: Theme Plan Overview (AOA & UbD Backward Design) */
export const OverviewModuleIcon: React.FC<IconProps> = ({ className = "w-5 h-5", size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={size ? { width: size, height: size } : undefined}
    aria-hidden="true"
  >
    <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.1" />
    <path d="M7 8H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M7 12H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M7 16H11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <circle cx="16.5" cy="15.5" r="2.5" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.3" />
    <path d="M15.5 15.5L16.2 16.2L17.8 14.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Module 2: Daily Lesson Plans (Action-Oriented 6 Stages + Neuroscience) */
export const LessonPlansModuleIcon: React.FC<IconProps> = ({ className = "w-5 h-5", size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={size ? { width: size, height: size } : undefined}
    aria-hidden="true"
  >
    <rect x="2" y="4" width="20" height="4.5" rx="1.5" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.15" />
    <rect x="2" y="10" width="20" height="4.5" rx="1.5" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.25" />
    <rect x="2" y="16" width="20" height="4.5" rx="1.5" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.35" />
    <circle cx="5" cy="6.25" r="1" fill="currentColor" />
    <circle cx="5" cy="12.25" r="1" fill="currentColor" />
    <circle cx="5" cy="18.25" r="1" fill="currentColor" />
    <path d="M8.5 6.25H18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M8.5 12.25H16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M8.5 18.25H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
export const LessonModuleIcon = LessonPlansModuleIcon;

/** Module 3: Lesson Bank & Scripts Database */
export const DatabaseModuleIcon: React.FC<IconProps> = ({ className = "w-5 h-5", size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={size ? { width: size, height: size } : undefined}
    aria-hidden="true"
  >
    <ellipse cx="12" cy="6" rx="8" ry="3" stroke="currentColor" strokeWidth="1.8" fill="currentColor" fillOpacity="0.2" />
    <path d="M4 6V12C4 13.66 7.58 15 12 15C16.42 15 20 13.66 20 12V6" stroke="currentColor" strokeWidth="1.8" />
    <path d="M4 12V18C4 19.66 7.58 21 12 21C16.42 21 20 19.66 20 18V12" stroke="currentColor" strokeWidth="1.8" />
    <path d="M9 10L10.5 11.5L14.5 8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Module 4: Classroom Toolkit & Interactive Gamification */
export const ToolkitModuleIcon: React.FC<IconProps> = ({ className = "w-5 h-5", size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={size ? { width: size, height: size } : undefined}
    aria-hidden="true"
  >
    {/* Card layer */}
    <rect x="3" y="5" width="13" height="16" rx="2" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.1" />
    {/* Dice / Tool badge */}
    <rect x="11" y="3" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.25" />
    <circle cx="16" cy="8" r="1.2" fill="currentColor" />
    <circle cx="13.5" cy="5.5" r="0.9" fill="currentColor" />
    <circle cx="18.5" cy="10.5" r="0.9" fill="currentColor" />
    {/* Star / Gamification reward */}
    <path
      d="M7 13L8 15.2L10.4 15.4L8.6 17L9.1 19.4L7 18.2L4.9 19.4L5.4 17L3.6 15.4L6 15.2L7 13Z"
      fill="#F59E0B"
    />
  </svg>
);

/** Module 5: EFL AI Gemini Co-Pilot */
export const AIAssistantModuleIcon: React.FC<IconProps> = ({ className = "w-5 h-5", size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={size ? { width: size, height: size } : undefined}
    aria-hidden="true"
  >
    <path
      d="M12 2L14.4 7.6L20 10L14.4 12.4L12 18L9.6 12.4L4 10L9.6 7.6L12 2Z"
      fill="currentColor"
      fillOpacity="0.2"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M18.5 15.5L19.7 18.3L22.5 19.5L19.7 20.7L18.5 23.5L17.3 20.7L14.5 19.5L17.3 18.3L18.5 15.5Z"
      fill="#F59E0B"
    />
    <circle cx="12" cy="10" r="1.5" fill="currentColor" />
  </svg>
);

/** Neuroscience Brain Spark Icon */
export const NeuroscienceIcon: React.FC<IconProps> = ({ className = "w-5 h-5", size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={size ? { width: size, height: size } : undefined}
    aria-hidden="true"
  >
    <path
      d="M9.5 4C7.5 4 6 5.5 6 7.5C5 8 4 9.5 4 11C4 12.5 5 13.5 6 14C6 16 7.5 18 9.5 18C10 18 10.5 17.8 11 17.5V4.5C10.5 4.2 10 4 9.5 4Z"
      stroke="currentColor"
      strokeWidth="1.7"
      fill="currentColor"
      fillOpacity="0.15"
    />
    <path
      d="M14.5 4C16.5 4 18 5.5 18 7.5C19 8 20 9.5 20 11C20 12.5 19 13.5 18 14C18 16 16.5 18 14.5 18C14 18 13.5 17.8 13 17.5V4.5C13.5 4.2 14 4 14.5 4Z"
      stroke="currentColor"
      strokeWidth="1.7"
      fill="currentColor"
      fillOpacity="0.15"
    />
    <path d="M12 3V21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="8" cy="10" r="1" fill="#F59E0B" />
    <circle cx="16" cy="10" r="1" fill="#F59E0B" />
    <path d="M8 10L10 13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M16 10L14 13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

/** Action-Oriented Approach Badge Icon */
export const AOAIcon: React.FC<IconProps> = ({ className = "w-4 h-4", size }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={size ? { width: size, height: size } : undefined}
    aria-hidden="true"
  >
    <circle cx="10" cy="10" r="8.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M6.5 10L9 12.5L13.5 7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
