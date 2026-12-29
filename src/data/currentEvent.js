// The trade show currently promoted on the site: the homepage header banner
// (src/Components/Header/Event.js), the booking popup (src/views/Events/Event.js)
// and the "Upcoming" card on /event (src/views/EventPage/Event.js) all read
// from here. Swap these values when the next expo comes around.

export const EVENT_NAME = "SSSA Business Expo 2027";
export const EVENT_DATES = ["8th Jan 2027", "9th Jan 2027"];
// Short forms for the /event card label.
export const EVENT_DATES_SHORT = "8–9 Jan 2027";
export const EVENT_CITY = "Rajkot";
export const EVENT_BOOTH = "Booth B1";
export const EVENT_VENUE = "Orbit Ground, Rajkot";
// New file name for each poster change: /images is cached for 30 days, so
// overwriting the old file would keep showing the old poster.
export const EVENT_POSTER = "/images/event_popup_sssa_2027_v2.webp";
export const EVENT_POSTER_ALT =
  "ArcisAI at SSSA Business Expo 2027, Orbit Ground, Rajkot, Booth B1";
// Printed as "Lead Source" in the booking email, so the team can tell these
// bookings apart from other forms.
export const EVENT_LEAD_TYPE = "Arcis Website-(SSSA Business Expo 2027)";

// End of the last show day, India time. After this the banner, the popup and
// the /event card switch themselves off, so nobody has to remember to.
export const EVENT_END = new Date("2027-01-09T23:59:59+05:30");

export const isEventLive = (now = new Date()) => now <= EVENT_END;
