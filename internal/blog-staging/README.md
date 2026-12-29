# Blog staging and local batch previews

Scheduled articles live only in `src/content/posts/`; their dates are recorded in
[the existing schedule](../../docs/daily-blog-schedule.json). Deployment and the
existing publication gate control when those production copies become public.

This folder is the queue for future drafts. New posts remain undated until
scheduling is authorized. Placing files here does not publish them. `internal/`
must stay outside production imports and output.

## Shared queue extension — November 25, 2026

[PR #302](https://github.com/nickrakovsky/dd_marketing/pull/302) added slots 50–59 at **14:30 UTC** on weekdays. Nick Rakovsky’s just-in-time delivery article (C) follows the first pair of training posts (A), the forklift video (B) follows the second pair, and Nick’s WMS outage article (C) follows the third. Nick’s article on judging unload times takes the reserved Thursday, December 10 slot at 14:30 UTC.

[PR #315](https://github.com/nickrakovsky/dd_marketing/pull/315) adds the six YouTube companions in slots 61–66, from December 11 through December 18 at the same release time. Their publication payloads and components live in the production folders.

Nick Rakovsky’s six articles from Recording 39 follow in slots 67–72 on December 21–24, 28 and 29. The queue skips December 25. They use the standard article template and existing citation cards.

The five YouTube companions YT16–YT20 fill slots 73–77 on December 30–31, 2026 and January 4–6, 2027. The queue skips New Year’s Day and the weekend.

| Schedule slot | Date | Source | Article |
|---|---|---|---|
| 50 | Thu 2026-11-26 | A | [Reporting carrier no-shows before they become client disputes](../../src/content/posts/3pl-carrier-no-shows.mdx) |
| 51 | Fri 2026-11-27 | A | [Scheduling overlapping loads in a multi-client warehouse](../../src/content/posts/multi-client-receiving-capacity.mdx) |
| 52 | Mon 2026-11-30 | C | [What does it cost to keep a just-in-time delivery promise?](../../src/content/posts/pricing-just-in-time-delivery.mdx) |
| 53 | Tue 2026-12-01 | A | [Resolving damage claims with consistent receiving inspection records](../../src/content/posts/receiving-inspection-records.mdx) |
| 54 | Wed 2026-12-02 | A | [How to price after-hours receiving at a 3PL](../../src/content/posts/after-hours-receiving-pricing.mdx) |
| 55 | Thu 2026-12-03 | B | [Look beyond the repair bill when a forklift keeps breaking down](../../src/content/posts/forklift-breakdowns-beyond-repair-bill.mdx) |
| 56 | Fri 2026-12-04 | A | [How 3PLs can use receiving records to bill for extra handling](../../src/content/posts/billing-extra-handling.mdx) |
| 57 | Mon 2026-12-07 | A | [When a 3PL should manage a client’s pickup bookings](../../src/content/posts/client-pickup-bookings.mdx) |
| 58 | Tue 2026-12-08 | C | [What can your warehouse ship while the WMS is down?](../../src/content/posts/shipping-during-a-wms-outage.mdx) |
| 59 | Wed 2026-12-09 | A | [Reclaiming receiving time from repeat driver calls and yard trips](../../src/content/posts/driver-calls-yard-trips.mdx) |
| 60 | Thu 2026-12-10 | C | [Before you judge an unloading crew’s pace, watch how the freight comes off](../../src/content/posts/judging-unload-times.mdx) |
| 61 | Fri 2026-12-11 | B | [What a trailer count can miss during a yard check](../../src/content/posts/trailer-location-and-loading-status.mdx) |
| 62 | Mon 2026-12-14 | B | [Why your most reliable picker can miss their hourly target](../../src/content/posts/warehouse-pick-targets.mdx) |
| 63 | Tue 2026-12-15 | B | [Can you take credit for faster truck turnaround at your pay review?](../../src/content/posts/truck-turnaround-pay-review.mdx) |
| 64 | Wed 2026-12-16 | B | [When is a lower freight quote worth the extra work?](../../src/content/posts/compare-freight-quotes.mdx) |
| 65 | Thu 2026-12-17 | B | [How to test what slips through warehouse receiving](../../src/content/posts/test-receiving-accuracy.mdx) |
| 66 | Fri 2026-12-18 | B | [How to test dock appointments when leadership expects detention charges](../../src/content/posts/testing-dock-appointments.mdx) |
| 67 | Mon 2026-12-21 | C | [When do you say no to a carrier?](../../src/content/posts/carrier-appointment-changes.mdx) |
| 68 | Tue 2026-12-22 | C | [Keeping drivers waiting can cost you a better freight rate.](../../src/content/posts/hidden-cost-of-driver-wait-time.mdx) |
| 69 | Wed 2026-12-23 | C | [Procurement placed the order. Who decides when it can come in?](../../src/content/posts/procurement-delivery-calendar.mdx) |
| 70 | Thu 2026-12-24 | C | [Why I don’t want a carrier waiting on your ERP](../../src/content/posts/erp-delays-and-dock-bookings.mdx) |
| 71 | Mon 2026-12-28 | C | [Why pay for dock scheduling if it’s already in your WMS?](../../src/content/posts/wms-appointment-scheduling.mdx) |
| 72 | Tue 2026-12-29 | C | [What can you get out of dock scheduling before you connect it to your WMS or ERP?](../../src/content/posts/dock-scheduling-before-integration.mdx) |
| 73 | Wed 2026-12-30 | B | [Where should you leave a gap in the dock schedule?](../../src/content/posts/dock-appointment-buffers.mdx) |
| 74 | Thu 2026-12-31 | B | [How to fix recurring packing errors on inbound shipments](../../src/content/posts/inbound-packing-errors.mdx) |
| 75 | Mon 2027-01-04 | B | [What to check when a delivery is one pallet short](../../src/content/posts/missing-pallets-at-receiving.mdx) |
| 76 | Tue 2027-01-05 | B | [What did the new hire have to ask on their first shift?](../../src/content/posts/warehouse-sop-new-hires.mdx) |
| 77 | Wed 2027-01-06 | B | [How to use order history to shorten pick routes](../../src/content/posts/warehouse-picking-order-mix.mdx) |

Read the [schedule](../../docs/daily-blog-schedule.json) before assigning a new date. The staging preview reads the scheduled production articles and components. Merge and deployment install this queue.

## Consolidated queue scheduled — October 23, 2026

Continue queue management on `codex/blog-posts-queue`, based on current `main`.
This branch consolidated the outstanding packages from
`codex/youtube-video-posts-batch` and `codex/queue-training-posts`, plus the
message-response draft saved in the YouTube worktree. Those source branches
are historical references, not parallel queues to maintain.

On October 23, the user authorized publication setup and a PR for all 12
articles, retaining their current titles, slugs, prose and illustrations.
The warehouse setup checklist was then explicitly excluded from the daily
queue: it publishes as evergreen and is eligible immediately after merge and
deployment.
This authorization supersedes the earlier draft-review notes, including the
provisional technology-project title. All six training articles have full
prose; the five bodies developed locally on October 22 are included.

The payloads now live only in `src/content/posts/` and `src/components/blog/`.
There are no remaining draft packages in this queue. The original 27 scheduled
slots are unchanged; the 11 daily entries occupy slots 28–38 at **06:30 fixed
UTC−08:00 / 14:30 UTC** on the dates below. They become eligible only after
the normal merge and deployment, subject to the existing publication gate.

The new source rotation is **A = training**, **B = YouTube**, with **C = Nick
audio** reserved for future approved articles. Slots 28–38 alternate A/B; the
warehouse setup checklist is a separate evergreen research article, with no
daily slot. This source rotation is recorded as `rotationGroup`; the
manifest's historical `group` A/B/C meanings remain unchanged.

| Schedule slot | Date | Source rotation | Title | URL |
|---|---|---|---|---|
| 28 | 2026-10-27 | A | Trucks Arriving Hours Early? How to Change the Pattern | `/posts/early-arrival-patterns` |
| 29 | 2026-10-28 | B | Find where freight slows down in your warehouse | `/posts/find-where-freight-slows-down` |
| 30 | 2026-10-29 | A | What to Do When Missing Paperwork Holds Up Receiving | `/posts/paperwork-delays` |
| 31 | 2026-10-30 | B | Set appointment limits by load type | `/posts/set-appointment-limits-by-load-type` |
| 32 | 2026-11-02 | A | Leading a Technology Project When Your Job Is Operations | `/posts/rollout-decisions` |
| 33 | 2026-11-03 | B | Get detention warnings while there’s still time to act | `/posts/get-detention-warnings-in-time-to-act` |
| 34 | 2026-11-04 | A | You Sent Directions. Why Are Drivers Still Getting Out to Ask Where To Go? | `/posts/driver-wayfinding` |
| 35 | 2026-11-05 | B | Agree which warehouse messages need an immediate response | `/posts/set-response-expectations-for-warehouse-messages` |
| 36 | 2026-11-06 | A | Receiving Keeps Falling Behind: How to Find Where the Work Gets Stuck | `/posts/receiving-backlogs` |
| 37 | 2026-11-09 | B | Confirm pickup details before the driver arrives | `/posts/confirm-pickup-details-before-the-driver-arrives` |
| 38 | 2026-11-10 | A | Can You Fine Carriers for Late Arrivals and No-Shows? | `/posts/missed-slot-fees` |

**Evergreen article:** “Warehouse Setup Checklist for a New Facility,” at
`/posts/warehouse-setup-checklist`. It has no scheduled daily position; its past
publication timestamp makes it eligible immediately on merge and deployment.

The manifest preserves the daily articles' original `internal/blog-staging/post-<number>/`
source paths, source hashes and unchanged-body hashes as provenance. Those
paths also preserve the existing local preview labels; they are not payload
copies to restore here. Warehouse audit, outbound dock management and
food-fulfilment work already on `main` need no duplicate entries.

## Package format and review

Each folder contains one `<slug>.mdx` article, its named Astro component and any
required CSS or unique assets. Preserve the accepted prose and source URLs.
Keep `pubDate` absent until scheduling is authorized. Do not add per-post guides,
previews, manifests, copied fonts or equivalent implementations.

Use the existing article framework: `src/content/config.ts`,
`src/components/pages/ArticlePage.astro`, `src/layouts/BlogPostLayout.astro` and
`keystatic.config.ts`. Components use the site's fonts and theme. MDX contains
named component tags, never imports, scripts or a separate page layout.

External citations use the existing `SmartLink` with explicit `href`,
`anchorText`, `title` and `snippet`. Preserve the sentence wording in
`anchorText`; verify the exact standalone source title, publication and year
from the source or its checked research record. Do not manufacture metadata
from a URL or substitute the publisher for the source title. Internal links
may remain ordinary Markdown.

```mdx
<SmartLink href="https://link.springer.com/article/10.1007/s40092-017-0228-4" anchorText="a 2017 inventory model" title="An EOQ model for non-instantaneous deteriorating items with two levels of storage under trade credit policy" snippet="Journal of Industrial Engineering International · 2017" />
```

From the repository root, check the queue and start its local preview:

```sh
npm run check:staging
npm run dev:staging
```

The preview at `/preview/staging` combines future drafts from this queue with
the scheduled production articles whose schedule `sourcePath` begins with
`staging/` or `internal/blog-staging/`. It reads each article's actual
publication date and reuses the site
layout and shared components; do not copy scheduled payloads back here. The
preview is available only through this local development configuration.
Do not expose the development server publicly.

The checker accepts optional package folders, `--site <checkout>` and
`--base-ref <ref>`. It compares slugs with the locally recorded `origin/main`
by default and reports its baseline without fetching. Refresh the publishing
base before the eventual publication review.

Agents perform code, compilation and runtime checks. The user reviews visuals,
including desktop/mobile layouts, both site themes, illustrations and source
cards. Do not perform visual inspection on the user's behalf. Preserve the
current batch's authorized titles, slugs and dates. For future batches, present
the titles and intended `/posts/<slug>` URLs for the user's editorial review;
passing checks do not approve titles, slugs or appearance.

For future posts, after the user's approval and scheduling instruction, move the intended public
content through the normal site workflow, register components in the existing
article and Keystatic maps, and assign dates using the existing schedule. Never
import this internal queue from production code or add a new scheduler.

## Nick Rakovsky posts scheduled — November 2, 2026

The five reviewed Nick audio posts are integrated into the production article and
component folders. They use source rotation C and extend the queue on the next
five weekdays at 06:30 fixed UTC−08:00 / 14:30 UTC. The original 38 slots are
unchanged. The user authorized a regular PR and will review automated checks
before merge; release still depends on the existing publication gate and deployment.

| Schedule slot | Date | Title | URL |
|---|---|---|---|
| 39 | 2026-11-11 | Before You Put AI to Work, Learn Its Limits | `/posts/learn-ai-limits-before-adoption` |
| 40 | 2026-11-12 | Warehouse Software Projects Fail When the New Process Is 'Optional' | `/posts/warehouse-software-optional-process` |
| 41 | 2026-11-13 | Don’t Lose Operational Know-How in the Rush to Adopt AI | `/posts/keep-operational-know-how-with-ai` |
| 42 | 2026-11-16 | Don’t Try To Automate the Give-and-Take Out of Logistics | `/posts/logistics-automation-give-and-take` |
| 43 | 2026-11-17 | Reduce Warehouse Travel by Connecting Inbound and Outbound Data | `/posts/connect-inbound-outbound-warehouse-data` |

Source paths and hashes in the schedule preserve provenance; no duplicate staged
payloads or private source recordings are included.


## Combined batch scheduled — November 16, 2026

PR [#299](https://github.com/nickrakovsky/dd_marketing/pull/299), on
`codex/daily-posts-queue-november`, adds the reviewed warehouse-process YouTube
post ahead of the four approved Recording 37 articles (D1–D4). The existing
43 slots are unchanged and finish on November 17. This five-post extension
uses the next weekdays at **06:30 fixed UTC−08:00 / 14:30 UTC**, in the order
the user requested.

| Schedule slot | Date | Source | Title | URL |
|---|---|---|---|---|
| 44 | 2026-11-18 | YouTube | Test one warehouse process change before rolling it out | `/posts/test-one-warehouse-process-change` |
| 45 | 2026-11-19 | D1 | What to Account for Before Bringing Truck Freight In-House | `/posts/truck-freight-in-house` |
| 46 | 2026-11-20 | D2 | Using Agency Staffing to Find People You Want to Keep | `/posts/agency-staffing-retention` |
| 47 | 2026-11-23 | D3 | What Running a Recycling Plant Taught Me About Costs That Arrive With the Load | `/posts/costs-arrive-with-the-load` |
| 48 | 2026-11-24 | D4 | Leaner Logistics Teams Depend More on Their Providers | `/posts/provider-dependence` |

The accepted prose, titles, slugs and interactions are preserved. The YouTube
article uses source rotation B; D1–D4 use C (Nick audio). Payloads now live only
in `src/content/posts/` and `src/components/blog/`, registered in the existing
article renderer and CMS. No duplicate packages remain here. The historical
source paths in the schedule preserve preview labels 29–33 and provenance.
Merge, deployment and the existing publication gate control release.

## Supervisor-deadline companion scheduled — November 17, 2026

The user approved post 34, “Give warehouse supervisors a deadline they can plan
around,” and requested its addition to the schedule. It occupies slot 49 on
**November 25, 2026 at 14:30 UTC**, at
`/posts/give-warehouse-supervisors-clear-deadlines`. Slots 1–48 are unchanged.

The article, `SupervisorWorkPlan.astro` and its stylesheet now live in the normal
production folders. Its accepted prose and interaction are preserved, with the
component registered in the existing article renderer and Keystatic. The local
preview continues at `/preview/staging/give-warehouse-supervisors-clear-deadlines`
using the production payload; no staged duplicate remains. The change is prepared
on `codex/youtube-supervisor-deadlines`, based on remote main after PR #299.
Merge and deployment install the queued release.
