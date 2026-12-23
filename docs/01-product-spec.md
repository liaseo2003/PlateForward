# PlateForward: Product Spec

**Author:** Lia Seo
**Status:** Draft. Based on desk research, not yet validated with users.
**Last updated:** December 23, 2026

**Contents:** [Overview](#1-overview) · [Problem and evidence](#2-problem-and-evidence) · [Existing options](#3-existing-options) · [Scope and success](#4-scope-and-success) · [Requirements by user](#5-requirements-by-user) · [Matching](#6-matching) · [Prioritization](#7-prioritization) · [Risks and assumptions](#8-risks-and-assumptions) · [After the first version](#9-questions-to-tackle-after-the-first-version) · [Sources](#sources)

---

## 1. Overview

PlateForward is a web app that matches surplus food from small restaurants and grocers with nearby pantries, meal programs, and food banks that can use it. Any eligible US organization can sign up.

**Why I'm building it:** In June 2026 I volunteered at the Oregon Food Bank. Staff told us they would cut volunteer slots starting in Q4 2026 because less food was coming in. Too Good To Go shows that businesses will hand off surplus when it's easy. I want to bring that simplicity to donations.

**How it works:** A donor posts food → PlateForward offers it to the best nearby matches → a recipient accepts → a driver picks it up → the recipient confirms it arrived.

## 2. Problem and evidence

> Small restaurants and grocers struggle to donate surplus food because each donation is small, unpredictable, and takes staff time to arrange. Nearby organizations go without food they could use.

**Supply is down and need is up**
- Oregon Food Bank received about 17.5M lb of USDA food in fiscal year 2025-26, down roughly 17% in a year. USDA disputes that it reduced food to emergency networks. [1]
- Oregon food bank leaders reported a 51% rise in visits over two years. [2]

**Most surplus is never donated**
- Restaurants and foodservice donate less than 1% of their surplus. [3] Grocery stores donate about 13%. [4]
- Nearly 70% of foodservice surplus is plate waste, which can't be donated. [3] At most about 30% is addressable.

**Why donations don't happen**

| Barrier | Evidence | Product response |
|---|---|---|
| Transportation | About 82% of 11 shelter respondents called it a barrier [5] | Pickup is built in |
| Not knowing where to donate | Almost half of surveyed restaurants were interested, but had little idea how to connect with shelters [5] | Automatic matching |
| Staff time | Emphasized by Nashville restaurants and caterers [6] | Post in under 2 minutes |
| Liability fears | A main barrier in a study of 51 NYC restaurants [7] | Explain legal protections in the app [8] |
| Limited receiving hours and storage | Reported by Nashville organizations [6] | Match on hours and capacity |

These surveys are small and local, so they suggest patterns rather than prove them.

## 3. Existing options

| Option | What it does | Possible gap to test |
|---|---|---|
| Too Good To Go | Sells surplus to consumers | Not built for donation, and competes for the same food |
| MealConnect | Matches businesses with Feeding America's network | May suit larger, regular donors better |
| Careit | Free donation app for businesses and nonprofits | Transport may fall on the donor |
| Food Rescue Hero, Food Rescue US | Volunteers deliver rescued food | Only where there is a local partner or site |
| Throwing it away | No effort | The real option to beat |

**Difference to test:** the fastest way to donate a small, irregular amount of food, with pickup included. The gaps are hypotheses from public information; I haven't used these tools as a donor yet.

## 4. Scope and success

| In the first version | Not in the first version |
|---|---|
| Small restaurants and grocers | Large chains, households |
| Unopened shelf-stable food, whole produce, packaged bread | Chilled, frozen, or prepared food |
| Volunteers from partner organizations, new driver sign-ups, staff pickup, donor drop-off | Paid drivers |
| Installable website (PWA), designed for computers first and usable on phones | Native apps, live GPS, payments |
| Calling or texting during a trip, using the phone's own apps | In-app chat |
| Trip history and totals for drivers | Volunteer hours letters |

**Main metric: completed donations per week,** counted only when the recipient confirms delivery.

| Supporting metric | Starting target |
|---|---|
| Median time to post | Under 2 minutes |
| Donations accepted by a recipient | 60% or more |
| Accepted donations that are delivered | 90% or more |
| Deliveries with a reported problem | Under 5% |

Targets are starting guesses to revise with real usage.

## 5. Requirements by user

Everything here is in the first version. Each ID can become a GitHub issue. [Section 5.5](#55-pages) lists the pages each person sees.

### 5.1 Donor: small restaurant or grocer

> As a donor, I want to hand off surplus quickly and know it was used, so that donating is easier than throwing it away.

**Set up**
- [ ] **D1.** Sign up with business name, address, contact, and usual pickup hours.
- [ ] **D2.** See approval status, and get an email once approved to post.
- [ ] **D3.** Read a short explanation of food donation liability protections.

**Post food**
- [ ] **D4.** Post food type, amount, use-by date, and pickup window. Photo and notes are optional.
- [ ] **D5.** Choose small, medium, or large, with no weighing. Each size shows everyday examples for the food type chosen (see the size guide below).
- [ ] **D6.** Confirm the food is unopened or whole, within date, and safely stored.
- [ ] **D7.** Say whether drop-off is possible.
- [ ] **D8.** Edit or cancel a post until a recipient accepts.

**Hand off and follow up**
- [ ] **D9.** See donations in progress, including who accepted, who is picking up, and when.
- [ ] **D10.** Get notified by push and email on acceptance, pickup, and delivery.
- [ ] **D11.** If no one can take the food, find out right away and see other options, including inviting a local organization.
- [ ] **D12.** See total pounds donated, and a list of past donations.
- [ ] **D13.** Call or text the driver while a trip is active.

**Size guide**

| Food | Small (up to 25 lb) | Medium (26–75 lb) | Large (76–200 lb) |
|---|---|---|---|
| Shelf-stable | 20 soup cans, or 3 large #10 cans | 2 cases of 24 soup cans, or 8 large #10 cans | 5 cases of 24 soup cans, or three 50 lb bags of rice |
| Whole produce | 50 apples, or two 10 lb bags of potatoes | One 40 lb case of bananas, or one 50 lb sack of potatoes | 4 cases of bananas, or three 50 lb sacks of potatoes |
| Packaged bread | 15 sandwich loaves, or 25 packs of 8 buns | 40 sandwich loaves, or 100 baguettes | 100 sandwich loaves, or 150 packs of 8 buns |

Examples assume typical package weights: soup can 1.1 lb, #10 can 7 lb, apple 0.4 lb, sandwich loaf 1.25–1.5 lb, pack of 8 buns 0.8–0.95 lb, baguette 0.55 lb.

### 5.2 Recipient: pantry, meal program, or food bank

> As a recipient, I want offers only for food I can use and have room for, so that I don't waste time or turn food away.

**Set up**
- [ ] **R1.** Sign up with organization details and proof of eligibility.
- [ ] **R2.** Set address, travel radius, accepted food types, and receiving hours.
- [ ] **R3.** Set how many pounds can be taken each week.
- [ ] **R4.** Mark the food types needed most.
- [ ] **R5.** Update capacity or pause offers at any time.

**Bring your volunteers**

*PlateForward partners with food banks and pantries that may already have volunteers delivering food.*
- [ ] **R6.** Invite existing delivery volunteers to join as drivers by sharing a link. Each volunteer chooses whether to join.
- [ ] **R7.** See which volunteers have joined.
- [ ] **R8.** End a volunteer's access when they no longer help the organization. They then need PlateForward approval, or another organization's invitation, to claim more trips.

**Accept food**
- [ ] **R9.** Get offers by push notification, by email, and in the app, showing food, amount, distance, and pickup window.
- [ ] **R10.** Accept or decline. The Offers page lists open offers only. Accepting holds the top of the size range (75 lb for medium), and canceling releases it.

**Arrange pickup**
- [ ] **R11.** Choose who brings the food: own staff, own volunteers only, any approved driver nearby, or the donor if drop-off is offered. "Any approved driver" includes volunteers invited by other organizations.
- [ ] **R12.** Get an alert if no driver has claimed the pickup 1 hour before the window closes, with the option to switch to another choice.

**Receive food**
- [ ] **R13.** Confirm delivery and about how much arrived. An estimate is fine, and any unused room is given back.
- [ ] **R14.** Report a problem, such as unusable food or a missed delivery.
- [ ] **R15.** See deliveries in progress first, with past deliveries below. Confirming a delivery opens from one in progress.
- [ ] **R16.** Call or text the driver while a trip is active.

### 5.3 Driver: volunteer

> As a driver, I want clear, short trips that fit my schedule, so that my time isn't wasted.

There are two ways to become a driver. After joining, both types complete trips the same way.

#### A. Invited volunteer

*Already volunteers with a partner food bank, pantry, or meal program.*
- [ ] **V1.** Join through the organization's invitation link with name and phone number, and confirm the same driver requirements as V5.
- [ ] **V2.** Start without separate PlateForward approval, because the organization already knows them.
- [ ] **V3.** See and claim any nearby trip open to approved drivers, from any recipient, plus trips their own organization keeps for its volunteers.

#### B. New driver

*Signs up directly and has no connection to a partner organization.*
- [ ] **V4.** Sign up with name, contact details, area, vehicle type, and availability.
- [ ] **V5.** Confirm they are 18 or older with a valid license and car insurance, and agree to the food safety and conduct rules.
- [ ] **V6.** See approval status, and get an email once approved. Pickups can't be claimed before then.
- [ ] **V7.** Once approved, see and claim any nearby trip open to approved drivers.

#### Both: complete a trip
- [ ] **V8.** Before claiming, see the general areas, amount, time window, about how far the donor is from where the driver is now, and the estimated distance and time from donor to recipient. Business names stay hidden.
- [ ] **V9.** Claim a pickup. Only one driver can claim each one, and a driver can have only one active trip.
- [ ] **V10.** After claiming, see the names, exact addresses, contacts, and instructions for pickup and drop-off. Addresses and contacts are hidden again when the trip ends.
- [ ] **V11.** Release a pickup if plans change, which reopens it and alerts the recipient.
- [ ] **V12.** Mark the food as picked up, then as dropped off. Dropping off ends the trip.
- [ ] **V13.** Report a problem at pickup, such as a closed business or missing food.
- [ ] **V14.** See the active trip on one page. When there isn't one, it says: "No trip right now. Visit Find trips to look for one."
- [ ] **V15.** Call or text the donor and the recipient while the trip is active.

#### Both: after a trip
- [ ] **V16.** See past trips, with total trips, estimated miles, estimated hours, and pounds delivered.
- [ ] **V17.** Update their own details, such as phone number, vehicle, and availability.

### 5.4 Admin: PlateForward team

> As an admin, I want to approve organizations and new drivers and handle problems, so that people can trust the platform.

- [ ] **A1.** Approve or reject donor and recipient sign-ups, with a reason.
- [ ] **A2.** Check nonprofit status, with another route for church pantries and sponsored programs that may not appear in IRS search.
- [ ] **A3.** Review and approve or reject new drivers before their first pickup.
- [ ] **A4.** View reported problems and suspend an account.
- [ ] **A5.** See the metrics in section 4, by area.

### 5.5 Pages

| Person | Links in the header | Menu under the account name |
|---|---|---|
| Donor | Post food, Donations | Profile, Log out |
| Recipient | Offers, Deliveries, Volunteers | Profile, Log out |
| Driver | Find trips, Current trip, Past trips | Profile, Log out |
| Admin | Approvals, Problems, Metrics | Log out |

**Each login has one role.** Someone who works for a recipient and also drives uses two logins, each with its own email address.

| Page | What it shows, from top to bottom |
|---|---|
| **Donations** (donor) | Donations in progress, total pounds donated, then past donations |
| **Offers** (recipient) | Open offers only |
| **Deliveries** (recipient) | Deliveries in progress, then past deliveries. Choosing who picks up and confirming delivery both open from one in progress |
| **Find trips** (driver) | Trips the driver can claim, with the details in V8 |
| **Current trip** (driver) | The one active trip, or the message in V14 |
| **Past trips** (driver) | Total trips, estimated miles, estimated hours, and pounds delivered, then the list of trips |

**How totals are counted**
- **Pounds** are what the recipient said arrived, so they count only after delivery is confirmed.
- **Trips, miles, and hours** also count only after delivery is confirmed. Until then, a dropped-off trip is listed as "Waiting for confirmation."
- **Miles** are the straight-line distance from pickup to drop-off. **Hours** are the time between marking the food picked up and dropped off. Neither includes getting to the pickup, so both are shown as "about."

**Wireframes** are in [`docs/wireframes`](wireframes). They were drawn before this list, so follow the list where names differ: "Pickups" is now Deliveries, "Available pickups" is Find trips, "My trips" is split into Current trip and Past trips, and "Food and capacity" is part of Profile. The driver wireframe also shows business names before claiming and a map; names now appear only after claiming, and the map is not in the first version.

## 6. Matching

**Step 1: Filter.** A recipient must pass every check: approved and not paused, donor within its radius, food type accepted, amount fits remaining weekly capacity, and open to receive the food in time.

**Step 2: Rank.** The rest are scored out of 100.

| Factor | Weight | Why |
|---|---|---|
| Distance | 40 | Shorter trips are more likely to happen |
| Time since last donation | 25 | Keeps the closest organization from getting everything |
| Marked as a top need | 20 | Sends food where it helps most |
| Capacity fit | 15 | Favors those with comfortable room left |

**Step 3: Offer.** The top 3 are notified, and the first to accept gets the donation. If all decline, or none accept within 30 minutes, the next 3 are notified.

**Example:** A cafe posts 40 lb of canned goods. Pantry A is 2 miles away but has only 20 lb of capacity left, so it's filtered out. Pantry B is 4 miles away with room to spare, so it gets the offer.

**Donation statuses:** Posted → Accepted → Driver assigned → Picked up → Delivered. A donation can also end as Canceled or Expired. "Driver assigned" is skipped for staff pickup and drop-off.

Clear rules make each match easy to explain, and there's no data yet to train a model on.

## 7. Prioritization

**Score = impact on completed donations ÷ effort,** each rated 1 to 5. The score guides the order but doesn't decide it alone. The first version includes everything needed to complete a donation, plus enough drivers to make pickups reliable.

| Feature | Impact | Effort | Score | Release |
|---|---|---|---|---|
| Donation posting | 5 | 2 | 2.5 | **First** |
| Status and confirmation | 4 | 2 | 2.0 | **First** |
| Push notifications | 4 | 2 | 2.0 | **First** |
| Call or text during a trip | 4 | 2 | 2.0 | **First** |
| Accounts and approval | 5 | 3 | 1.7 | **First** |
| Pickup with invited volunteers | 5 | 3 | 1.7 | **First** |
| Past activity and totals | 3 | 2 | 1.5 | **First** |
| Matching and offers | 5 | 4 | 1.3 | **First** |
| Open driver sign-up | 4 | 4 | 1.0 | **First** |
| Repeat a past donation | 3 | 2 | 1.5 | Next |
| Text message alerts | 3 | 2 | 1.5 | Next |
| Donation export | 3 | 2 | 1.5 | Next |
| Chilled and frozen food | 4 | 4 | 1.0 | Next |
| Volunteer hours letter, confirmed by the recipient organization | 2 | 2 | 1.0 | Next |
| Splitting large donations | 3 | 4 | 0.8 | Next |
| In-app chat | 2 | 4 | 0.5 | Next |
| Prepared hot food | 3 | 5 | 0.6 | Later |
| Live driver map | 2 | 5 | 0.4 | Later |
| Native mobile apps | 2 | 5 | 0.4 | Later |

**Key tradeoffs**
- **Matching** scores lower than some later features, but it's the core of the product.
- **Open driver sign-up** is in the first version despite its effort because transportation is a major barrier, and not every organization has volunteers who drive. Approval before the first pickup helps protect trust.
- **Push notifications** are in the first version because recipients have only 30 minutes to respond. Email is the backup, since iPhone users must add the site to their home screen before push works.
- **Chilled food** waits for safety and simplicity, though this may exclude a lot of restaurant surplus. It's the cut I'm least sure about.
- **In-app chat** waits because calling or texting covers urgent questions during a trip with much less to build.

## 8. Risks and assumptions

| Risk | Response |
|---|---|
| Users are too spread out to match | Be honest when no one is nearby, prompt local invitations, and track results by area |
| Unsafe or unusable food | Limit food types, require donor confirmation, and allow problem reports |
| Driver no-shows | Alerts, released pickups, and staff pickup as a backup |
| A recipient may not know the driver | Every driver is either approved by PlateForward or invited by an approved organization. Recipients can keep a trip for their own volunteers, and accounts can be suspended |
| Phone numbers are shared during a trip | Show them only while the trip is active, and tell people before they join. The site can't remove a number from someone's call history |
| Driver safety and accident coverage | Get legal and insurance advice before real drivers use the site |

**Assumptions to test**
1. Small donors regularly have shelf-stable food, produce, or bread left over.
2. They would donate it rather than sell it through Too Good To Go.
3. Existing tools don't already serve them well.
4. Recipients want small, irregular donations.
5. Recipients will keep capacity updated and respond within 30 minutes.
6. Partner organizations have volunteers who deliver food, and will invite them.
7. Volunteers will take short-notice trips, and recipients will trust approved new drivers.

## 9. Questions to tackle after the first version

**Food and matching**
- Is enough surplus chilled or frozen to make that the next feature?
- Should food banks get only large donations, since they work in bulk?
- Do the matching weights send food to the right places, and is it shared fairly?

**Drivers**
- Which group completes more trips: invited volunteers or new drivers?
- Is an organization's invitation enough of a check for volunteers who also drive for others?

**Growth**
- Which areas have enough donors, recipients, and drivers to match reliably?
- Who approves organizations and drivers once there are too many to review by hand?

## Sources

1. [Union-Bulletin, October 2026](https://www.union-bulletin.com/news/local/topics/federal_focus/federal-focus-local-food-banks-see-more-demand-with-less-food-to-go-around/article_3c476450-e964-4858-8662-5311abb3cbac.html)
2. [Citizen Portal, August 2026](https://citizenportal.ai/articles/9323324/Oregon/Executive/Organizations/State-Agencies/Governors-Office/Food-banks-say-demand-has-surged-and-supplies-fallen-after-federal-SNAP-changes)
3. [ReFED, Restaurants and Foodservice, 2024 data](https://refed.org/stakeholders/restaurants-and-foodservice/)
4. [The Cool Down, citing ReFED 2026](https://www.thecooldown.com/?p=734613). Secondhand; other coverage applies the 13% to all donatable food, so check the ReFED report before quoting it.
5. [TCU, Fort Worth surveys, 2018](https://srs.tcu.edu/media/uploads/2018/NTDT2018RACK5068.pdf)
6. [Environmental Law Institute, Nashville analysis](https://www.eli.org/vibrant-environment-blog/analyzing-food-rescue-landscape-nashville-tennessee)
7. [Merkle, NYC restaurant study, 2021](https://www.etd.ceu.edu/2021/merkle_eden.pdf)
8. [USDA, Good Samaritan Act guidance](https://www.usda.gov/sites/default/files/documents/calling-all-food-sector-businesses.pdf). Covers good-faith donations, but not gross negligence or intentional misconduct.

Existing options: [Orange County, NC app guide](https://orangecountync.gov/DocumentCenter/View/26852), [Food Tank](https://foodtank.com/?p=26261), [Food Rescue Hero](https://apps.apple.com/app/id1518660483), [Food Rescue US](https://foodrescue.us/?p=16), [Careit listing](https://similarweb.com/app/apple/1574145523/vs/1134102177), [Portland Monthly on Too Good To Go](https://www.pdxmonthly.com/news-and-city-life/2021/06/leftover-food-app-aims-to-help-climate-change-portland)

The volunteer-slot cut is what I was told in person. I haven't found a public source for it.
