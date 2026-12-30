// Only publish cleared materials. Use paths relative to public/ for images.
export const directorPhoto: string = '';
export const testimonials: { quote: string; attribution: string }[] = [];
export type Project = { title: string; image: string; location: string; equipment: string; deliverables: string; result: string; after?: string };
export const completedProjects: Project[] = [];
