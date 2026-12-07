/**
 * The real people behind Urban Nova Stays, shown in the "Meet your hosts" section.
 * The section stays hidden while this list is empty, so no invented people ever appear.
 *
 * Add real team members (with their permission) like this, and put their photo in /public/team/:
 *
 *   { name: "Firstname Lastname", role: "Founder & host", photo: "/team/firstname.jpg",
 *     note: "A short, personal note in their own words.", languages: ["English", "Hindi", "Marathi"] },
 */
export type TeamMember = { name: string; role: string; photo?: string; note: string; languages?: string[] };

export const TEAM: TeamMember[] = [];
