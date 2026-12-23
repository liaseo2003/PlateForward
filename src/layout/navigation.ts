export type Role = 'donor' | 'recipient' | 'driver' | 'admin'

/** Who is using the site. `name` is the organization, or the person for drivers and admins. */
export type Account = { name: string; roles: Role[] }

export type NavigationLink = { label: string; path: string }

const profile: NavigationLink = { label: 'Profile', path: '/profile' }

/** Matches the page list in section 5.5 of the product spec. */
const linksByRole: Record<Role, NavigationLink[]> = {
  donor: [
    { label: 'Post food', path: '/post-food' },
    { label: 'Donations', path: '/donations' },
    profile,
  ],
  recipient: [
    { label: 'Offers', path: '/offers' },
    { label: 'Deliveries', path: '/deliveries' },
    { label: 'Volunteers', path: '/volunteers' },
    profile,
  ],
  driver: [
    { label: 'Find trips', path: '/find-trips' },
    { label: 'Current trip', path: '/current-trip' },
    { label: 'Past trips', path: '/past-trips' },
    profile,
  ],
  admin: [
    { label: 'Approvals', path: '/approvals' },
    { label: 'Problems', path: '/problems' },
    { label: 'Metrics', path: '/metrics' },
  ],
}

/**
 * The links for someone's roles, with a shared Profile link once, at the end.
 * This only helps people get around. The database decides what they can access.
 */
export function linksForRoles(roles: Role[]): NavigationLink[] {
  const links = roles.flatMap((role) => linksByRole[role])
  const others = links.filter((link) => link !== profile)
  return links.includes(profile) ? [...others, profile] : others
}

export const allLinks = linksForRoles(['donor', 'recipient', 'driver', 'admin'])
