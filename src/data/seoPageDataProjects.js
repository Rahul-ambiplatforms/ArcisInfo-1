// seoPageDataProjects.js — ArcisAI Enterprise / Project CCTV hub
//
// Purpose (SEO pass 2026-12-12): there was no landing page for "enterprise /
// project / tender CCTV" buyer intent, and the vertical pages that serve that
// intent (ai-cctv-for-factories-india, -warehouses-, -government-offices-,
// ai-cctv-smart-city-iccc-india, critical-infrastructure-security-cameras,
// make-in-india-ai-cctv-manufacturer) were orphan-ish — reachable mainly via
// the orphan cross-link block, with no topical parent. This single hub targets
// the head intent and links those pages as its children, so it adds a parent
// rather than another thin near-duplicate (SEO-012 discipline).
//
// Claims discipline: every product, certification and capability named here is
// already published elsewhere on arcisai.io (S-Series / Eco-Series cameras,
// Edge AI analytics, STQC-certified Cloud VMS, Arcis NVR, Arcis Bridge Device,
// ArcisGPT, BIS-ER registration R-72003735, NDAA Section 889 compliant, made in
// India). No new spec, model, number, customer or certificate is introduced,
// and BIS-ER (hardware) and STQC (software/VMS) are kept distinct. No price, no
// tender win, no customer name is claimed. Shape matches the standard
// SEOLandingPage entry (heroTitle / sections / faqs / cta), verified against
// seoPageDataWifi.js.

