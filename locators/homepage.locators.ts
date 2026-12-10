/**
 * Locator data for the SelectorsHub homepage.
 */
export const HomePageLocators = {
  heroHeadingText: 'Free Productivity Booster Tools for Testers',

  /**
   * Course countdown timer as rendered text, e.g. "05 Hrs : 23 Min : 12 Sec"
   * (an optional leading "Days" group is tolerated).
   * Groups: 1 = days (optional), 2 = hours, 3 = minutes, 4 = seconds.
   */
  countdownPattern:
    /(?:(\d+)[\s:]*Days?[\s:]*)?(\d+)[\s:]*Hrs?\b[\s:]*(\d+)[\s:]*Min(?:s|utes?)?\b[\s:]*(\d+)[\s:]*Sec(?:s|onds?)?\b/i,

  /** "Ends in <date>" label of the countdown area. */
  countdownEndsInLabel: /Ends\s+in/i,
  /** Captures the value that follows the "Ends in" label (same or next line). */
  countdownEndsInPattern: /Ends\s+in\s*:?\s*([^\n]*)/i,
  /** Placeholder value shown when no end date is available ("Ends in -"). */
  countdownEndsInPlaceholder: /^[\s\-–—]*$/,
  /** Something that looks like a date: 31/12/2026, 2026-12-31, Dec 31, 31 December, 2026 ... */
  dateLikePattern:
    /\d{1,4}[\/\-.]\d{1,2}|\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\b|\b\d{4}\b/i,

  /** "Claim It Here" call-to-action (rendered as link or button). */
  claimItHereText: /Claim\s+It\s+Here/i,
  claimItHereCandidates: 'a:visible, button:visible, [role="button"]:visible',

  /** "Products" top-level navigation entry (link, button or menu item). */
  productsMenuText: /^\s*Products\s*$/i,
  productsMenuCandidates:
    'a:visible, button:visible, [role="menuitem"]:visible, [role="button"]:visible',
  /** Menu container owning the Products trigger (WordPress/Elementor nav: li > a + ul.sub-menu). */
  productsMenuContainer: 'xpath=ancestor::li[1]',
  /** Visible tool entries inside the opened Products dropdown. */
  productsMenuItems: 'ul a:visible',
  /** Tools that must be listed in the Products dropdown. */
  productsMenuExpectedTools: [/SelectorsHub/i, /TestCase\s*Studio/i],
  /** "About 20 tools" — tolerated range for the number of dropdown entries. */
  productsMenuMinItems: 15,
  productsMenuMaxItems: 30,

  /** "Pricing" top-level navigation entry (same nav structure as Products). */
  pricingMenuText: /^\s*Pricing\s*$/i,
  /**
   * Fallback for nav triggers that are not links/buttons (e.g. a dropdown title rendered
   * as <span>/<div> when the top-level entry has no URL). Combined with the exact-text
   * filter, only the element whose whole text is the label matches.
   */
  navTextTriggerCandidates: 'li:visible, span:visible, div:visible',
  /** Visible links inside the opened dropdown of a nav entry (any markup, not only ul > a). */
  navDropdownLinks: 'a:visible',
  /** Toggle control of a dropdown (e.g. an expand button next to a non-link title). */
  navDropdownToggle: '[aria-haspopup="true"]:visible, button[aria-expanded]:visible',
  /** Entries of the Pricing dropdown covered by TC06. */
  pricingMenuOffersText: /^\s*Offers?\s*$/i,
  pricingMenuPkgPlanText: /PKG\s*Plans?/i,

  /** Text that indicates the destination page is an error page. */
  errorPageText:
    /page not found|404 not found|error 404|this page (?:can.t|cannot) be (?:reached|found)|internal server error|bad gateway|service unavailable/i,
  errorPageTitle: /\b404\b|not found|\berror\b/i,
} as const;
