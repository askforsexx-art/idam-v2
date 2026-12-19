var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var metaai_exports = {};
__export(metaai_exports, {
  AccountLinkingIntegration: () => AccountLinkingIntegration,
  AccountLinkingStatus: () => AccountLinkingStatus,
  ActionListRowType: () => ActionListRowType,
  AddonActionAlignment: () => AddonActionAlignment,
  AddonActionType: () => AddonActionType,
  CalendarEventOperation: () => CalendarEventOperation,
  CalendarEventState: () => CalendarEventState,
  ClippyArtifactType: () => ClippyArtifactType,
  CodeBlockType: () => CodeBlockType,
  CompactEntityActionType: () => CompactEntityActionType,
  CompactEntityType: () => CompactEntityType,
  FollowUpSuggestionCategory: () => FollowUpSuggestionCategory,
  ImageAssetQueryStatus: () => ImageAssetQueryStatus,
  InformTreatmentRenderingType: () => InformTreatmentRenderingType,
  MapItemMarkerType: () => MapItemMarkerType,
  MapQueryStatus: () => MapQueryStatus,
  MediaHorizontalAlignment: () => MediaHorizontalAlignment,
  MediaShape: () => MediaShape,
  MediaVerticalAlignment: () => MediaVerticalAlignment,
  MultipleResponseLayoutType: () => MultipleResponseLayoutType,
  OrchestratorSearchEngine: () => OrchestratorSearchEngine,
  PlaceDetailsItemType: () => PlaceDetailsItemType,
  PlaceOpeningStatus: () => PlaceOpeningStatus,
  PlacePriceLevel: () => PlacePriceLevel,
  PostOrientation: () => PostOrientation,
  PostType: () => PostType,
  ProductSourceType: () => ProductSourceType,
  ProfessionalConsentStatus: () => ProfessionalConsentStatus,
  QuotaUpsellMeterUsageType: () => QuotaUpsellMeterUsageType,
  SearchPlannerStepStatus: () => SearchPlannerStepStatus,
  SocialEntityItemType: () => SocialEntityItemType,
  SourceApp: () => SourceApp,
  SportsGameStatus: () => SportsGameStatus,
  SportsLeague: () => SportsLeague,
  SportsSeasonType: () => SportsSeasonType,
  ThreadSurfingActionType: () => ThreadSurfingActionType,
  ThreadSurfingEntityType: () => ThreadSurfingEntityType,
  UnifiedResponseMessageGroupKind: () => UnifiedResponseMessageGroupKind,
  UnifiedResponseSectionType: () => UnifiedResponseSectionType,
  WidgetCtaKind: () => WidgetCtaKind,
  WidgetCtaState: () => WidgetCtaState,
  accountLinkingApp: () => accountLinkingApp,
  accountLinkingSection: () => accountLinkingSection,
  actionGroupButton: () => actionGroupButton,
  actionGroupSection: () => actionGroupSection,
  actionListRow: () => actionListRow,
  actionListSection: () => actionListSection,
  addonActionSection: () => addonActionSection,
  bloomCardSection: () => bloomCardSection,
  calendarEvent: () => calendarEvent,
  calendarWidgetSection: () => calendarWidgetSection,
  chainOfThoughtSection: () => chainOfThoughtSection,
  chainingSuggestionSection: () => chainingSuggestionSection,
  commentSection: () => commentSection,
  compactEntitySection: () => compactEntitySection,
  contextualSourcesSection: () => contextualSourcesSection,
  customSection: () => customSection,
  forwardRichResponse: () => forwardRichResponse,
  fusedComparisonColumn: () => fusedComparisonColumn,
  fusedComparisonCta: () => fusedComparisonCta,
  fusedComparisonRow: () => fusedComparisonRow,
  fusedComparisonSection: () => fusedComparisonSection,
  locationPermissionSection: () => locationPermissionSection,
  mapSection: () => mapSection,
  mediaGridSection: () => mediaGridSection,
  mediaItem: () => mediaItem,
  multipleResponseSection: () => multipleResponseSection,
  placeEntityItem: () => placeEntityItem,
  placeItem: () => placeItem,
  plannerSnippetSection: () => plannerSnippetSection,
  plannerStep: () => plannerStep,
  productEntityItem: () => productEntityItem,
  professionalConsentSection: () => professionalConsentSection,
  quizQuestion: () => quizQuestion,
  quizSection: () => quizSection,
  quotaUpsellButton: () => quotaUpsellButton,
  quotaUpsellSection: () => quotaUpsellSection,
  readSignedRichResponse: () => readSignedRichResponse,
  reminderSection: () => reminderSection,
  searchAdSection: () => searchAdSection,
  searchPlannerSection: () => searchPlannerSection,
  searchResultV2Section: () => searchResultV2Section,
  sideBySideSurveyItem: () => sideBySideSurveyItem,
  socialEntityItem: () => socialEntityItem,
  sportsSection: () => sportsSection,
  threadSurfingItem: () => threadSurfingItem,
  timestampPlaceholderSection: () => timestampPlaceholderSection,
  transparencySection: () => transparencySection,
  transparencySignal: () => transparencySignal,
  verifyRichResponseSignature: () => verifyRichResponseSignature,
  videoSection: () => videoSection
});
module.exports = __toCommonJS(metaai_exports);
var import_message_builder = require("./message_builder.js");
var import_messages = require("../Utils/messages.js");
var import_bot_signature = require("./bot-signature.js");
const AddonActionType = Object.freeze({
  COPY_TO_CLIPBOARD: "COPY_TO_CLIPBOARD",
  SEND_TO_CHAT: "SEND_TO_CHAT",
  FOLLOW_UP_PROMPT: "FOLLOW_UP_PROMPT"
});
const LAYOUT_ARRAY_FIELD = Object.freeze({ MultipleResponse: "responses" });
const wrapRichResponse = (richResponseMessage, forwardWrapper = true) => forwardWrapper ? { botForwardedMessage: { message: { richResponseMessage } } } : { richResponseMessage };
const MapQueryStatus = Object.freeze({ FETCHING: "FETCHING", FETCHED: "FETCHED", FAILED: "FAILED" });
const MapItemMarkerType = Object.freeze({ PIN: "PIN", RADIUS: "RADIUS" });
const PlaceDetailsItemType = Object.freeze({ PLACE: "PLACE", MARKETPLACE_LISTING: "MARKETPLACE_LISTING" });
const PlaceOpeningStatus = Object.freeze({ OPEN: "OPEN", CLOSED: "CLOSED" });
const PlacePriceLevel = Object.freeze({ CHEAP: "CHEAP", MODERATE: "MODERATE", EXPENSIVE: "EXPENSIVE", SPLURGE: "SPLURGE" });
const ClippyArtifactType = Object.freeze({ MINI_APP: "MINI_APP", STATIC_HTML: "STATIC_HTML" });
const SportsLeague = Object.freeze({ NFL: "NFL", EURO: "EURO", WORLD_CUP: "WORLD_CUP" });
const SportsGameStatus = Object.freeze({ SCHEDULED: "SCHEDULED", LIVE: "LIVE", FINAL: "FINAL" });
const SportsSeasonType = Object.freeze({ PRESEASON: "PRESEASON", REGULAR: "REGULAR", POSTSEASON: "POSTSEASON" });
const CompactEntityType = Object.freeze({
  PERSON: "PERSON",
  PAGE: "PAGE",
  GROUP: "GROUP",
  INSTAGRAM_ACCOUNT: "INSTAGRAM_ACCOUNT",
  CALENDAR_EVENT: "CALENDAR_EVENT"
});
const CompactEntityActionType = Object.freeze({
  FOLLOW: "FOLLOW",
  UNFOLLOW: "UNFOLLOW",
  JOIN: "JOIN",
  LEAVE: "LEAVE",
  MESSAGE: "MESSAGE",
  VIEW_DETAILS: "VIEW_DETAILS"
});
const ActionListRowType = Object.freeze({ ACTION: "ACTION", NAVIGATION: "NAVIGATION" });
const SocialEntityItemType = Object.freeze({
  FB_PROFILE: "FB_PROFILE",
  FB_PAGE: "FB_PAGE",
  FB_GROUP: "FB_GROUP",
  IG_PROFILE: "IG_PROFILE",
  THREADS_PROFILE: "THREADS_PROFILE"
});
const SourceApp = Object.freeze({ FACEBOOK: "FACEBOOK", INSTAGRAM: "INSTAGRAM", THREADS: "THREADS" });
const PostType = Object.freeze({ PAGE_POST: "PAGE_POST", GROUP_POST: "GROUP_POST" });
const PostOrientation = Object.freeze({ PORTRAIT: "PORTRAIT", LANDSCAPE: "LANDSCAPE" });
const ProductSourceType = Object.freeze({ CATALOG: "CATALOG", MARKETPLACE: "MARKETPLACE" });
const SearchPlannerStepStatus = Object.freeze({
  PLANNED: "PLANNED",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
  STOPPED: "STOPPED"
});
const OrchestratorSearchEngine = Object.freeze({
  BING: "BING",
  BRAVE: "BRAVE",
  GOOGLE: "GOOGLE",
  HELP_CENTER: "HELP_CENTER",
  IN_HOUSE: "IN_HOUSE",
  KSS: "KSS",
  MASE: "MASE"
});
const ProfessionalConsentStatus = Object.freeze({ ALLOWED: "ALLOWED", NEEDS_CONSENT: "NEEDS_CONSENT" });
const AccountLinkingIntegration = Object.freeze({
  APPLE_HEALTH: "APPLE_HEALTH",
  GMAIL: "GMAIL",
  GOOGLE_CALENDAR: "GOOGLE_CALENDAR",
  GOOGLE_CONTACTS: "GOOGLE_CONTACTS",
  GOOGLE_DRIVE: "GOOGLE_DRIVE",
  GOOGLE_HEALTH_CONNECT: "GOOGLE_HEALTH_CONNECT",
  OUTLOOK_CALENDAR: "OUTLOOK_CALENDAR",
  OUTLOOK_CONTACTS: "OUTLOOK_CONTACTS",
  OUTLOOK_MAIL: "OUTLOOK_MAIL"
});
const AccountLinkingStatus = Object.freeze({ INITIATED: "INITIATED", LINKED: "LINKED", UNLINKED: "UNLINKED" });
const CalendarEventOperation = Object.freeze({ CREATE: "CREATE", UPDATE: "UPDATE", DELETE: "DELETE" });
const CalendarEventState = Object.freeze({ PENDING: "PENDING", CONFIRMED: "CONFIRMED", CANCELLED: "CANCELLED" });
const WidgetCtaKind = Object.freeze({ CONFIRM: "CONFIRM", CANCEL: "CANCEL", OTHER: "OTHER" });
const WidgetCtaState = Object.freeze({ PENDING: "PENDING", CONFIRMED: "CONFIRMED", CANCELLED: "CANCELLED" });
const MultipleResponseLayoutType = Object.freeze({ IN_THREAD: "IN_THREAD", BOTTOM_SHEET: "BOTTOM_SHEET" });
const ThreadSurfingEntityType = Object.freeze({
  CELEBRITY: "CELEBRITY",
  INFO_TERM: "INFO_TERM",
  MOVIE: "MOVIE",
  RESTAURANT: "RESTAURANT",
  SPORTS_TEAM: "SPORTS_TEAM",
  TV_SHOWS: "TV_SHOWS"
});
const ThreadSurfingActionType = Object.freeze({ AI_LOOKUP: "AI_LOOKUP", CONTEXTUAL_MENU: "CONTEXTUAL_MENU" });
const MediaShape = Object.freeze({ CIRCLE: "CIRCLE", SQUARE: "SQUARE", VERTICAL: "VERTICAL" });
const MediaHorizontalAlignment = Object.freeze({ START: "START", END: "END" });
const MediaVerticalAlignment = Object.freeze({ TOP: "TOP", CENTER: "CENTER" });
const AddonActionAlignment = Object.freeze({ START: "START", END: "END" });
const ImageAssetQueryStatus = Object.freeze({ FETCHING: "FETCHING", FETCHED: "FETCHED", FAILED: "FAILED" });
const CodeBlockType = Object.freeze({
  DEFAULT: "DEFAULT",
  COMMENT: "COMMENT",
  KEYWORD: "KEYWORD",
  METHOD: "METHOD",
  NUMBER: "NUMBER",
  STR: "STR"
});
const FollowUpSuggestionCategory = Object.freeze({
  ADD: "ADD",
  ANIMATE: "ANIMATE",
  FRAME: "FRAME",
  LIGHT: "LIGHT",
  OTHER: "OTHER",
  RETOUCH: "RETOUCH",
  SCENE: "SCENE",
  STYLE: "STYLE"
});
const InformTreatmentRenderingType = Object.freeze({
  GEOBLOCK: "GEOBLOCK",
  MEDIA_LABEL: "MEDIA_LABEL",
  POST_COVER: "POST_COVER",
  POST_LABEL: "POST_LABEL",
  WARNING_SCREENS: "WARNING_SCREENS"
});
const UnifiedResponseSectionType = Object.freeze({ REASONING: "REASONING", RESPONDING: "RESPONDING" });
const UnifiedResponseMessageGroupKind = Object.freeze({ COMMENTARY: "COMMENTARY", PRIMARY_RESPONSE: "PRIMARY_RESPONSE" });
const trimEmpty = (object) => {
  for (const key of Object.keys(object)) {
    if (object[key] === void 0) {
      delete object[key];
    }
  }
  return object;
};
const typed = (typename, fields) => trimEmpty({ ...fields, __typename: typename });
const layoutSection = (name, data, viewModelFields = {}) => {
  const section = import_message_builder.AIRich.newLayout(name, data);
  const field = LAYOUT_ARRAY_FIELD[name];
  if (field && Array.isArray(data) && section.view_model.primitives === data) {
    delete section.view_model.primitives;
    section.view_model[field] = data;
  }
  Object.assign(section.view_model, trimEmpty({ ...viewModelFields }));
  return section;
};
const url = (value, fallback) => value === void 0 ? void 0 : { url: value, url_fallback: fallback ?? value };
const customSection = (typename, fields = {}, { layout = "Single" } = {}) => {
  if (typeof typename !== "string" || !typename) {
    throw new TypeError("customSection needs a __typename, that is the only thing the client dispatches on");
  }
  return import_message_builder.AIRich.newLayout(layout, typed(typename, fields));
};
const placeItem = ({
  id,
  name,
  description,
  imageUrl,
  itemType = PlaceDetailsItemType.PLACE,
  categoryId,
  categoryName,
  priceLevel,
  openingStatus,
  openingHours,
  rating,
  latitude,
  longitude,
  streetAddress,
  street,
  locality,
  region,
  country,
  postalCode,
  timezone,
  marketplace
} = {}) => typed("GenAIPlaceDetailsItem", {
  id: id === void 0 ? void 0 : String(id),
  name,
  description,
  image_url: imageUrl,
  item_type: itemType,
  category: categoryId === void 0 && categoryName === void 0 ? void 0 : typed("GenAIPlaceDetailsItemCategory", { category_id: categoryId, display_name: categoryName }),
  price_level: priceLevel,
  opening_status: openingStatus,
  opening_hours: openingHours?.map((hours) => typed("GenAIPlaceDetailsItemOpeningHours", {
    day: hours.day,
    time: hours.time,
    open: hours.open === void 0 ? void 0 : typed("GenAIPlaceDetailsItemOpeningHoursTime", { time: hours.open }),
    close: hours.close === void 0 ? void 0 : typed("GenAIPlaceDetailsItemOpeningHoursTime", { time: hours.close })
  })),
  rating: rating === void 0 ? void 0 : typed("GenAIPlaceDetailsItemRating", { avg_rating: Number(rating) }),
  address: trimEmpty({
    latitude,
    longitude,
    street_address: streetAddress,
    street,
    locality,
    region,
    country,
    postal_code: postalCode,
    timezone
  }),
  marketplace_metadata: marketplace === void 0 ? void 0 : typed("GenAIMarketplaceMetadata", {
    price: marketplace.price,
    sale_price: marketplace.salePrice,
    is_unavailable: marketplace.unavailable
  })
});
const mapSection = ({ items = [], motivation, staticMapUrl, staticMapDarkUrl, queryStatus = MapQueryStatus.FETCHED } = {}) => import_message_builder.AIRich.newLayout("Single", typed("GenAIMapPrimitive", {
  map_query_status: queryStatus,
  static_map: staticMapUrl === void 0 ? void 0 : typed("GenAIMapItemStaticMap", { default_url: staticMapUrl, dark_theme_url: staticMapDarkUrl ?? staticMapUrl }),
  items,
  motivation
}));
const locationPermissionSection = (placeholder = "") => import_message_builder.AIRich.newLayout("Single", typed("GenAILocationPermissionPrimitive", { placeholder }));
const timestampPlaceholderSection = (placeholder = "") => import_message_builder.AIRich.newLayout("Single", typed("GenAITimestampPlaceholderPrimitive", { placeholder }));
const sportsTeam = (team = {}) => typed("GenAISportsTeam", {
  name: team.name,
  abbreviation: team.abbreviation,
  country_code: team.countryCode,
  icon: team.icon === void 0 ? void 0 : typed("GenAISportsTeamIcon", { image: url(team.icon, team.iconFallback) })
});
const sportsRecord = (record) => record === void 0 ? void 0 : typed("GenAISportsTeamRecord", { wins: record.wins, losses: record.losses, ties: record.ties });
const sportsSection = ({
  gameId,
  league = SportsLeague.NFL,
  status = SportsGameStatus.SCHEDULED,
  statusDetail,
  startTime,
  venue,
  group,
  groupName,
  homeTeam,
  awayTeam,
  homeScore,
  awayScore,
  homeRecord,
  awayRecord,
  seasonType,
  week,
  contentTypename = "GenAIAmericanFootballGameContent"
} = {}) => {
  if (!gameId) {
    throw new TypeError("sportsSection requires gameId, the widget is keyed on it");
  }
  return import_message_builder.AIRich.newLayout("Single", typed("GenAISportsWidgetPrimitive", {
    game_id: String(gameId),
    league,
    status,
    status_detail: statusDetail,
    start_time_utc_seconds: startTime === void 0 ? void 0 : Number(startTime),
    venue: venue === void 0 ? void 0 : typed("GenAISportsVenue", { name: venue.name, city: venue.city, state: venue.state, country: venue.country }),
    group: group === void 0 && groupName === void 0 ? void 0 : typed("GenAISportsGroup", { group_name: groupName ?? group }),
    content: typed(contentTypename, {
      home_team: homeTeam === void 0 ? void 0 : sportsTeam(homeTeam),
      away_team: awayTeam === void 0 ? void 0 : sportsTeam(awayTeam),
      home_score: homeScore,
      away_score: awayScore,
      home_record: sportsRecord(homeRecord),
      away_record: sportsRecord(awayRecord),
      season_type: seasonType,
      week
    })
  }));
};
const videoSection = ({
  postId,
  title,
  url: reelsUrl,
  thumbnailUrl,
  creator,
  avatarUrl,
  contentHash,
  likes,
  comments,
  shares,
  isVerified,
  sourceApp,
  progressiveUrls = [],
  dashManifests = []
} = {}) => import_message_builder.AIRich.newLayout("Single", typed("GenAIVideoPrimitive", {
  post_id: postId === void 0 ? void 0 : String(postId),
  reels_title: title,
  reels_url: reelsUrl,
  thumbnail_url: thumbnailUrl,
  creator,
  avatar_url: avatarUrl,
  content_hash: contentHash,
  likes_count: likes,
  comments_count: comments,
  shares_count: shares,
  is_verified: isVerified,
  source_app: sourceApp,
  video_delivery_response: typed("GenAIVideoDeliveryResponse", {
    progressive_urls: progressiveUrls.map((value) => typed("GenAIProgressiveUrlResponse", { progressive_url: value })),
    dash_manifests: dashManifests.map((value) => typed("GenAIDashManifestResponse", { manifest_xml: value }))
  })
}));
const reminderSection = ({
  reminderId,
  title,
  triggerType,
  triggerTime,
  createTime,
  isDeleted,
  thumbnailUrl,
  fullSizeUrl,
  mediaKey
} = {}) => {
  if (!reminderId) {
    throw new TypeError("reminderSection requires reminderId");
  }
  return import_message_builder.AIRich.newLayout("Single", typed("GenAIReminderPrimitive", {
    reminder_id: String(reminderId),
    title,
    trigger_type: triggerType,
    trigger_time: triggerTime,
    create_time: createTime,
    is_deleted: isDeleted,
    thumbnail_url: thumbnailUrl,
    full_size_url: fullSizeUrl,
    reminder_media_key: mediaKey
  }));
};
const commentSection = ({
  text,
  url: commentUrl,
  actorName,
  profileImage,
  subtitle,
  likes,
  replies,
  isVerified
} = {}) => import_message_builder.AIRich.newLayout("Single", typed("GenAICommentPrimitive", {
  comment_text: text,
  comment_url: commentUrl,
  actor_name: actorName,
  profile_image: profileImage,
  subtitle,
  likes_count: likes,
  replies_count: replies,
  is_verified: isVerified
}));
const compactEntitySection = ({
  title,
  subtitle,
  secondarySubtitle,
  image,
  entityId,
  entityUrl,
  entityType = CompactEntityType.PERSON,
  actionType,
  isVerified
} = {}) => import_message_builder.AIRich.newLayout("Single", typed("GenAICompactEntityPrimitive", {
  title,
  subtitle,
  secondary_subtitle: secondarySubtitle,
  image,
  entity_id: entityId === void 0 ? void 0 : String(entityId),
  entity_url: entityUrl,
  entity_type: entityType,
  action_type: actionType,
  is_verified: isVerified
}));
const actionListRow = ({ title, subtitle, action, icon, url: rowUrl, rowType = ActionListRowType.ACTION } = {}) => typed("GenAIActionListRow", {
  title,
  subtitle,
  action,
  icon,
  url: rowUrl,
  row_type: rowType
});
const actionListSection = (rows = []) => import_message_builder.AIRich.newLayout("Single", typed("GenAIActionListPrimitive", { rows }));
const plannerFields = ({ sources = [], steps = [], queryUrl, queryFavicon, searchEngine, facepileFavicons = [], responseId } = {}) => ({
  response_id: responseId,
  sources,
  steps,
  query_url: queryUrl,
  query_favicon: queryFavicon,
  search_engine: searchEngine,
  facepile_favicons: facepileFavicons
});
const plannerStep = ({ title, instruction, status = SearchPlannerStepStatus.PLANNED } = {}) => typed("GenAISearchPlannerStep", {
  title,
  status,
  instruction: instruction === void 0 ? void 0 : typed("GenAISearchPlannerInstruction", { text: instruction })
});
const searchPlannerSection = (options = {}) => import_message_builder.AIRich.newLayout("Single", typed("GenAISearchPlannerStepsPrimitive", plannerFields(options)));
const searchResultV2Section = (options = {}) => import_message_builder.AIRich.newLayout("Single", typed("GenAISearchResultV2Primitive", plannerFields(options)));
const plannerSnippetSection = ({ header, currentStep, totalSteps, status = SearchPlannerStepStatus.IN_PROGRESS } = {}) => import_message_builder.AIRich.newLayout("Single", typed("GenAISearchPlannerStepSnippetPrimitive", {
  header,
  current_step: currentStep,
  total_steps: totalSteps,
  status
}));
const chainOfThoughtSection = ({ header, subtitle, plannerState, imageArtifacts, text } = {}) => import_message_builder.AIRich.newLayout("Single", typed("GenAIChainOfThoughtStepPrimitive", {
  header,
  subtitle,
  planner_state: plannerState,
  image_artifacts: imageArtifacts,
  markdown_text: text === void 0 ? void 0 : typed("GenAIChainOfThoughtStepMarkdownText", { text })
}));
const searchAdSection = ({ storyId, actorName, actorImageUrl, imageUrl, message } = {}) => import_message_builder.AIRich.newLayout("Single", typed("GenAISearchAdPrimitive", {
  story_id: storyId === void 0 ? void 0 : String(storyId),
  actor_name: actorName,
  actor_image_url: actorImageUrl,
  image_url: imageUrl,
  message
}));
const transparencySignal = ({ id, signalType, value, memory } = {}) => typed("GenAIP13nUiSignalValue", {
  id: id === void 0 ? void 0 : String(id),
  signal_type: signalType,
  value,
  memory
});
const transparencySection = ({ annotation, signals = [], responseId } = {}) => import_message_builder.AIRich.newLayout("Single", typed("GenAIP13NTransparencyPrimitive", {
  annotation,
  signals: typed("GenAIP13nUiSignals", { signals }),
  response_id: responseId
}));
const professionalConsentSection = ({
  title,
  body,
  status = ProfessionalConsentStatus.NEEDS_CONSENT,
  providerLabel,
  providerIconUrl,
  ctaLabel,
  allowedLabel,
  allowedCtaLabel,
  allowedProviderLabel,
  allowedDescription,
  description,
  primaryLabel,
  secondaryLabel,
  subtitle,
  originalPrompt,
  learnMoreLabel,
  learnMoreUrl
} = {}) => import_message_builder.AIRich.newLayout("Single", typed("GenAIProfessionalConsentPrimitive", {
  title,
  body,
  subtitle,
  description,
  status,
  provider_label: providerLabel,
  provider_icon_url: providerIconUrl,
  cta_label: ctaLabel,
  allowed_label: allowedLabel,
  allowed_cta_label: allowedCtaLabel,
  allowed_provider_label: allowedProviderLabel,
  allowed_description: allowedDescription,
  primary_label: primaryLabel,
  secondary_label: secondaryLabel,
  original_prompt: originalPrompt,
  learn_more_label: learnMoreLabel,
  learn_more_url: learnMoreUrl
}));
const accountLinkingApp = ({ label, integrationFbid, integrationSlug, iconUrl } = {}) => typed("GenAI3PAccountLinkingBottomsheetAppItem", {
  label,
  integration_fbid: integrationFbid === void 0 ? void 0 : String(integrationFbid),
  integration_slug: integrationSlug,
  icon_url: iconUrl
});
const accountLinkingSection = ({
  title,
  subtitle,
  imageUrl,
  ctaLabel,
  ctaUrl,
  originalPrompt,
  integrationType = AccountLinkingIntegration.GOOGLE_CALENDAR,
  integrationStatus = AccountLinkingStatus.UNLINKED,
  integrationId,
  apps
} = {}) => import_message_builder.AIRich.newLayout("Single", typed("GenAI3PAccountLinkingUpsellPrimitive", {
  title,
  subtitle,
  image_url: imageUrl,
  cta_label: ctaLabel,
  cta_url: ctaUrl,
  original_prompt: originalPrompt,
  integration_type: integrationType,
  integration_status: integrationStatus,
  integration_id: integrationId === void 0 ? void 0 : String(integrationId),
  bottomsheet: apps === void 0 ? void 0 : typed("GenAI3PAccountLinkingBottomsheet", { apps })
}));
const calendarEvent = ({
  title,
  startTime,
  endTime,
  location,
  description,
  recurrenceText,
  deeplink,
  attendees = []
} = {}) => typed("GenAI3PExtCalendarEventItem", {
  title,
  start_time: startTime,
  end_time: endTime,
  location,
  description,
  recurrence_text: recurrenceText,
  deeplink,
  attendees: attendees.map((attendee) => typed("GenAI3PExtCalendarAttendee", {
    email: attendee.email,
    display_name: attendee.displayName ?? attendee.name
  }))
});
const calendarWidgetSection = ({ title, iconUrls = [], sections = [], ctas = [], toast } = {}) => import_message_builder.AIRich.newLayout("Single", typed("GenAI3PExtWidgetPrimitive", {
  header: typed("GenAI3PExtWidgetStandardHeader", { title, leading_items: iconUrls }),
  sections: sections.map((section) => typed("GenAI3PExtCalendarDateSection", {
    date: section.date,
    events: typed("GenAI3PExtCalendarEventList", { events: section.events ?? [] })
  })),
  ctas: ctas.map((cta) => typed("GenAI3PExtWidgetCTA", {
    label: cta.label,
    kind: cta.kind ?? WidgetCtaKind.CONFIRM,
    state: cta.state ?? WidgetCtaState.PENDING,
    tool_call_id: cta.toolCallId,
    tool_name: cta.toolName,
    analytics_action: cta.analyticsAction
  })),
  toast: toast === void 0 ? void 0 : typed("GenAI3PExtWidgetToast", { label: toast })
}));
const chainingSuggestionSection = ({ promptText, title, imageUri, externalConversationId, topic, cardId } = {}) => import_message_builder.AIRich.newLayout("Single", typed("GenAIChainingSuggestionPrimitive", {
  prompt_text: promptText,
  title,
  image_uri: imageUri,
  external_conversation_id: externalConversationId,
  topic,
  card_id: cardId
}));
const mediaItem = ({
  previewUrl,
  fullUrl,
  darkPreviewUrl,
  darkFullUrl,
  source,
  contentHash,
  assetQueryStatus = ImageAssetQueryStatus.FETCHED,
  followUpPills = []
} = {}) => typed("GenAIMediaItem", {
  preview_image: url(previewUrl),
  full_image: url(fullUrl),
  dark_mode_preview_image: url(darkPreviewUrl),
  dark_mode_full_image: url(darkFullUrl),
  source,
  content_hash: contentHash,
  asset_query_status: assetQueryStatus,
  follow_up_pills: followUpPills.map((pill) => typed("GenAIFollowUpSuggestionPillPrimitive", {
    prompt_text: typeof pill === "string" ? pill : pill.promptText,
    category: typeof pill === "string" ? FollowUpSuggestionCategory.OTHER : pill.category ?? FollowUpSuggestionCategory.OTHER
  }))
});
const mediaGridSection = (items = []) => import_message_builder.AIRich.newLayout("Grid", items);
const contextualSourcesSection = (sources = []) => import_message_builder.AIRich.newLayout("Single", typed("GenAIContextualSourcesViewModel", {
  contextual_sources: sources.map((source) => trimEmpty({
    uri: source.uri ?? source.url,
    display_name: source.displayName ?? source.title,
    favicon_uri: source.favicon
  }))
}));
const threadSurfingItem = ({ entity, entityType = ThreadSurfingEntityType.INFO_TERM, prompts = [] } = {}) => typed("GenAIThreadSurfingItem", {
  entity,
  entity_type: entityType,
  prompts: prompts.map((prompt, index) => typed("GenAIThreadSurfingPrompt", {
    prompt: typeof prompt === "string" ? prompt : prompt.prompt,
    prompt_id: typeof prompt === "string" ? String(index) : String(prompt.promptId ?? index)
  }))
});
const socialEntityItem = ({ entityId, name, fullName, pictureUrl, entityUrl, entityType, isVerified } = {}) => typed("GenAISocialEntityItem", {
  entity_id: entityId === void 0 ? void 0 : String(entityId),
  entity_name: name,
  entity_full_name: fullName,
  entity_picture_url: pictureUrl,
  entity_url: entityUrl,
  entity_type: entityType,
  is_verified: isVerified
});
const placeEntityItem = ({ placeId, name, imageUrl, motivation } = {}) => typed("GenAIPlaceEntityItem", {
  place_id: placeId === void 0 ? void 0 : String(placeId),
  name,
  image_url: imageUrl,
  motivation
});
const productEntityItem = ({
  productId,
  title,
  productUrl,
  imageUrl,
  additionalImages = [],
  price,
  salePrice,
  brand,
  sourceType = ProductSourceType.CATALOG,
  isUnavailable,
  adTrackingCode
} = {}) => typed("GenAIProductEntityItem", {
  product_id: productId === void 0 ? void 0 : String(productId),
  title,
  product_url: productUrl,
  image: url(imageUrl),
  additional_images: additionalImages.map((value) => url(value)),
  price,
  sale_price: salePrice,
  brand,
  source_type: sourceType,
  is_unavailable: isUnavailable,
  ad_tracking_code: adTrackingCode
});
const sideBySideSurveyItem = ({
  surveyId,
  threadId,
  botId,
  responseOtid,
  responseTimestampMs,
  simonSessionFbid,
  tessaSessionFbid,
  testArmName
} = {}) => typed("GenAISideBySideSurveyItem", {
  survey_id: surveyId === void 0 ? void 0 : String(surveyId),
  thread_id: threadId === void 0 ? void 0 : String(threadId),
  bot_id: botId === void 0 ? void 0 : String(botId),
  response_otid: responseOtid,
  response_timestamp_ms: responseTimestampMs,
  simon_session_fbid: simonSessionFbid,
  tessa_session_fbid: tessaSessionFbid,
  test_arm_name: testArmName
});
const multipleResponseSection = (responses = [], { layoutType = MultipleResponseLayoutType.IN_THREAD, survey } = {}) => layoutSection("MultipleResponse", responses, { layout_type: layoutType, survey_metadata: survey });
const bloomCardSection = (primitives = []) => import_message_builder.AIRich.newLayout("IGSuggestedBloomCard", primitives);
const ADDON_ACTION_UNSUPPORTED_PRIMITIVES = Object.freeze(["GenAIFooterActionPrimitive"]);
const addonActionSection = (primitives = [], { actionType, alignment = AddonActionAlignment.END } = {}) => {
  if (!Object.values(AddonActionType).includes(actionType)) {
    throw new TypeError("addonActionSection actionType must be one of " + Object.values(AddonActionType).join(", "));
  }
  if (!Array.isArray(primitives) || primitives.length === 0) {
    throw new TypeError("addonActionSection needs at least one overlay button primitive; an empty AddonAction overlay force-closes the recipient");
  }
  for (const primitive of primitives) {
    if (primitive && ADDON_ACTION_UNSUPPORTED_PRIMITIVES.includes(primitive.__typename)) {
      throw new TypeError("addonActionSection cannot render " + primitive.__typename + "; AddonAction is an overlay whose buttons need a label or icon, and this primitive leaves the button empty so the recipient force-closes. Forward a real Meta AI AddonAction with forwardRichResponse instead of synthesizing one");
    }
  }
  return layoutSection("AddonAction", primitives, { addon_action_type: actionType, addon_action_alignment: alignment });
};
const QuotaUpsellMeterUsageType = Object.freeze({ META_AI_THINK_HARD: "META_AI_THINK_HARD" });
const quotaUpsellButton = ({ label, action, deeplink } = {}) => typed("GenAIMetaSubsQuotaUpsellButton", { label, action, deeplink });
const quotaUpsellSection = ({ title, body, bodyLine1, bodyLine2, meterUsageType, benefitType, buttons = [] } = {}) => import_message_builder.AIRich.newLayout("Single", typed("GenAIMetaSubsQuotaUpsellPrimitive", {
  title,
  body,
  body_line1: bodyLine1,
  body_line2: bodyLine2,
  meter_usage_type: meterUsageType,
  benefit_type: benefitType,
  buttons: buttons.length ? buttons : void 0
}));
const quizQuestion = ({ question, options = [], correctIndices = [], explanation, hints = [] } = {}) => typed("GenAIQuizQuestion", {
  question,
  options: options.length ? options : void 0,
  correct_indices: correctIndices.length ? correctIndices : void 0,
  explanation,
  hints: hints.length ? hints : void 0
});
const quizSection = ({ title, subject, questions = [] } = {}) => import_message_builder.AIRich.newLayout("Single", typed("GenAIQuizPrimitive", {
  title,
  subject,
  questions: questions.map((question) => question && question.__typename ? question : quizQuestion(question))
}));
const actionGroupButton = ({ actionId, clientActionId, label, deeplink, deeplinkUrl, androidDeeplinkUrl } = {}) => typed("GenAIActionButton", {
  action_id: actionId,
  client_action_id: clientActionId,
  label,
  deeplink,
  deeplink_url: deeplinkUrl,
  android_deeplink_url: androidDeeplinkUrl
});
const actionGroupSection = ({ groupId, recommendedActionId, buttons = [] } = {}) => import_message_builder.AIRich.newLayout("Single", typed("GenAIActionGroupPrimitive", {
  group_id: groupId,
  recommended_action_id: recommendedActionId,
  buttons: buttons.map((button) => button && button.__typename ? button : actionGroupButton(button))
}));
const fusedComparisonCta = ({ label, uri } = {}) => typed("GenAIFusedComparisonCTA", { label, uri });
const fusedComparisonColumn = ({ productId, title, productUrl, merchant, image, price, originalPrice, cta } = {}) => typed("GenAIFusedComparisonColumn", {
  product_id: productId === void 0 ? void 0 : String(productId),
  title,
  product_url: productUrl,
  merchant,
  image,
  price,
  original_price: originalPrice,
  cta: cta && cta.__typename ? cta : cta ? fusedComparisonCta(cta) : void 0
});
const fusedComparisonRow = ({ label, cells = [] } = {}) => typed("GenAIFusedComparisonRow", {
  label,
  cells: cells.length ? cells : void 0
});
const fusedComparisonSection = ({ columns = [], rows = [], labelColumnIndex, pinLabelColumn } = {}) => import_message_builder.AIRich.newLayout("Single", typed("GenAIFusedComparisonTablePrimitive", {
  columns: columns.map((column) => column && column.__typename ? column : fusedComparisonColumn(column)),
  rows: rows.map((row) => row && row.__typename ? row : fusedComparisonRow(row)),
  label_column_index: labelColumnIndex,
  pin_label_column: pinLabelColumn
}));
const toBytes = (value) => {
  if (value === void 0 || value === null) {
    return void 0;
  }
  if (Buffer.isBuffer(value)) {
    return Buffer.from(value);
  }
  if (value instanceof Uint8Array) {
    return Buffer.from(value);
  }
  return Buffer.from(String(value), "base64");
};
const richResponseOf = (msg) => {
  const message = msg?.message ?? msg;
  if (!message) {
    return { message: void 0, richResponseMessage: void 0 };
  }
  const inner = message.botForwardedMessage?.message ?? message.botForwardedMessage ?? message;
  return { message, richResponseMessage: inner?.richResponseMessage };
};
const readSignedRichResponse = (msg) => {
  const { message, richResponseMessage } = richResponseOf(msg);
  if (!richResponseMessage) {
    return null;
  }
  const botMetadata = message.messageContextInfo?.botMetadata;
  const proofs = botMetadata?.verificationMetadata?.proofs ?? [];
  const proof = proofs.find((item) => Number(item?.useCase) === import_bot_signature.BOT_SIGNATURE_USE_CASE_WA_BOT_MSG);
  const data = toBytes(richResponseMessage.unifiedResponse?.data);
  return {
    richResponseMessage,
    botMetadata,
    botJid: richResponseMessage.contextInfo?.forwardedAiBotMessageInfo?.botJid,
    unifiedResponseBytes: data,
    proof,
    hasProof: !!(proof?.signature?.length && proof?.certificateChain?.length && data?.length)
  };
};
const verifyRichResponseSignature = (msg, { at } = {}) => {
  const signed = readSignedRichResponse(msg);
  if (!signed) {
    return { status: "failed", reason: "not a rich response" };
  }
  return (0, import_bot_signature.verifyBotSignature)({
    botJid: signed.botJid,
    unifiedResponseBytes: signed.unifiedResponseBytes,
    proof: signed.proof,
    at
  });
};
const forwardRichResponse = async (sock, jid, msg, { quoted, contextInfo, messageId, additionalNodes = [], forwardWrapper = true, ...options } = {}) => {
  const signed = readSignedRichResponse(msg);
  if (!signed) {
    throw new TypeError("forwardRichResponse needs a message carrying a richResponseMessage");
  }
  const { richResponseMessage, botMetadata } = signed;
  const relayed = {
    ...structuredClone(richResponseMessage),
    unifiedResponse: signed.unifiedResponseBytes === void 0 ? richResponseMessage.unifiedResponse : { data: signed.unifiedResponseBytes },
    contextInfo: {
      ...structuredClone(richResponseMessage.contextInfo ?? {}),
      ...contextInfo ?? {},
      ...quoted ? {
        stanzaId: quoted.key?.id ?? quoted.id,
        participant: quoted.key?.participant ?? quoted.participant ?? quoted.key?.remoteJid,
        quotedMessage: quoted.message ?? quoted
      } : {}
    }
  };
  const content = {
    ...botMetadata ? { messageContextInfo: structuredClone(msg?.message?.messageContextInfo ?? msg?.messageContextInfo ?? {}) } : {},
    ...wrapRichResponse(relayed, forwardWrapper)
  };
  const built = (0, import_messages.generateWAMessageFromContent)(jid, content, { messageId, ...options });
  await sock.relayMessage(jid, built.message, { messageId: built.key.id, additionalNodes });
  return built;
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AccountLinkingIntegration,
  AccountLinkingStatus,
  ActionListRowType,
  AddonActionAlignment,
  AddonActionType,
  CalendarEventOperation,
  CalendarEventState,
  ClippyArtifactType,
  CodeBlockType,
  CompactEntityActionType,
  CompactEntityType,
  FollowUpSuggestionCategory,
  ImageAssetQueryStatus,
  InformTreatmentRenderingType,
  MapItemMarkerType,
  MapQueryStatus,
  MediaHorizontalAlignment,
  MediaShape,
  MediaVerticalAlignment,
  MultipleResponseLayoutType,
  OrchestratorSearchEngine,
  PlaceDetailsItemType,
  PlaceOpeningStatus,
  PlacePriceLevel,
  PostOrientation,
  PostType,
  ProductSourceType,
  ProfessionalConsentStatus,
  QuotaUpsellMeterUsageType,
  SearchPlannerStepStatus,
  SocialEntityItemType,
  SourceApp,
  SportsGameStatus,
  SportsLeague,
  SportsSeasonType,
  ThreadSurfingActionType,
  ThreadSurfingEntityType,
  UnifiedResponseMessageGroupKind,
  UnifiedResponseSectionType,
  WidgetCtaKind,
  WidgetCtaState,
  accountLinkingApp,
  accountLinkingSection,
  actionGroupButton,
  actionGroupSection,
  actionListRow,
  actionListSection,
  addonActionSection,
  bloomCardSection,
  calendarEvent,
  calendarWidgetSection,
  chainOfThoughtSection,
  chainingSuggestionSection,
  commentSection,
  compactEntitySection,
  contextualSourcesSection,
  customSection,
  forwardRichResponse,
  fusedComparisonColumn,
  fusedComparisonCta,
  fusedComparisonRow,
  fusedComparisonSection,
  locationPermissionSection,
  mapSection,
  mediaGridSection,
  mediaItem,
  multipleResponseSection,
  placeEntityItem,
  placeItem,
  plannerSnippetSection,
  plannerStep,
  productEntityItem,
  professionalConsentSection,
  quizQuestion,
  quizSection,
  quotaUpsellButton,
  quotaUpsellSection,
  readSignedRichResponse,
  reminderSection,
  searchAdSection,
  searchPlannerSection,
  searchResultV2Section,
  sideBySideSurveyItem,
  socialEntityItem,
  sportsSection,
  threadSurfingItem,
  timestampPlaceholderSection,
  transparencySection,
  transparencySignal,
  verifyRichResponseSignature,
  videoSection
});
