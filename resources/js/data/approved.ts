// Only publish cleared materials. Use paths relative to public/ for images.
export const directorPhoto: string = '';
export const testimonials: { quote: string; attribution: string }[] = [];

/**
 * One client-approved project.
 *
 * Only title, image and deliverables are required, because an approved entry
 * may not disclose a location, an equipment list or a measured result. Those
 * fields are optional so an entry is never padded with empty strings to fit
 * the type.
 *
 * Shape an approved real entry must have:
 *     {
 *         title: 'Claim beacon verification',            // short, sentence case
 *         image: 'images/field-surveying-1600.webp',     // must exist as a
 *                                                       // -800/-1600 webp pair in
 *                                                       // public/images: the
 *                                                       // srcSet and the jpg
 *                                                       // fallback are derived
 *                                                       // from this path
 *         deliverables: 'One or two sentences naming the plans and datasets handed over.',
 *         location: 'Kadoma, Mashonaland West',         // optional, if cleared
 *         equipment: 'GNSS receiver, total station',    // optional, if cleared
 *         result: 'Only a figure the client cleared for publication.', // optional
 *         after: 'images/field-mapping-1600.webp',      // optional: enables the
 *                                                       // before/after slider
 *     }
 *
 * Leave `illustrative` off (or false) for real work: it is what puts the
 * illustrative example chip on the sample layouts. Note that
 * images/field-beacon-1600.jpg has no webp pair yet, so it cannot be used as
 * `image` until the image pipeline produces one.
 */
export type Project = {
    title: string;
    /** Path relative to public/: the -1600 webp of a -800/-1600 pair. */
    image: string;
    deliverables: string;
    location?: string;
    equipment?: string;
    result?: string;
    /** Paired image that enables the before/after compare slider. */
    after?: string;
    /** True only for sample layouts that are not client work: they keep the illustrative example chip. */
    illustrative?: boolean;
};

/**
 * Real client projects, added only once the client has cleared them for
 * publication. Empty until then: the work section shows the illustrative
 * examples in projects.tsx rather than inventing project work.
 */
export const completedProjects: Project[] = [];