const seoPageDataProjects = {
  "enterprise-cctv-solutions-india": {
    slug: "enterprise-cctv-solutions-india",
    category: "product",
    title: "Enterprise & Project CCTV Solutions India | ArcisAI",
    metaDescription:
      "AI CCTV for large projects and enterprises in India — S-Series and Eco-Series cameras, Edge AI analytics, STQC-certified Cloud VMS, NVR and Arcis Bridge Device. Made in India, BIS-ER certified. Talk to the projects team.",
    keywords: [
      "enterprise cctv solution india", "cctv for projects", "project cctv camera",
      "bulk cctv supplier india", "tender cctv camera india",
      "government project cctv camera", "cctv for large projects",
      "made in india cctv for projects", "ai cctv for enterprise",
      "integrator cctv india", "cctv manufacturer for projects india",
    ],
    showSectionContent: true,
    relatedPages: [
      { href: "/s-series", label: "S-Series AI CCTV cameras" },
      { href: "/eco-series", label: "Eco-Series IP CCTV cameras" },
      { href: "/solution/edge-ai", label: "Edge AI video analytics" },
      { href: "/cloud-vms", label: "STQC-certified Cloud VMS" },
      { href: "/arcis-nvr", label: "Arcis NVR" },
      { href: "/arcis-bridge-device", label: "Arcis Bridge Device — upgrade existing CCTV to AI" },
      { href: "/arcisgpt", label: "ArcisGPT generative-AI video search" },
      { href: "/ai-cctv-for-factories-india", label: "AI CCTV for factories" },
      { href: "/ai-cctv-for-warehouses-india", label: "AI CCTV for warehouses" },
      { href: "/ai-cctv-for-government-offices-india", label: "AI CCTV for government offices" },
      { href: "/ai-cctv-smart-city-iccc-india", label: "AI CCTV for smart cities and ICCC" },
      { href: "/critical-infrastructure-security-cameras", label: "Critical-infrastructure security cameras" },
      { href: "/certifications", label: "ArcisAI certifications" },
      { href: "/partners", label: "Become a partner / integrator" },
      { href: "/contact-us", label: "Talk to the projects team" },
    ],
    heroTitle: "Enterprise & Project CCTV Solutions, Made in India",
    heroSubtitle: "AI cameras, Edge AI analytics and STQC-certified VMS for large, multi-site and tender projects",
    heroDescription:
      "Large installations are not just more cameras — they are standardisation, certification paperwork and a system that one team can run across many sites. ArcisAI supplies the whole stack for project and enterprise deployments: S-Series and Eco-Series cameras, on-camera Edge AI analytics, an STQC-certified Cloud VMS, Arcis NVR recording and the Arcis Bridge Device to bring existing cameras into the same platform. The cameras carry BIS-ER registration R-72003735, the hardware is made in India, and ArcisAI is NDAA Section 889 compliant — the things procurement and tenders increasingly ask for.",
    sections: [
      {
        title: "What \"project-grade\" actually means",
        content:
          "A ten-camera shop and a four-hundred-camera campus are different problems. At project scale, what matters is that every site runs the same standardised hardware, that one platform manages all of them, and that the certification and documentation needed for sign-off actually exist. ArcisAI is built for that: a consistent camera range from value to premium, one Cloud VMS across every site, and the certificates and datasheets a project reviewer or tender needs — rather than a box of mixed, rebadged units with no paper trail.",
        features: [
          "One standardised camera range across every site — S-Series (premium AI) and Eco-Series (value)",
          "A single STQC-certified Cloud VMS to run all sites from one place",
          "BIS-ER registration R-72003735 — the hardware certification required to sell CCTV in India",
          "Made in India, and NDAA Section 889 compliant — common procurement and tender requirements",
          "Datasheets, certificates and a certificate verifier available for project sign-off",
        ],
      },
      {
        title: "The full stack for a project, from one manufacturer",
        content:
          "Projects go wrong at the seams between vendors. ArcisAI supplies the whole chain so there are fewer of them: cameras, on-camera intelligence, recording, management and an upgrade path for whatever is already installed. The Arcis Bridge Device matters at project scale because large sites rarely start from zero — it brings existing third-party cameras onto the same AI platform instead of forcing a rip-and-replace.",
        features: [
          "Cameras: S-Series AI bullet, dome and PTZ; Eco-Series bullet, dome and PTZ",
          "Edge AI analytics running on the camera itself for real-time detection and alerts",
          "Arcis NVR for on-site recording; STQC-certified Cloud VMS for central, multi-site management",
          "Arcis Bridge Device to upgrade existing CCTV to AI without replacing every camera",
          "ArcisGPT for natural-language search across recorded video",
        ],
      },
      {
        title: "Why certification and origin decide project eligibility",
        content:
          "On a project or tender, certification is not a marketing line — it is often the pass/fail gate. Since 1 April 2026, CCTV sold in India must meet BIS Essential Requirements, and many public and enterprise buyers now also ask about country of origin and NDAA status. ArcisAI cameras carry BIS-ER registration R-72003735, and the Video Management System is separately STQC-certified — hardware and software certifications are distinct, and a serious buyer should confirm which a supplier actually holds. ArcisAI is made in India and NDAA Section 889 compliant, and any brand's certificate can be checked with the free verifier rather than taken on trust.",
        features: [
          "BIS-ER registration R-72003735 — hardware, verifiable on the BIS register",
          "STQC-certified Video Management System — certified separately from the hardware",
          "Made in India, NDAA Section 889 compliant",
          "Free BIS-ER / STQC certificate verifier for checking any brand on a project",
        ],
      },
      {
        title: "Built for the verticals large projects live in",
        content:
          "Enterprise and government projects cluster into a handful of environments, each with its own requirements. ArcisAI has dedicated pages and configurations for the most common ones, and this hub links them together so a project team can go straight to the vertical that matches the site.",
        features: [
          "Factories and manufacturing — perimeter, PPE and line monitoring",
          "Warehouses and logistics — loading bays, aisles and inventory areas",
          "Government offices and public buildings",
          "Smart cities and Integrated Command & Control Centres (ICCC)",
          "Critical infrastructure — power, water, transport and industrial sites",
        ],
      },
      {
        title: "How ArcisAI works with integrators and project teams",
        content:
          "Most large deployments are delivered through system integrators and channel partners, not direct. ArcisAI supports that model with a partner programme, project documentation and a single point of contact for a deployment, so an integrator can standardise on one certified, made-in-India platform across their project pipeline. Pricing, volume terms and project-specific configuration are handled by the team rather than quoted blindly on a web page.",
        features: [
          "Partner / integrator programme for project pipelines",
          "Datasheets, certificates and documentation for tender and sign-off",
          "One platform to standardise on across multiple projects and sites",
          "Project-specific configuration and commercials handled by the ArcisAI team",
        ],
      },
    ],
    faqs: [
      {
        q: "Does ArcisAI supply CCTV for large projects and tenders in India?",
        a: "Yes. ArcisAI supplies cameras (S-Series and Eco-Series), Edge AI analytics, an STQC-certified Cloud VMS, Arcis NVR recording and the Arcis Bridge Device as a single platform for project and enterprise deployments. The hardware carries BIS-ER registration R-72003735, is made in India, and ArcisAI is NDAA Section 889 compliant. Project commercials and configuration are handled by the team.",
      },
      {
        q: "Why does certification matter for a CCTV project or tender?",
        a: "Since 1 April 2026, CCTV sold in India must meet BIS Essential Requirements, so BIS-ER registration is often a pass/fail gate on a project. Many buyers also ask about country of origin and NDAA status. ArcisAI cameras carry BIS-ER registration R-72003735, the VMS is separately STQC-certified, the hardware is made in India, and ArcisAI is NDAA Section 889 compliant. You can verify any brand's certificate with the free verifier tool.",
      },
      {
        q: "Can ArcisAI upgrade the cameras already installed on a site?",
        a: "Yes. The Arcis Bridge Device brings existing third-party cameras onto the ArcisAI platform, so a large site can gain AI analytics and central management without replacing every camera at once. This is usually the realistic path for an established site rather than a full rip-and-replace.",
      },
      {
        q: "Can one team manage many sites from one place?",
        a: "Yes. The STQC-certified Cloud VMS is built for multi-site management, so a single team can run cameras across many locations from one platform, with Arcis NVR handling on-site recording where that is required.",
      },
      {
        q: "Do you sell direct or through integrators?",
        a: "Most project deployments are delivered through system integrators and channel partners. ArcisAI runs a partner programme and provides project documentation and a single point of contact, so integrators can standardise on one certified, made-in-India platform across their projects. Direct enquiries are also welcome through the projects team.",
      },
      {
        q: "What is the difference between the S-Series and Eco-Series on a project?",
        a: "Both are made-in-India, BIS-ER-certified ranges. The S-Series is the premium AI line with on-camera Edge AI detections and higher-end optics; the Eco-Series is the value line covering bullet, dome and PTZ. Many projects mix the two — S-Series where analytics matter most and Eco-Series for straightforward coverage — on the same VMS.",
      },
      {
        q: "How do I get pricing for a project?",
        a: "Project pricing, volume terms and site-specific configuration are handled by the ArcisAI team rather than quoted on the page, because they depend on scale, camera mix and deployment. Contact the projects team with your site details and requirements and they will come back to you.",
      },
    ],
    cta: {
      title: "Planning a multi-site or tender CCTV project?",
      description:
        "Tell the ArcisAI projects team about your sites, camera mix and certification or tender requirements, and they will come back with a configuration and commercials.",
      buttonText: "Talk to the projects team",
      buttonLink: "/contact-us",
    },
  },
};

export default seoPageDataProjects;
