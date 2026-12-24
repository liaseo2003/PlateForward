# PlateForward: System Design

**Author:** Lia Seo
**Status:** Draft
**Last updated:** December 23, 2026
**Related:** [Product spec](01-product-spec.md)

**Contents:** [Summary](#1-summary) · [Architecture](#2-architecture) · [Data model](#3-data-model) · [Donation statuses](#4-donation-statuses) · [Main actions](#5-main-actions) · [Matching](#6-matching) · [Timers](#7-timers) · [Privacy and access](#8-privacy-and-access) · [Failures](#9-when-things-fail) · [Growth](#10-growth)

---

## 1. Summary

PlateForward is a React website hosted on Cloudflare, with Supabase as the backend. The database holds the rules that matter most: who can accept a donation, who can see an address, and when an offer expires. Keeping those rules in one place means they apply no matter which screen or device a request comes from.

**What the design must get right**
1. A donation goes to only one recipient, even if two accept at the same moment.
2. A recipient is never committed to more food than it has room for.
3. Exact addresses and phone numbers stay private until someone needs them.
4. Offers expire on time, even if nobody has the site open.

## 2. Architecture

```mermaid
flowchart LR
    U[Donor, recipient,<br/>driver, admin] --> W[React website<br/>on Cloudflare]
    W -->|log in| A[Supabase Auth]
    W -->|read and act| D[(Postgres database)]
    W -->|photos| S[Supabase Storage]
    D -->|live updates| W
    T[Scheduled job<br/>every minute] --> D
    T --> F[Alert function]
    F --> D
    F --> P[Push service]
    F --> E[Email service]
    P --> U
    E --> U
```

| Part | Job |
|---|---|
| **React + Vite on Cloudflare** | Shows the screens. Runs in the browser, so Cloudflare only serves files |
| **Supabase Auth** | Sign-up and login |
| **Postgres** | Stores data and enforces the rules. PostGIS adds distance search |
| **Supabase Storage** | Food photos |
| **Supabase Realtime** | Updates open screens, such as "already taken" |
| **Scheduled job (pg_cron)** | Expires offers and triggers alerts |
| **Alert function (Supabase Edge Function)** | Sends push notifications and email |

## 3. Data model

```mermaid
erDiagram
    ORGANIZATIONS ||--|| ORGANIZATION_CONTACTS : has
    ORGANIZATIONS ||--o| RECIPIENT_SETTINGS : has
    ORGANIZATIONS ||--o{ ORGANIZATION_HOURS : opens
    ORGANIZATIONS ||--o{ ORGANIZATION_REVIEWS : "is checked in"
    ORGANIZATIONS ||--o{ INVITATIONS : shares
    ORGANIZATIONS ||--o{ MEMBERSHIPS : includes
    PROFILES ||--o| PROFILE_CONTACTS : has
    PROFILES ||--o{ MEMBERSHIPS : joins
    PROFILES ||--o| DRIVERS : "can be"
    ORGANIZATIONS ||--o{ DONATIONS : posts
    DONATIONS ||--o{ OFFERS : "is offered as"
    ORGANIZATIONS ||--o{ OFFERS : receives
    DONATIONS ||--o{ CAPACITY_HOLDS : reserves
    DONATIONS ||--o{ PICKUPS : needs
    DRIVERS ||--o{ PICKUPS : claims
    DONATIONS ||--o{ PROBLEM_REPORTS : "may have"
    DONATIONS ||--o{ STATUS_EVENTS : logs
    PROFILES ||--o{ NOTIFICATIONS : gets
    PROFILES ||--o{ PUSH_SUBSCRIPTIONS : "is reached on"
```

| Table | Key fields |
|---|---|
| `organizations` | type (donor or recipient), name, general area, time zone, approval status (pending, approved, rejected, or suspended) |
| `organization_contacts` | exact address, exact map location, contact name, phone, instructions |
| `organization_reviews` | proof of eligibility, how it was checked, decision, reason, reviewer. Private |
| `recipient_settings` | travel radius, weekly capacity, accepted foods, top needs, paused |
| `organization_hours` | weekday, opening time, closing time. Pickup hours for donors, receiving hours for recipients |
| `profiles` | name, role (donor, recipient, driver, or admin) |
| `profile_contacts` | phone. Private |
| `memberships` | person, organization, role (staff or volunteer), end date |
| `drivers` | area, map location, travel radius, vehicle, availability, requirements confirmed, approval status |
| `invitations` | organization, scrambled link code, expiry |
| `donations` | food type, size, most it could weigh, use-by date, pickup window, drop-off possible, notes, photo, safety confirmed, status, accepted by |
| `offers` | donation, recipient, round, score, status, expiry |
| `capacity_holds` | donation, recipient, week, pounds held, pounds received, released |
| `pickups` | recipient, method, open to which drivers, driver, times claimed, picked up, dropped off, and canceled, estimated miles |
| `problem_reports` | reporter, type, notes, resolved |
| `status_events` | old status, new status, who, when |
| `notifications` | recipient, message, channel, sent or failed, attempts |
| `push_subscriptions` | person, device details |

**Why contacts are a separate table:** Supabase's access rules hide whole rows, not single fields. Splitting out the address lets everyone see that a cafe is "4 miles away" while its street address stays hidden. The exact map location is kept there too, because it gives away the address. The database works out distances and shares only the result. A person's phone number is separate from their name for the same reason: a recipient can still see who delivered the food after the number is hidden.

**One role per login:** a person chooses donor or recipient when they sign up, and the database creates their profile at that moment. It refuses any other role, so nobody can sign up as an admin. People can't change their own role.

**One active hold and pickup per donation:** if a recipient cancels and another accepts, the old hold and pickup are marked released or canceled and new ones are added. This keeps the history.

**One active trip per driver:** a trip is active from when a driver claims it until it is dropped off, released, canceled, or expired. The database refuses a second active trip, even if a driver claims two at the same moment. Waiting for the recipient to confirm doesn't keep a trip active, so a slow reply never blocks a driver.

**How totals are calculated:** pounds come from `capacity_holds`, using the amount the recipient confirmed. Hours are the time from picked up to dropped off. Miles are the straight-line distance from donor to recipient, saved when the trip is claimed so that history stays the same if an address changes later. Driver totals include only trips whose donation was delivered.

**What a driver sees before claiming:** three estimates, all shown as "about."

| Estimate | How it's worked out |
|---|---|
| Distance to the donor | Straight line from the driver's current location to the donor's approximate location |
| Trip distance | Straight line from donor to recipient |
| Trip time | Trip distance at 20 miles an hour, rounded up to 5 minutes. For example, 4 miles is about 15 minutes. The speed is a starting guess |

The browser asks before sharing the driver's current location. It is used once to work out distances and is never saved or shown to anyone. If the driver says no, the site uses the location saved in their profile, or leaves this distance out if there isn't one.

The donor's location is rounded to an area of roughly half a mile before measuring. Otherwise, someone could check the distance from several places and work out the address.

**Who can claim a trip:** a driver counts as approved in either of two ways:
- **PlateForward approved them,** after they signed up on their own.
- **An approved organization invited them,** and that membership is still active. Their driver status stays "not requested," because PlateForward hasn't reviewed them.

| Trip is open to | Who can see and claim it |
|---|---|
| Any approved driver | Approved drivers nearby, whichever way they joined |
| Own volunteers | Active volunteers of the accepting recipient, at any distance |

A driver who was rejected or suspended can't claim any trip, even with an invitation. If an organization ends someone's membership, they can't claim new trips unless PlateForward approves them or another organization has invited them.

"Nearby" means the donor is within 10 miles of the driver's current location, or of their saved location if they don't share it. Drivers can change the distance in their profile. Ten miles is a starting guess.

**How room is calculated:** weekly capacity minus, for each donation that week, the pounds received, or the pounds held if it hasn't arrived. A medium donation holds 75 lb. If 40 lb arrives, 35 lb is given back. Weeks start on Monday in the recipient's time zone.

## 4. Donation statuses

```mermaid
stateDiagram-v2
    [*] --> Posted
    Posted --> Accepted: recipient accepts
    Posted --> Expired: no taker in time
    Posted --> Canceled: donor cancels
    Accepted --> DriverAssigned: driver claims
    DriverAssigned --> Accepted: driver releases
    Accepted --> PickedUp: staff pick up
    DriverAssigned --> PickedUp: driver picks up
    Accepted --> Delivered: donor drop-off confirmed
    PickedUp --> Delivered: recipient confirms
    Accepted --> Posted: recipient cancels
    Accepted --> Expired: never picked up
    DriverAssigned --> Expired: never picked up
    PickedUp --> Canceled: never arrived
    Delivered --> [*]
    Expired --> [*]
    Canceled --> [*]
```

- **A driver's "dropped off" does not mean Delivered.** It records a time and asks the recipient to confirm. Only the recipient can complete a donation, which keeps the main success metric honest.
- **If a recipient cancels,** the hold is released and the food is offered to other matches, as long as time remains.

## 5. Main actions

Each action is a database function, so its checks and changes succeed or fail together.

| Action | Who | What it checks and does |
|---|---|---|
| `post_donation` | Approved donor | Validates details, saves the donation, sends the first offers |
| `accept_offer` | Offered recipient | Checks the offer is open and room remains, takes the donation, holds room, closes other offers |
| `decline_offer` | Offered recipient | Closes that offer. If all have declined, starts the next round |
| `arrange_pickup` | Accepting recipient | Sets the method and which drivers can claim |
| `claim_pickup` | Driver who can claim it (see section 3) | Assigns the trip if it's still open and the driver has no other active trip. Saves the estimated miles |
| `release_pickup` | Assigned driver | Reopens the trip and alerts the recipient |
| `mark_picked_up`, `mark_dropped_off` | Assigned driver or staff | Records the time and alerts others. Dropping off ends a driver's trip, which hides addresses and phone numbers again |
| `confirm_delivery` | Accepting recipient | Saves pounds received, releases unused room, completes the donation. If the driver never marked it dropped off, records that too, so the trip ends |
| `cancel_donation` | Donor before acceptance, recipient after | Updates the status, releases any hold, and ends any trip |

### When two recipients accept at once

```mermaid
sequenceDiagram
    participant A as Pantry A
    participant DB as Database
    participant B as Pantry B
    A->>DB: Accept
    B->>DB: Accept
    DB->>DB: A changes Posted to Accepted
    DB-->>A: It's yours
    DB->>DB: B finds it is no longer Posted
    DB-->>B: Already taken
```

The key step only works if the donation is still available:

```sql
-- 1. Lock this recipient so two accepts can't use the same room
select weekly_capacity_lb from recipient_settings
where organization_id = :recipient for update;

-- 2. After checking room, take the donation only if it's still open
update donations
set status = 'accepted', accepted_by = :recipient
where id = :donation and status = 'posted'
returning id;   -- no row back means someone else got it
```

Step 1 covers a less obvious case: one pantry accepting two offers at the same time and going over its limit. Claiming a pickup uses the same "only if still open" check.

## 6. Matching

**Filter:** approved, not paused, within radius, accepts the food, enough room for the top of the size range, and open to receive it in time.

**Rank out of 100:**

| Factor | Points |
|---|---|
| Distance | 40 × (1 − distance ÷ radius) |
| Time since last donation | 25 × (days ÷ 14), up to 25. Full points if never |
| Top need | 20 if marked, otherwise 0 |
| Capacity fit | 15 × (room left after the hold ÷ weekly capacity) |

**Example:** Eastside Pantry is 4 miles away with a 10-mile radius, last got food 14 days ago, marked this as a top need, and would have 45 of 200 lb left. Its score is 24 + 25 + 20 + 3.4 = **72.4**.

Offers go to the top 3 for 30 minutes, or until the pickup window closes if that's sooner. Each recipient gets a donation offer only once.

**Distance is a straight line** between two map points. Addresses are turned into map points once, at sign-up. Real driving distance is longer, so the site says "about."

## 7. Timers

One job runs every minute. Each step is safe to repeat, so a late or doubled run causes no harm.

| Check | Action |
|---|---|
| Offer has expired | Close it, and start the next round if none are open |
| No matches remain | Tell the donor and show other options |
| No driver 1 hour before the window closes | Alert the recipient once |
| Pickup window closed with no pickup | Expire the donation, release the hold, and end any trip |
| Dropped off but not confirmed after 24 hours | Remind the recipient |
| Alerts waiting to send | Call the alert function |

## 8. Privacy and access

| Information | Who can see it |
|---|---|
| Donation details and general area | Donor, offered recipients, eligible drivers |
| Donor's name | Donor, offered recipients, and the assigned driver, including after the trip |
| Recipient's name | Recipient, the donor once accepted, and the assigned driver, including after the trip |
| Donor's address and phone | Donor, accepting recipient, and the assigned driver while the trip is active |
| Recipient's address and phone | Recipient, the assigned driver while the trip is active, and the donor if dropping off |
| Driver's name | Driver, and the donor and recipient on that trip, including afterward |
| Driver's current location | Nobody. Used once for distance and not saved |
| Driver's phone | Driver, and the donor and recipient while the trip is active |
| Match scores | Admins only |
| Everything | Admins |

- A driver's access to contact details, and others' access to the driver's phone, ends when the trip is dropped off, released, canceled, or expired. For staff pickup and donor drop-off, access ends when the donation is delivered, canceled, or expired.
- Call and text buttons open the phone's own apps, so nothing is sent through PlateForward. Both people see each other's real number, and hiding it later can't remove it from a call history. People are told this before they give a number.
- Past trips show names and general areas, never exact addresses or phone numbers.
- Rules are enforced in the database, not by hiding buttons on the website.
- Status changes happen only through the actions in section 5, never by editing a record directly.
- Secret keys stay in Supabase, never in the website code or GitHub.
- Invitation links expire and can be turned off.

## 9. When things fail

| Failure | What happens |
|---|---|
| Push notification fails or isn't set up | Email is sent too, and the alert appears in the site |
| Email service is down | Alerts stay in the queue and retry up to 5 times |
| Scheduled job stops | Expired offers are still refused, because `accept_offer` checks the time itself |
| Someone taps Accept twice | The second tap returns the same result |
| Driver loses signal | The site shows that the update wasn't saved and offers a retry |
| Address can't be found on the map | The organization corrects it before approval |

## 10. Growth

**Assumption for planning:** 100 donations a day at first, and 10,000 a day at 100 times the size. At roughly 10 alerts per donation, that's 1,000 alerts a day growing to 100,000.

| What strains first | Fix |
|---|---|
| **Alerts.** Email limits and sending one at a time | Send in batches and use a dedicated queue |
| **The one-minute job.** Too much to check in one run | Process in small batches and index by expiry time |
| **Matching in dense cities** | Location index, and a cap on candidates before scoring |
| **Manual approvals** | Automate nonprofit checks and review only exceptions |

The database itself isn't an early concern: 10,000 donations a day is about one every 9 seconds.

**Free plan limits**
- Supabase may pause free projects after a quiet week. Move to a paid plan before real organizations rely on the site. [1]
- Cloudflare's free plan allows 10 milliseconds of processing per request. The site avoids this by running in the browser. [2]

## Sources

1. [Supabase: project pausing](https://supabase.com/docs/guides/platform/free-project-pausing)
2. [Cloudflare: Workers pricing and limits](https://developers.cloudflare.com/workers/platform/pricing/)
3. [Supabase: database overview and add-ons](https://supabase.com/docs/guides/database/overview)
