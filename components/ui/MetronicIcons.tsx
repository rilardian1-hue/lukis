import React from 'react';

interface IconProps {
  className?: string;
}

export function MetronicCompass({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.28" />
      <path
        d="M15.8 8.2L13.9 13.9L8.2 15.8L10.1 10.1L15.8 8.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function MetronicSparkles({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2L14.2 8.2L20.5 10.5L14.2 12.8L12 19L9.8 12.8L3.5 10.5L9.8 8.2L12 2Z"
        fill="currentColor"
      />
      <path
        d="M19 15L19.9 17.5L22.5 18.4L19.9 19.3L19 21.8L18.1 19.3L15.5 18.4L18.1 17.5L19 15Z"
        fill="currentColor"
        opacity="0.35"
      />
    </svg>
  );
}

export function MetronicLibrary({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="4" width="4" height="16" rx="1" fill="currentColor" />
      <rect x="9" y="4" width="4" height="16" rx="1" fill="currentColor" opacity="0.35" />
      <path
        d="M15.2 4.6L19.1 3.6L21.9 19.1L18 20.1L15.2 4.6Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function MetronicPen({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M16.8 3.6L20.4 7.2L8.9 18.7L4.2 19.8L5.3 15.1L16.8 3.6Z"
        fill="currentColor"
        opacity="0.3"
      />
      <path
        d="M14.7 5.7L18.3 9.3L20.4 7.2C20.9 6.7 20.9 5.9 20.4 5.4L18.6 3.6C18.1 3.1 17.3 3.1 16.8 3.6L14.7 5.7Z"
        fill="currentColor"
      />
      <path d="M5.3 15.1L8.9 18.7L4.2 19.8L5.3 15.1Z" fill="currentColor" />
    </svg>
  );
}

export function MetronicBookOpen({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 6C9.5 4.5 6 4.2 3 5V18.5C6 17.7 9.5 18 12 19.5V6Z"
        fill="currentColor"
        opacity="0.32"
      />
      <path
        d="M12 6C14.5 4.5 18 4.2 21 5V18.5C18 17.7 14.5 18 12 19.5V6Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function MetronicSettings({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2L14.4 4.1L17.6 3.7L18.6 6.8L21.5 8.3L20.5 11.4L22 14.2L19.4 16.2L19.1 19.4L15.9 19.6L13.8 22L10.9 20.7L7.8 21.6L6.2 18.8L3.1 17.9L3.6 14.7L2 12L4.2 9.6L3.9 6.4L7 5.4L8.5 2.5L11.6 3.5L12 2Z"
        fill="currentColor"
        opacity="0.3"
      />
      <circle cx="12" cy="12" r="4" fill="currentColor" />
    </svg>
  );
}

export function MetronicFlame({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12.5 2C12.5 2 18 6.5 18 12.5C18 16.6 15.3 20 12 20C8.7 20 6 16.6 6 12.5C6 9.5 7.7 7 9.5 5.5C9.5 8 11 9.5 11 9.5C11 9.5 10.5 6 12.5 2Z"
        fill="currentColor"
        opacity="0.32"
      />
      <path
        d="M12 10.5C13.8 12.2 14.5 14 14.5 15.5C14.5 17.4 13.4 19 12 19C10.6 19 9.5 17.4 9.5 15.5C9.5 13.8 10.5 12 12 10.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function MetronicTrophy({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M7 4H17V10C17 12.8 14.8 15 12 15C9.2 15 7 12.8 7 10V4Z"
        fill="currentColor"
      />
      <path
        d="M4 5H7V9.5C5.2 9.5 4 8.3 4 6.8V5ZM17 5H20V6.8C20 8.3 18.8 9.5 17 9.5V5ZM10.5 15H13.5V18H16V20H8V18H10.5V15Z"
        fill="currentColor"
        opacity="0.32"
      />
    </svg>
  );
}

export function MetronicBell({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3C8.7 3 6 5.7 6 9V14L4 17H20L18 14V9C18 5.7 15.3 3 12 3Z"
        fill="currentColor"
        opacity="0.32"
      />
      <path d="M10 18H14C14 19.1 13.1 20 12 20C10.9 20 10 19.1 10 18Z" fill="currentColor" />
    </svg>
  );
}

export function MetronicCoins({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="9.5" cy="14.5" r="5.5" fill="currentColor" />
      <circle cx="15" cy="9" r="5" fill="currentColor" opacity="0.32" />
    </svg>
  );
}

