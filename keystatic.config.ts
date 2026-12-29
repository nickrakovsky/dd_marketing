/// <reference types="vite/client" />
import { config, fields, collection, singleton } from '@keystatic/core';
import { block, inline, mark, wrapper } from '@keystatic/core/content-components';

const isProd = import.meta.env.PROD;

// Body images must point at the same directory/publicPath the MDX files already
// use, otherwise the editor cannot resolve `![alt](../../assets/blog-images/x.webp)`
// to a real asset and rewrites it as escaped literal text (`!\[alt]\(...)`) on save.
const mdxImageOptions = {
    directory: 'src/assets/blog-images/',
    publicPath: '../../assets/blog-images/',
};

// Every component that appears in an MDX body MUST be declared here. Keystatic's
// editor parses the body against this map and throws "Missing component
// definition for X" on anything undeclared, which makes the entry unopenable in
// the CMS. Keep in sync with the `components={{ ... }}` maps in
// src/pages/posts/[slug].astro, src/pages/videos/[slug].astro and
// src/pages/micro-apps/[slug].astro.
//
// The editor also cannot parse ESM `import`/`export` statements inside MDX
// bodies ("Unhandled type mdxjsEsm"), so components must be supplied via those
// Astro render maps rather than imported in the MDX itself.
const mdxComponents = {
    DockBufferTrial: block({
        label: 'Dock appointment buffers and driver wait times',
        schema: {},
    }),
    PackingChangeTrial: block({
        label: 'Delivery checks after a packing change',
        schema: {},
    }),
    ReceivingDispatchCheck: block({
        label: 'Pallets ordered, shipped and received',
        schema: {},
    }),
    CheckInDeskInstructions: block({
        label: 'Check-in instructions for a new coordinator',
        schema: {},
    }),
    PickAisleTrial: block({
        label: 'Picking distances for different order mixes',
        schema: {},
    }),
    NoShowRecoveryWindow: block({
        label: 'Replacement booking window after a no-show',
        schema: {},
    }),
    SharedReceivingCapacity: block({
        label: 'Receiving capacity for overlapping loads',
        schema: {},
    }),
    ReceivingInspectionMatch: block({
        label: 'Match a damage claim to its receiving record',
        schema: {},
    }),
    AfterHoursReceivingPrice: block({
        label: 'After-hours receiving price',
        schema: {},
    }),
    ExtraHandlingReceipt: block({
        label: 'Extra handling on a warehouse receipt',
        schema: {},
    }),
    PickupBookingWorkload: block({
        label: 'Staff time for pickup booking changes',
        schema: {},
    }),
    DriverFollowUpTime: block({
        label: 'Time spent following up with drivers',
        schema: {},
    }),
    DeliveryPromiseCost: block({
        label: 'Just-in-time delivery costs',
        schema: {},
    }),
    OutageHandoff: block({
        label: 'Shipment handoff during a WMS outage',
        schema: {},
    }),
    UnloadComparison: block({
        label: 'LTL unloading timeline',
        schema: {},
    }),
    YardCheckComparison: block({
        label: 'Yard check walkthrough',
        schema: {},
    }),
    YardMoveDispatch: block({
        label: 'Manual and rules-based yard dispatch',
        schema: {},
    }),
    YardProcessSteps: block({
        label: 'Seven yard management steps and responsibilities',
        schema: {},
    }),
    TimeSlotTimeline: block({
        label: 'Arrival window and clamp truck availability',
        schema: {},
    }),
    AppointmentChange: block({
        label: 'Effect of an early, delayed or cancelled delivery on the next booking',
        schema: {},
    }),
    PickTargetComparison: block({
        label: 'Pick targets and shared checking work',
        schema: {},
    }),
    TurnaroundReviewComparison: block({
        label: 'Truck turnaround time for a pay review',
        schema: {},
    }),
    FreightQuoteComparison: block({
        label: 'Freight quotes and handling work',
        schema: {},
    }),
    ReceivingTestLoad: block({
        label: 'Receiving checks on a test delivery',
        schema: {},
    }),
    DockAppointmentTrial: block({
        label: 'Dock appointment trial comparison',
        schema: {},
    }),
    ForkliftDowntimeImpact: block({
        label: 'Forklift downtime and loading capacity',
        schema: {},
    }),
    SupervisorWorkPlan: block({
        label: 'Supervisor task order and deadlines',
        schema: {},
    }),
    InspectionPointTrial: block({
        label: 'Warehouse process trial comparison',
        schema: {},
    }),
    FreightCoverage: block({
        label: 'Freight run cover and commitments',
        schema: {},
    }),
    AgencyContinuity: block({
        label: 'Agency staffing continuity',
        schema: {},
    }),
    IncomingLoadLoss: block({
        label: 'Costs arriving with an incoming load',
        schema: {},
    }),
    ProviderDependence: block({
        label: 'Logistics provider dependence',
        schema: {},
    }),
    AILimits: block({
        label: 'AI delivery quantity check',
        schema: {},
    }),
    ProcessOptional: block({
        label: 'Warehouse process adoption',
        schema: {},
    }),
    OperationalKnowHow: block({
        label: 'AI receiving investigation',
        schema: {},
    }),
    LogisticsGiveAndTake: block({
        label: 'Logistics working relationship',
        schema: {},
    }),
    WarehouseTravel: block({
        label: 'Connected warehouse moves',
        schema: {},
    }),
    WmsConnectedOperations: block({
        label: 'Connected warehouse operations',
        schema: {},
    }),
    WarehouseProcessComparison: block({
        label: 'Warehouse Process Comparison',
        schema: {},
    }),
    DynamicSlottingRefill: block({
        label: 'Dynamic Slotting Refill',
        schema: {},
    }),
    TeamCoverageScenarios: block({
        label: 'Team Coverage Scenarios',
        schema: {},
    }),
    DwellTimeJourney: block({
        label: 'Dwell Time Journey',
        schema: {},
    }),
    PickRouteMap: block({
        label: 'Warehouse pick route map',
        schema: {},
    }),
    SlottingTrial: block({
        label: 'Slotting and replenishment time',
        schema: {},
    }),
    BatchPickingExample: block({
        label: 'Batch picking comparison',
        schema: {},
    }),
    PutawayTiming: block({
        label: 'Putaway staffing timeline',
        schema: {},
    }),
    OptimizationChecklist: block({
        label: 'Warehouse optimization shift worksheet',
        schema: {},
    }),
    WarehouseTwinSchedule: block({
        label: 'Digital twin dock schedule',
        schema: {},
    }),
    WarehouseTwinReplay: block({
        label: 'Digital twin shift replay',
        schema: {},
    }),
    WarehouseAuditFigure: block({
        label: 'Warehouse Audit Figure',
        schema: {
            section: fields.select({
                label: 'Section',
                options: [
                    { label: "Slotting", value: 'slotting' },
                    { label: "Discrepancies", value: 'discrepancies' },
                    { label: "Counts", value: 'counts' },
                    { label: "Drift", value: 'drift' },
                    { label: "Staging", value: 'staging' },
                ],
                defaultValue: 'slotting',
            }),
        },
    }),
    ManagementFigure: block({
        label: 'Management Figure',
        schema: {
            section: fields.select({
                label: 'Section',
                options: [
                    { label: "Storage", value: 'storage' },
                    { label: "Wait", value: 'wait' },
                ],
                defaultValue: 'storage',
            }),
        },
    }),
    TeamIncentives: block({
        label: 'Team Incentives',
        schema: {
            section: fields.select({
                label: 'Section',
                options: [
                    { label: "Guide", value: 'guide' },
                    { label: "Board", value: 'board' },
                    { label: "Bonus", value: 'bonus' },
                    { label: "Training", value: 'training' },
                ],
                defaultValue: 'guide',
            }),
        },
    }),
    UnloadingFigure: block({
        label: 'Unloading Figure',
        schema: {
            section: fields.select({
                label: 'Section',
                options: [
                    { label: "Unloading", value: 'unloading' },
                    { label: "Pallets", value: 'pallets' },
                    { label: "Receipt", value: 'receipt' },
                ],
                defaultValue: 'unloading',
            }),
        },
    }),
    CarrierScorecard: block({
        label: 'Carrier Scorecard',
        schema: {
            section: fields.select({
                label: 'Section',
                options: [
                    { label: "Calculator", value: 'calculator' },
                    { label: "Booking", value: 'booking' },
                    { label: "Overlap", value: 'overlap' },
                    { label: "Savings", value: 'savings' },
                    { label: "Dispatch", value: 'dispatch' },
                ],
                defaultValue: 'calculator',
            }),
        },
    }),
    DockCongestion: block({
        label: 'Dock Congestion',
        schema: {
            section: fields.select({
                label: 'Section',
                options: [
                    { label: "Arrivals", value: 'arrivals' },
                    { label: "Transfer", value: 'transfer' },
                    { label: "Visit", value: 'visit' },
                ],
                defaultValue: 'arrivals',
            }),
        },
    }),
    DropTrailerFigure: block({
        label: 'Drop Trailer Figure',
        schema: {
            section: fields.select({
                label: 'Section',
                options: [
                    { label: "Tractor", value: 'tractor' },
                    { label: "Pool", value: 'pool' },
                    { label: "Moves", value: 'moves' },
                    { label: "Shuttle", value: 'shuttle' },
                    { label: "Bookings", value: 'bookings' },
                    { label: "Duration", value: 'duration' },
                ],
                defaultValue: 'tractor',
            }),
        },
    }),
    DetentionFigure: block({
        label: 'Detention Figure',
        schema: {
            section: fields.select({
                label: 'Section',
                options: [
                    { label: "Clock", value: 'clock' },
                    { label: "Records", value: 'records' },
                    { label: "Geofence", value: 'geofence' },
                    { label: "Invoice", value: 'invoice' },
                ],
                defaultValue: 'clock',
            }),
        },
    }),
    DirectorFigure: block({
        label: 'Director Figure',
        schema: {
            section: fields.select({
                label: 'Section',
                options: [
                    { label: "Discount", value: 'discount' },
                    { label: "Trial", value: 'trial' },
                    { label: "Decisions", value: 'decisions' },
                    { label: "Delays", value: 'delays' },
                ],
                defaultValue: 'discount',
            }),
        },
    }),
    RecruitingFigure: block({
        label: 'Recruiting Figure',
        schema: {
            section: fields.select({
                label: 'Section',
                options: [
                    { label: "Training", value: 'training' },
                    { label: "Overtime", value: 'overtime' },
                    { label: "Advert", value: 'advert' },
                    { label: "Plan", value: 'plan' },
                    { label: "Interview", value: 'interview' },
                ],
                defaultValue: 'training',
            }),
        },
    }),
    NearshoringFigure: block({
        label: 'Nearshoring Figure',
        schema: {
            section: fields.select({
                label: 'Section',
                options: [
                    { label: "Imports", value: 'imports' },
                    { label: "Route", value: 'route' },
                    { label: "Crossing", value: 'crossing' },
                    { label: "Investment", value: 'investment' },
                ],
                defaultValue: 'imports',
            }),
        },
    }),
    ColdChainGuide: block({
        label: 'Cold Chain Guide',
        schema: {
            section: fields.select({
                label: 'Section',
                options: [
                    { label: "Navigation", value: 'navigation' },
                    { label: "Inspection", value: 'inspection' },
                    { label: "Handoff", value: 'handoff' },
                    { label: "Requirements", value: 'requirements' },
                    { label: "Checklist", value: 'checklist' },
                    { label: "Release", value: 'release' },
                    { label: "Alarm", value: 'alarm' },
                    { label: "Trace", value: 'trace' },
                    { label: "Sources", value: 'sources' },
                ],
                defaultValue: 'navigation',
            }),
        },
    }),
    CoordinatorGuide: block({
        label: 'Coordinator Guide',
        schema: {
            section: fields.select({
                label: 'Section',
                options: [
                    { label: "Navigation", value: 'navigation' },
                    { label: "Paths", value: 'paths' },
                    { label: "Shift", value: 'shift' },
                    { label: "Scope", value: 'scope' },
                    { label: "Training", value: 'training' },
                    { label: "Handoff", value: 'handoff' },
                    { label: "Pay", value: 'pay' },
                    { label: "Comparison", value: 'comparison' },
                    { label: "Postings", value: 'postings' },
                    { label: "Offer", value: 'offer' },
                    { label: "International", value: 'international' },
                    { label: "Resume", value: 'resume' },
                    { label: "Interview", value: 'interview' },
                    { label: "Sources", value: 'sources' },
                ],
                defaultValue: 'navigation',
            }),
        },
    }),
    ArticleResource: block({
        label: 'Article Resource',
        schema: {
            id: fields.select({
                label: 'Placement',
                options: [
                    { label: "Receiving download", value: 'receiving-download' },
                    { label: "Receiving download end", value: 'receiving-download-end' },
                    { label: "Interview guide", value: 'interview-guide' },
                    { label: "Interview guide end", value: 'interview-guide-end' },
                    { label: "Warehouse audit sheet", value: 'warehouse-audit-sheet' },
                    { label: "Dock audit sheet for one delivery", value: 'dock-audit-sheet' },
                    { label: "Manager readiness sheet", value: 'manager-readiness-sheet' },
                    { label: "Incentive pilot sheet", value: 'incentive-pilot-sheet' },
                    { label: "Scorecard 1", value: 'scorecard-1' },
                    { label: "Scorecard 2", value: 'scorecard-2' },
                    { label: "Scorecard 3", value: 'scorecard-3' },
                    { label: "Dock shift log sheet", value: 'dock-shift-log-sheet' },
                    { label: "Center charter sheet", value: 'center-charter-sheet' },
                    { label: "Coverage sheet", value: 'coverage-sheet' },
                    { label: "Director case sheet", value: 'director-case-sheet' },
                ],
                defaultValue: 'receiving-download',
            }),
        },
    }),
    ArticleVideo: block({
        label: 'Article Video',
        schema: {
            id: fields.select({
                label: 'Clip',
                options: [
                    { label: "Which door can take the refrigerated load?", value: 'E4DGu3dwsxY' },
                    { label: "Stop Letting Carrier Emails Run Your Dock", value: 'y9ZJO3Jzs8w' },
                    { label: "Investigating inventory shrinkage", value: '_Tzt10Q2yTA' },
                    { label: "Your first weeks as warehouse manager", value: 'xlcMFa_qXJU' },
                    { label: "The power of a shout-out", value: 'cpCqE5AVCaY' },
                    { label: "Four hidden warehouse management mistakes", value: 'e_Shxlc-F_0' },
                    { label: "Drop Trailers vs Live Unload: Which Is Better?", value: 'JQuf6WAYM4o' },
                    { label: "How to Avoid Detention Time & Demurrage Before Fees Pile Up", value: 'zuzG9GArpic' },
                ],
                defaultValue: 'E4DGu3dwsxY',
            }),
        },
    }),
    DwellCalculator: block({
        label: 'Dwell Calculator',
        schema: {},
    }),
    DwellBookings: block({
        label: 'Dwell Bookings',
        schema: {},
    }),
    DwellRecovery: block({
        label: 'Dwell Recovery',
        schema: {},
    }),
    DwellReductions: block({
        label: 'Dwell Reductions',
        schema: {},
    }),
    DwellClocks: block({
        label: 'Dwell Clocks',
        schema: {},
    }),
    StockCalculator: block({
        label: 'Stock Calculator',
        schema: {},
    }),
    UnloadCost: block({
        label: 'Unload Cost',
        schema: {},
    }),
    DropCalculator: block({
        label: 'Drop Calculator',
        schema: {},
    }),
    DetentionCalculator: block({
        label: 'Detention Calculator',
        schema: {},
    }),
    CoEPilotVisit: block({
        label: 'CoE warehouse pilot visit',
        schema: {},
    }),
    AuditChecklist: block({
        label: 'Audit Checklist',
        schema: {},
    }),
    WarehouseKpiDashboard: block({
        label: 'Warehouse KPI dashboard',
        schema: {},
    }),
    OutboundLogisticsDashboard: block({
        label: 'Outbound logistics dashboard',
        schema: {},
    }),
    ArticleExample: wrapper({
        label: 'Article Example',
        schema: {},
    }),
    DockDelayCosts: block({
        label: 'Dock delay costs',
        schema: {},
    }),
    SharedDoorTimeline: block({
        label: 'Shared door timeline',
        schema: {},
    }),
    WarehouseTwinSignals: block({
        label: 'Dock sensor and staging scan',
        schema: {},
    }),
    SetupChecklistDownload: block({
        label: 'Warehouse setup checklist signup',
        schema: {},
    }),
    ReceivingSteps: block({
        label: 'Seven steps of warehouse receiving',
        schema: {},
    }),
    StoreOrderAllocation: block({
        label: 'Store order allocation',
        schema: {},
    }),
    DepartureCutoff: block({
        label: 'Plan a departure time',
        schema: {},
    }),
    ReceivingArticleNavigation: block({
        label: 'Receiving guide navigation',
        schema: {},
    }),
    ReceivingRelatedReading: block({
        label: 'Receiving related article or video',
        schema: {
            kind: fields.select({
                label: 'Resource',
                options: [{ label: 'Article', value: 'article' }, { label: 'Video', value: 'video' }],
                defaultValue: 'article',
            }),
        },
    }),
    ReceivingDecisionFlow: block({
        label: 'Receiving decision flow',
        schema: {},
    }),
    ReceivingKit: block({
        label: 'Printable receiving SOP and CSV templates',
        schema: {},
    }),
    ReceivingDamageRecord: block({
        label: 'Receiving Damage Record',
        schema: {},
    }),
    ReceivingLoadFormat: block({
        label: 'Receiving Load Format',
        schema: {},
    }),
    ReceivingOrderToReceipt: block({
        label: 'Receiving Order To Receipt',
        schema: {},
    }),
    RetailInventoryPressure: block({
        label: 'Retail Inventory Pressure',
        schema: {},
    }),
    RetailChannelRoutes: block({
        label: 'Retail Channel Routes',
        schema: {},
    }),
    WarehouseSharedLoad: block({
        label: 'Warehouse delivery handoff',
        schema: {},
    }),
    BeforeYouApply: block({
        label: 'Before You Apply',
        schema: {},
    }),
    EarningPotential: block({
        label: 'Earning Potential',
        schema: {},
    }),
    DailyCoordination: block({
        label: 'Daily Coordination',
        schema: {},
    }),
    CarrierCheckInPhoto: block({
        label: 'Carrier Check In Photo',
        schema: {},
    }),
    LogisticsInterviewGuide: block({
        label: 'Logistics interview guide signup',
        schema: {
            headline: fields.text({ label: 'Headline' }),
            eventName: fields.text({ label: 'Event Name' }),
            redirectUrl: fields.text({ label: 'Redirect URL' }),
            buttonText: fields.text({ label: 'Button Text' }),
        },
    }),
    ResponsibilityAreas: wrapper({
        label: 'Responsibility areas',
        schema: {},
    }),
    CoEOpening: block({
        label: 'CoE opening illustration',
        schema: {},
    }),
    CoECompany: block({
        label: 'CoE company structure',
        schema: {},
    }),
    CoEFacilityNetwork: block({
        label: 'CoE facility learning network',
        schema: {},
    }),
    CoEExperimentalUnit: block({
        label: 'CoE experimental business unit',
        schema: {},
    }),
    CoEChangeTeam: block({
        label: 'CoE change team',
        schema: {},
    }),
    CoERegional: block({
        label: 'CoE regional map',
        schema: {},
    }),
    CoERoleEvolution: block({
        label: 'CoE role explorer',
        schema: {},
    }),
    CoERemit: block({
        label: 'CoE remit and trade-offs',
        schema: {},
    }),
    CoEValueBalance: block({
        label: 'CoE short- and long-term value',
        schema: {},
    }),
    CoELocalized: block({
        label: 'CoE close to operations',
        schema: {},
    }),
    CoESharedImprovement: block({
        label: 'CoE shared improvement',
        schema: {},
    }),
    WarehouseAuditArticle: block({
        label: 'Warehouse audit checklist and templates',
        schema: {},
    }),
    WarehouseStockRecord: block({
        label: 'Warehouse Stock Record',
        schema: {},
    }),
    DemoCapture: block({
        label: 'Demo email capture popover',
        schema: {
            standalone: fields.checkbox({ label: 'Open from the book-demo link', defaultValue: true }),
        },
    }),
    WarehouseLoadTiming: block({
        label: 'Warehouse Load Timing',
        schema: {},
    }),
    Post02InventoryCash: block({
        label: 'Inventory and Cash',
        schema: {},
    }),
    ProduceSellingWindow: block({
        label: 'Produce Selling Window',
        schema: {},
    }),
    Post04OrderAllocation: block({
        label: 'Order Allocation',
        schema: {},
    }),
    BackupIngredientPreparation: block({
        label: 'Backup Ingredient Preparation',
        schema: {},
    }),
    ExpansionCosts: block({
        label: 'Expansion Costs',
        schema: {},
    }),
    Post07Timing: block({
        label: 'Expiry and Order Timing',
        schema: {},
    }),
    FrozenNetworkTradeoff: block({
        label: 'Frozen Food Network Tradeoff',
        schema: {},
    }),
    BackwardTraceTimer: block({
        label: 'Backward Ingredient Trace',
        schema: {},
    }),
    ProductionRunTradeoff: block({
        label: 'Production Run Tradeoff',
        schema: {},
    }),
    DetentionWarningWindow: block({
        label: 'Detention warning window',
        schema: {},
    }),
    WarehouseFlowBreakdown: block({
        label: 'Warehouse flow breakdown',
        schema: {},
    }),
    SetupArticleNavigation: block({
        label: 'Warehouse setup guide navigation',
        schema: {},
    }),
    SetupHandoffRehearsal: block({
        label: 'Warehouse setup handoff rehearsal',
        schema: {},
    }),
    SetupReadinessStages: block({
        label: 'Warehouse setup readiness checks',
        schema: {},
    }),
    LoadTypeAvailability: block({
        label: 'Load type availability',
        schema: {},
    }),
    PickupDetailsHandoff: block({
        label: 'Pickup details handoff',
        schema: {},
    }),
    MessageResponseExpectations: block({
        label: 'Warehouse message response expectations',
        schema: {},
    }),
    PostOneRevised: block({
        label: 'Early arrival patterns',
        schema: {},
    }),
    PostTwoRevised: block({
        label: 'Missed appointment communication',
        schema: {},
    }),
    PostThreeRevised: block({
        label: 'Receiving work plan',
        schema: {},
    }),
    PostFourRevised: block({
        label: 'Receiving paperwork check',
        schema: {},
    }),
    PostFiveRevised: block({
        label: 'Driver arrival instructions',
        schema: {},
    }),
    PostSixRevised: block({
        label: 'Technology rollout decisions',
        schema: {},
    }),
    LeadMagnetForm: block({
        label: 'Lead Magnet Form',
        schema: {
            headline: fields.text({ label: 'Headline' }),
            eventName: fields.text({ label: 'Event Name' }),
            redirectUrl: fields.text({ label: 'Redirect URL' }),
            buttonText: fields.text({ label: 'Button Text' }),
        }
    }),
    FAQ: block({
        label: 'FAQ Block',
        schema: {
            faqs: fields.array(
                fields.object({
                    question: fields.text({ label: 'Question' }),
                    answer: fields.text({ label: 'Answer', multiline: true }),
                }),
                {
                    label: 'Items',
                    itemLabel: props => props.fields.question.value || 'New Item',
                }
            )
        }
    }),
    SmartLink: inline({
        label: 'Smart Link',
        schema: {
            id: fields.relationship({
                label: 'Glossary Term',
                collection: 'glossary',
            }),
            href: fields.url({ label: 'Source URL' }),
            title: fields.text({ label: 'Source title', description: 'The standalone source title shown on the citation card.' }),
            snippet: fields.text({ label: 'Source description', multiline: true }),
            anchorText: fields.text({ label: 'Anchor Text' }),
        }
    }),
    RelatedFeatureCallout: block({
        label: 'Related Feature Callout',
        schema: {
            id: fields.text({ label: 'Feature ID' }),
        }
    }),
    // Superscript citation marker, e.g. <Cite id="3" />.
    Cite: inline({
        label: 'Citation Marker',
        schema: {
            id: fields.text({ label: 'Reference Number' }),
            anchorId: fields.text({ label: 'Marker anchor (for repeated citations)' }),
            title: fields.text({ label: 'Source card title' }),
            citation: fields.text({ label: 'Source card author and year' }),
        }
    }),
    // A bibliography entry. Declared as a `mark` rather than `wrapper`/`block`
    // because these are authored on a single line with inline children, which
    // MDX parses as an inline (mdxJsxTextElement) node — the block-level forms
    // reject that with "has unexpected children".
    BibliographyItem: mark({
        label: 'Bibliography Item',
        schema: {
            id: fields.text({ label: 'Reference Number' }),
        },
        tag: 'span',
    }),
    // Raw HTML elements used directly in MDX bodies still need declaring,
    // otherwise the editor treats them as unknown components.
    span: block({
        label: 'Section link target',
        schema: {
            id: fields.text({ label: 'Existing section ID' }),
        },
    }),
    'lite-youtube': block({
        label: 'YouTube Embed (lite)',
        schema: {
            videoid: fields.text({ label: 'Video ID' }),
            playlabel: fields.text({ label: 'Play Label' }),
        }
    }),
    ol: wrapper({
        label: 'Ordered List (raw HTML)',
        schema: {
            className: fields.text({ label: 'CSS classes' }),
        }
    }),
    ul: wrapper({
        label: 'Unordered List (raw HTML)',
        schema: {},
    }),
    a: mark({
        label: 'Link (raw HTML)',
        schema: { href: fields.url({ label: 'Link URL' }) },
        tag: 'a',
    }),
    em: mark({
        label: 'Emphasis (raw HTML)',
        schema: {},
        tag: 'em',
    }),
    div: wrapper({
        label: 'Div (raw HTML)',
        schema: {
            style: fields.text({ label: 'Inline style' }),
            className: fields.text({ label: 'CSS classes' }),
        }
    }),
};

