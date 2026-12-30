import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    baseUrl?: string;
    quote: { message: string; author: string };
    auth: Auth;
    flash?: {
        success?: string | null;
        error?: string | null;
    };
    [key: string]: unknown;
}

export type EnquiryStatus = 'new' | 'quoted' | 'won' | 'closed';

export interface Enquiry {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    service: string | null;
    district: string | null;
    scale: string | null;
    message: string;
    attachment_path: string | null;
    attachment_name: string | null;
    status: EnquiryStatus;
    notes: string | null;
    created_at: string;
    updated_at: string;
}

export type SurveyJobStatus = 'received' | 'scheduled' | 'processing' | 'declaration_ready' | 'completed';

export interface SurveyJob {
    id: number;
    reference: string;
    title: string;
    client_name: string;
    client_email: string;
    client_phone: string | null;
    service: string;
    district: string | null;
    coordinates: string | null;
    status: SurveyJobStatus;
    field_date: string | null;
    due_date: string | null;
    document_path: string | null;
    document_name: string | null;
    notes: string | null;
    created_at: string;
    updated_at: string;
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown; // This allows for additional properties...
}
