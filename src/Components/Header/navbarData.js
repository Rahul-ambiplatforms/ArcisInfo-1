// Navbar Dropdown Data - Easy to maintain, add, update, delete items

export const dropdownData = {
  solutions: {
    title: "SOLUTIONS",
    items: [
      {
        label: "Edge AI",
        link: "/solution/edge-ai",
      },
      {
        label: "Cloud AI",
        link: "/solution/cloud-ai",
      },
      {
        label: "Generative AI",
        link: "/solution/generative-ai",
      },
    ],
  },
  products: {
    title: "PRODUCTS",
    items: [
      // SEO fix (2026-09-30, SEO-020): neither the /products hub nor /arcisgpt
      // was linked from primary navigation, despite both being real,
      // sitemap-listed pages (priority 0.9) — orphaned from internal link
      // equity and from the crawl path entirely for a user browsing the menu.
      {
        label: "All Products",
        link: "/products",
      },
      {
        label: "ArcisGPT",
        link: "/arcisgpt",
      },
      {
        group: "S-Series",
        groupLink: "/s-series",
        items: [
          {
            label: "AI Bullet Camera",
            link: "/s-series/ai-bullet-cctv-camera",
            icon: "camera",
          },
          {
            label: "AI PTZ Camera",
            link: "/s-series/ai-ptz-cctv-camera",
            icon: "video",
          },
          {
            label: "AI Dome Camera",
            link: "/s-series/ai-dome-cctv-camera",
            icon: "eye",
          },
        ],
      },
      {
        group: "Eco Series",
        groupLink: "/eco-series",
        items: [
          {
            label: "Bullet CCTV Camera",
            link: "/eco-series/bullet-cctv-camera",
            icon: "camera",
          },
          {
            label: "PTZ CCTV Camera",
            link: "/eco-series/ptz-cctv-camera",
            icon: "video",
          },
          {
            label: "Dome CCTV Camera",
            link: "/eco-series/dome-cctv-camera",
            icon: "eye",
          },
        ],
      },
      // WiFi audit (2026-12-12, P1-02): the WiFi range had no entry in the main
      // menu, so /wifi-cctv-camera and both WiFi models were unreachable from
      // navigation. Same group shape as S-Series / Eco Series above.
      {
        group: "WiFi Cameras",
        groupLink: "/wifi-cctv-camera",
        items: [
          {
            label: "Outdoor WiFi PT Camera",
            link: "/products/ad-90aiwfbdp",
            icon: "camera",
          },
          {
            label: "WiFi PTZ Camera",
            link: "/products/ad-90aiwfbdp-ptz",
            icon: "video",
          },
          {
            label: "WiFi Buying Guide",
            link: "/resources/wifi-cctv-camera-buying-guide",
            icon: "eye",
          },
        ],
      },
      {
        label: "WiFi CCTV Camera",
        link: "/wifi-cctv-camera",
      },
      {
        label: "Arcis Bridge Device",
        link: "/arcis-bridge-device",
      },
      {
        label: "Cloud Video Management system",
        link: "/cloud-vms",
      },
      {
        label: "Network Video Recorder",
        link: "/arcis-nvr",
      },
    ],
  },
  company: {
    title: "COMPANY",
    items: [
      {
        label: "About Us",
        link: "/about-us",
      },
      {
        label: "Why ArcisAI",
        link: "/why-choose-arcisai",
      },
      {
        label: "BIS-ER Certification",
        link: "/BIS-ER-certification",
      },
      {
        label: "Certifications",
        link: "/certifications",
      },
      {
        label: "Partners",
        link: "/partners",
      },
      {
        label: "Event",
        link: "/event",
      },
      {
        label: "News",
        link: "/news",
      },
      {
        label: "Privacy Policy",
        link: "/privacy-policy",
      },
      {
        label: "Terms and Conditions",
        link: "/terms-of-service",
      },
      // {
      //   label: "Careers",
      //   link: "/careers",
      // },
    ],
  },
  resources: {
    title: "RESOURCES",
    items: [
      {
        label: "Blog",
        link: "/blog",
      },
      {
        label: "Documents",
        link: "/documents",
      },
      {
        label: "Tools",
        link: "/tools",
      },
      {
        label: "Firmware",
        link: "/firmware",
      },
    ],
  },
};

// Top-level direct links (no dropdown) — rendered next to the dropdowns.
export const directNavLinks = [
  {
    label: "SUPPORT",
    link: "/support",
  },
];

export const actionLinks = [
  {
    label: "PARTNER WITH US",
    link: "/partner-with-us",
  },
  {
    label: "CONTACT US",
    link: "/contact-us",
  },
];

export const loginButton = {
  label: "Login",
  link: "https://view.arcisai.io/",
};
