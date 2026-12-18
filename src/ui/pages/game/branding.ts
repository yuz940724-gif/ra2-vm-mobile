// RA2 VM Mobile, 2026-12-18. The dedicated launch URL opens the local picker without online controls.
export const localLaunch = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('launch') === 'local';
export const CLIENT_NAME = 'ra2.games';
export const CLIENT_URL = 'https://ra2.games';
export const GAME_TITLE = 'RED ALERT 2';
export const CONTACT_EMAIL = 'contact@ra2.games';
