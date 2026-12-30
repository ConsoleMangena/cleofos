import { usePage } from '@inertiajs/react';
import type { SharedData } from '@/types';

/**
 * Resolve a public asset path (e.g. "/images/emblem.png") against Laravel's
 * runtime baseUrl so assets work at domain root or under a subdirectory.
 */
export function useAssetUrl() {
    const { props } = usePage<SharedData>();
    const base = (props.baseUrl ?? '').replace(/\/+$/, '');

    return (path: string) => {
        const cleanPath = path.startsWith('/') ? path : `/${path}`;
        return `${base}${cleanPath}`;
    };
}