export default config({
    storage: isProd
        ? {
            kind: 'github',
            repo: 'nickrakovsky/dd_marketing',
        }
        : {
            kind: 'local',
        },

    // 1. SINGLETONS (One-off pages like Settings or Hubs)
    singletons: {
        blogHub: singleton({
            label: 'Blog Hub Settings',
            path: 'src/content/settings/blogHub',
            format: { data: 'json' },
            schema: {
                headline: fields.text({ label: 'Hub Page Headline' }),

                // Here is our layout-saving relationship field!
                featuredPosts: fields.array(
                    fields.relationship({
                        label: 'Select a Featured Post',
                        collection: 'posts',
                    }),
                    {
                        label: 'Featured Posts Carousel',
                        itemLabel: (props) => props.value || 'Select a post',
                        // Max 3 to protect the carousel layout. No min — an empty list is
                        // valid (nothing consumes this yet) and a min would make the
                        // singleton unopenable in the CMS until 3 posts were picked.
                        validation: { length: { max: 3 } }
                    }
                ),
            },
        }),
    },

    // 2. COLLECTIONS (Repeating items like Blog Posts)
    collections: {
        news: collection({
            label: 'News & updates',
            slugField: 'title',
            path: 'src/content/news/*',
            format: { contentField: 'content' },
            schema: {
                title: fields.slug({ name: { label: 'Title' } }),
                summary: fields.text({ label: 'Summary', multiline: true, validation: { isRequired: true } }),
                kind: fields.select({ label: 'Story type', options: [
                    { label: 'Award', value: 'award' },
                    { label: 'Press mention', value: 'press' },
                    { label: 'Interview', value: 'interview' },
                    { label: 'Company news', value: 'company' },
                    { label: 'Product update', value: 'product-update' },
                ], defaultValue: 'company' }),
                format: fields.select({ label: 'Format', options: [
                    { label: 'Article', value: 'article' },
                    { label: 'Video', value: 'video' },
                    { label: 'Audio', value: 'audio' },
                ], defaultValue: 'article' }),
                destination: fields.select({ label: 'Card links to', options: [
                    { label: 'A DataDocks story page', value: 'internal' },
                    { label: 'The original source', value: 'external' },
                ], defaultValue: 'external' }),
                status: fields.select({ label: 'Status', options: [
                    { label: 'Draft', value: 'draft' },
                    { label: 'Published', value: 'published' },
                ], defaultValue: 'draft' }),
                eventDate: fields.text({ label: 'Original publication or event date', description: 'YYYY-MM-DD, or YYYY if only the year is known. Leave blank when unknown.' }),
                dateContext: fields.text({ label: 'Date label', defaultValue: 'Published' }),
                publishedAt: fields.date({ label: 'DataDocks page publication date', validation: { isRequired: true } }),
                updatedAt: fields.date({ label: 'DataDocks page updated date' }),
                sourceName: fields.text({ label: 'Publication, organization or partner', defaultValue: 'DataDocks', validation: { isRequired: true } }),
                sourceUrl: fields.url({ label: 'Primary source URL', description: 'Required for external cards. Original DataDocks updates do not need an external source.' }),
                actionLabel: fields.text({ label: 'Card link label', description: 'Optional. Describe the destination when the default reading label does not fit, such as a partner’s design project.' }),
                sources: fields.array(fields.object({ label: fields.text({ label: 'Source name' }), url: fields.url({ label: 'URL' }) }), { label: 'Additional sources', itemLabel: props => props.fields.label.value }),
                featured: fields.checkbox({ label: 'Feature in award highlights', defaultValue: false }),
                program: fields.text({ label: 'Award program name' }),
                awardCategory: fields.text({ label: 'Award category' }),
                relatedLinks: fields.array(fields.object({ label: fields.text({ label: 'Link label' }), url: fields.text({ label: 'Internal URL' }) }), { label: 'Related resources', itemLabel: props => props.fields.label.value }),
                content: fields.mdx({ label: 'Original story (for DataDocks pages)', options: { formatting: true, links: true, lists: true, headings: [2, 3] } }),
            },
        }),
        posts: collection({
            label: 'Blog Posts',
            slugField: 'title',
            path: 'src/content/posts/*',
            format: { contentField: ['postType', 'value', 'content'] },
            schema: {
                title: fields.slug({ name: { label: 'Title' } }),
                description: fields.text({ label: 'Short Description', multiline: true }),
                author: fields.text({ label: 'Author Name' }),
                category: fields.select({
                    label: 'Category',
                    options: [
                        { label: 'Carrier Management', value: 'Carrier Management' },
                        { label: 'Facility Operations', value: 'Facility Operations' },
                        { label: 'Supply Chain Strategy', value: 'Supply Chain Strategy' },
                        { label: 'Systems Integration', value: 'Systems Integration' },
                    ],
                    defaultValue: 'Carrier Management',
                }),
                pubDate: fields.text({ label: 'Publish Date' }),
                updatedDate: fields.text({ label: 'Updated Date' }),
                cardImage: fields.image({
                    label: 'Card Image',
                    directory: 'src/assets/blog-images/',
                    publicPath: '../../assets/blog-images/',
                }),
                cardAlt: fields.text({ label: 'Card Image Alt' }),
                readTime: fields.text({ label: 'Read Time (e.g. 5 min read)' }),
                isHighlighted: fields.checkbox({ label: 'Is Highlighted' }),
                priority: fields.select({
                    label: 'Priority',
                    options: [
                        { label: 'High', value: 'High' },
                        { label: 'Medium', value: 'Medium' },
                        { label: 'Low', value: 'Low' },
                    ],
                    defaultValue: 'Medium',
                }),
                showToc: fields.checkbox({ label: 'Show Table of Contents', defaultValue: true }),
                headerLayout: fields.select({
                    label: 'Article Header Layout',
                    description: 'Use Rich content first screen for articles that open with a substantial interactive tool or visual. The title and author details fill the first screen on phones and tablets.',
                    options: [
                        { label: 'Standard', value: 'standard' },
                        { label: 'Rich content first screen', value: 'rich-content' },
                    ],
                    defaultValue: 'standard',
                }),
                faq: fields.array(
                    fields.object({
                        question: fields.text({ label: 'Question' }),
                        answer: fields.text({ label: 'Answer', multiline: true }),
                    }),
                    {
                        label: 'FAQ Items (Frontmatter)',
                        itemLabel: (props) => props.fields.question.value || 'New FAQ Item',
                    }
                ),
                relatedFeature: fields.relationship({
                    label: 'Related Feature (Primary)',
                    description: 'Legacy single feature link. Used as a fallback when Related Features is empty.',
                    collection: 'features',
                    validation: { isRequired: true }
                }),
                relatedFeatures: fields.array(
                    fields.relationship({
                        label: 'Feature',
                        collection: 'features',
                    }),
                    {
                        label: 'Related Features',
                        description: 'Feature pages this post links to. Takes priority over the primary feature above.',
                        itemLabel: (props) => props.value || 'Select a feature',
                    }
                ),
                relatedBenefits: fields.multiselect({
                    label: 'Related Benefits',
                    description: 'Benefit pages surfaced in the post CTA block.',
                    options: [
                        { label: 'Increase Capacity', value: 'increase-capacity' },
                        { label: 'Digitize Operations', value: 'digitize-operations' },
                        { label: 'Delight Carriers', value: 'delight-carriers' },
                        { label: 'See Everything', value: 'see-everything' },
                    ],
                }),
                postType: fields.conditional(
                    fields.select({
                        label: 'Post Type',
                        options: [
                            { label: 'Article', value: 'article' },
                            { label: 'Video', value: 'video' },
                            { label: 'Short', value: 'short' },
                        ],
                        defaultValue: 'article',
                    }),
                    {
                        article: fields.object({
                            content: fields.mdx({
                                label: 'Post Content',
                                components: mdxComponents,
                                options: { image: mdxImageOptions },
                            })
                        }),
                        video: fields.object({
                            youtubeId: fields.text({ label: 'YouTube Video ID' }),
                            duration: fields.text({ label: 'Video Duration (ISO 8601)' }),
                            content: fields.mdx({ 
                                label: 'Video Description',
                                components: mdxComponents,
                                options: { image: mdxImageOptions },
                            })
                        }),
                        short: fields.object({
                            youtubeId: fields.text({ label: 'YouTube Video ID' }),
                            duration: fields.text({ label: 'Video Duration (ISO 8601)' }),
                            content: fields.mdx({ 
                                label: 'Short Description',
                                components: mdxComponents,
                                options: { image: mdxImageOptions },
                            })
                        })
                    }
                ),
            },
        }),
        videos: collection({
            label: 'YouTube Videos',
            slugField: 'title',
            path: 'src/content/videos/*',
            format: { contentField: ['postType', 'value', 'content'] },
            schema: {
                title: fields.slug({ name: { label: 'Title' } }),
                description: fields.text({ label: 'Short Description', multiline: true }),
                author: fields.text({ label: 'Author Name' }),
                category: fields.select({
                    label: 'Category',
                    options: [
                        { label: 'Carrier Management', value: 'Carrier Management' },
                        { label: 'Facility Operations', value: 'Facility Operations' },
                        { label: 'Supply Chain Strategy', value: 'Supply Chain Strategy' },
                        { label: 'Systems Integration', value: 'Systems Integration' },
                    ],
                    defaultValue: 'Carrier Management',
                }),
                pubDate: fields.text({ label: 'Publish Date' }),
                updatedDate: fields.text({ label: 'Updated Date' }),
                cardImage: fields.image({
                    label: 'Card Image',
                    directory: 'src/assets/blog-images/',
                    publicPath: '../../assets/blog-images/',
                }),
                cardAlt: fields.text({ label: 'Card Image Alt' }),
                postType: fields.conditional(
                    fields.select({
                        label: 'Post Type',
                        options: [
                            { label: 'Video', value: 'video' },
                            { label: 'Short', value: 'short' },
                        ],
                        defaultValue: 'video',
                    }),
                    {
                        video: fields.object({
                            youtubeId: fields.text({ label: 'YouTube Video ID' }),
                            duration: fields.text({ label: 'Video Duration (ISO 8601)' }),
                            content: fields.mdx({ 
                                label: 'Video Description',
                                components: mdxComponents,
                                options: { image: mdxImageOptions },
                            })
                        }),
                        short: fields.object({
                            youtubeId: fields.text({ label: 'YouTube Video ID' }),
                            duration: fields.text({ label: 'Video Duration (ISO 8601)' }),
                            content: fields.mdx({ 
                                label: 'Short Description',
                                components: mdxComponents,
                                options: { image: mdxImageOptions },
                            })
                        })
                    }
                ),
            },
        }),
        microApp: collection({
            label: 'Micro Apps',
            slugField: 'title',
            path: 'src/content/micro-app/*',
            format: { contentField: 'content' },
            schema: {
                title: fields.slug({ name: { label: 'Title' } }),
                description: fields.text({ label: 'Short Description', multiline: true }),
                pubDate: fields.text({ label: 'Publish Date' }),
                cardImage: fields.image({
                    label: 'Card Image',
                    directory: 'src/assets/blog-images/',
                    publicPath: '../../assets/blog-images/',
                }),
                cardAlt: fields.text({ label: 'Card Image Alt' }),
                content: fields.mdx({
                    label: 'App Content',
                    components: mdxComponents,
                    options: { image: mdxImageOptions },
                }),
            },
        }),
        features: collection({
            label: 'Features',
            slugField: 'title',
            path: 'src/content/features/*',
            format: { contentField: 'content' },
            schema: {
                title: fields.slug({ name: { label: 'Title' } }),
                description: fields.text({ label: 'Short Description', multiline: true }),
                pubDate: fields.text({ label: 'Publish Date' }),
                icon: fields.text({ label: 'Icon path/URL' }),
                videoUrl: fields.text({ label: 'Video URL' }),
                faq: fields.array(
                    fields.object({
                        question: fields.text({ label: 'Question' }),
                        answer: fields.text({ label: 'Answer', multiline: true }),
                    }),
                    {
                        label: 'FAQ Items',
                        itemLabel: (props) => props.fields.question.value || 'New FAQ Item',
                    }
                ),
                keyMetric: fields.object(
                    {
                        value: fields.text({ label: 'Value' }),
                        label: fields.text({ label: 'Label' }),
                    },
                    { label: 'Key Metric' }
                ),
                testimonial: fields.object(
                    {
                        quote: fields.text({ label: 'Quote', multiline: true }),
                        author: fields.text({ label: 'Author' }),
                        role: fields.text({ label: 'Role' }),
                        company: fields.text({ label: 'Company' }),
                    },
                    { label: 'Testimonial' }
                ),
                bentoContent: fields.object(
                    {
                        implementation: fields.text({ label: 'Implementation', multiline: true }),
                        differentiation: fields.text({ label: 'Differentiation', multiline: true }),
                        businessImpact: fields.text({ label: 'Business Impact', multiline: true }),
                        vision: fields.text({ label: 'Vision', multiline: true }),
                        tableContext: fields.text({ label: 'Table Context', multiline: true }),
                        visionSegue: fields.text({ label: 'Vision Segue', multiline: true }),
                        dataViz: fields.object(
                            {
                                type: fields.select({
                                    label: 'Type',
                                    options: [
                                        { label: 'Mermaid', value: 'mermaid' },
                                        { label: 'Image', value: 'image' },
                                    ],
                                    defaultValue: 'mermaid',
                                }),
                                content: fields.text({ label: 'Content', multiline: true }),
                                caption: fields.text({ label: 'Caption' }),
                            },
                            { label: 'Data Visualisation' }
                        ),
                        table: fields.object(
                            {
                                title: fields.text({ label: 'Title' }),
                                headers: fields.array(fields.text({ label: 'Header' }), {
                                    label: 'Headers',
                                    itemLabel: (props) => props.value || 'Header',
                                }),
                                rows: fields.array(
                                    fields.array(fields.text({ label: 'Cell' }), {
                                        label: 'Cells',
                                        itemLabel: (props) => props.value || 'Cell',
                                    }),
                                    { label: 'Rows' }
                                ),
                            },
                            { label: 'Comparison Table' }
                        ),
                        layoutConfig: fields.object(
                            {
                                dataVizColSpan: fields.number({ label: 'Data Viz Col Span' }),
                                implementationColSpan: fields.number({ label: 'Implementation Col Span' }),
                                differentiationColSpan: fields.number({ label: 'Differentiation Col Span' }),
                                businessImpactColSpan: fields.number({ label: 'Business Impact Col Span' }),
                                dataVizRowSpan: fields.number({ label: 'Data Viz Row Span' }),
                                implementationRowSpan: fields.number({ label: 'Implementation Row Span' }),
                                differentiationRowSpan: fields.number({ label: 'Differentiation Row Span' }),
                                businessImpactRowSpan: fields.number({ label: 'Business Impact Row Span' }),
                                dataVizOrder: fields.number({ label: 'Data Viz Order' }),
                                implementationOrder: fields.number({ label: 'Implementation Order' }),
                                differentiationOrder: fields.number({ label: 'Differentiation Order' }),
                                businessImpactOrder: fields.number({ label: 'Business Impact Order' }),
                                dataVizPadding: fields.text({ label: 'Data Viz Padding (Tailwind class)' }),
                            },
                            { label: 'Bento Layout Config' }
                        ),
                    },
                    { label: 'Bento Content' }
                ),
                microApp: fields.text({ label: 'Micro App ID' }),
                content: fields.mdx({
                    label: 'Feature Content',
                    components: mdxComponents,
                    options: { image: mdxImageOptions },
                })
            }
        }),
        glossary: collection({
            label: 'Glossary',
            slugField: 'termName',
            path: 'src/content/glossary/*',
            format: { data: 'json' },
            schema: {
                termName: fields.slug({ name: { label: 'Term Name' } }),
                contextSnippet: fields.text({ 
                    label: 'Context Snippet', 
                    description: 'A 1-2 sentence definition for the tooltip/bottom sheet.',
                    multiline: true 
                }),
                targetPost: fields.relationship({
                    label: 'Target Post',
                    description: 'The deep-dive article this term should link to.',
                    collection: 'posts',
                    validation: { isRequired: true }
                }),
            }
        }),
    },
});
