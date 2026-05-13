/**
 * Thin wrapper kept for backward compatibility.
 * State now lives in userStore — prefer importing useUserStore() directly.
 */
export { useUserStore as useCurrentUser } from '@/stores/userStore';
