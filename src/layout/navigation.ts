export type Role = 'donor' | 'recipient' | 'driver' | 'admin'

/**
 * Who is logged in. Each login has one role.
 * `name` is the person. Donors and recipients show their organization once #6 and #7 add it.
 */
export type Account = { name: string; role: Role }

export type NavigationLink = { label: string; path: string }

/**
 * Links across the header. Matches the page list in section 5.5 of the product spec.
 * This only helps people get around. The database decides what they can access.
 */
export const headerLinks: Record<Role, NavigationLink[]> = {
  donor: [
    { label: 'Post food', path: '/post-food' },
    { label: 'Donations', path: '/donations' },
  ],
  recipient: [
    { label: 'Offers', path: '/offers' },
    { label: 'Deliveries', path: '/deliveries' },
    { label: 'Volunteers', path: '/volunteers' },
  ],
  driver: [
    { label: 'Find trips', path: '/find-trips' },
    { label: 'Current trip', path: '/current-trip' },
    { label: 'Past trips', path: '/past-trips' },
  ],
  admin: [
    { label: 'Approvals', path: '/approvals' },
    { label: 'Problems', path: '/problems' },
    { label: 'Metrics', path: '/metrics' },
  ],
}

const profile: NavigationLink = { label: 'Profile', path: '/profile' }

/** Links in the menu under the account name. Log out is added by the menu itself. */
export const accountLinks: Record<Role, NavigationLink[]> = {
  donor: [profile],
  recipient: [profile],
  driver: [profile],
  admin: [],
}

export const allLinks = [...Object.values(headerLinks).flat(), profile]

/** Where someone lands after logging in. */
export function firstPage(role: Role) {
  return headerLinks[role][0].path
}

export function canOpen(role: Role, path: string) {
  return [...headerLinks[role], ...accountLinks[role]].some(
    (link) => link.path === path,
  )
}
