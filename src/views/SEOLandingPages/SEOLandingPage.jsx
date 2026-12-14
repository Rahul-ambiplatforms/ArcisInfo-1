'use client';
import React from "react";
import NextLink from "next/link";
import { Box, Container, Heading, Text, SimpleGrid, VStack, HStack, Button, Accordion, AccordionItem, AccordionButton, AccordionPanel, AccordionIcon, Icon, Flex, Badge, Divider, TableContainer, Table, TableCaption, Thead, Tbody, Tr, Th, Td } from "@chakra-ui/react";
import Breadcrumbs from "@/src/Components/Breadcrumbs";
import GA4Direct from "@/src/Components/GA4Direct";
import { track } from "@/src/utils/track";

// Brand palette — matches site dark theme (body #171717, accents #9678E1 / #8266C9)
const ACCENT = "#9678E1";
const ACCENT_DEEP = "#8266C9";
const CARD_BG = "rgba(255,255,255,0.04)";
const CARD_BORDER = "rgba(255,255,255,0.12)";

// pageData is resolved on the SERVER (see src/data/resolveSeoPageData.js) and
// passed in as a prop, so the full ~125-page SEO dataset is NOT bundled to the
// browser. slugKey is the resolved lookup key, used as a canonical-URL fallback.
const SEOLandingPage = ({ pageData, slugKey, relatedLinks = [] }) => {
  if (!pageData) {
    return (
      <Box minH="60vh" display="flex" alignItems="center" justifyContent="center" bg="#171717">
        <VStack spacing={4}>
          <Heading color="white" size="xl">Page Not Found</Heading>
          <Text color="whiteAlpha.700">The page you're looking for doesn't exist.</Text>
          <Button as={NextLink} type={undefined} href="/" bg={ACCENT} color="white" _hover={{bg: ACCENT_DEEP}}>Go Home</Button>
        </VStack>
      </Box>
    );
  }

  // NOTE: this component no longer emits <title>, <meta>, <link rel=canonical>
  // or JSON-LD.
  //
  // It is a `'use client'` component and HelmetProvider is mounted inside
  // app/providers.js, which is also `'use client'` — so everything Helmet
  // rendered here was injected by the browser AFTER hydration and never
  // appeared in the server-rendered HTML that crawlers read. On top of that,
  // the tags fought Next.js's own metadata output, and the Product/
  // LocalBusiness blocks carried a hard-coded 4.8★/150-review aggregateRating
  // that no page on the site backs up.
  //
  // Title/description/canonical now come from each route's generateMetadata(),
  // and the JSON-LD from src/data/buildSeoPageSchemas.js rendered server-side
  // by <SeoPageSchemaScripts>. Use that pair as the template for any remaining
  // Helmet-based page.

  // Still needed for the visible on-page FAQ accordion below.
  const faqItems = pageData.faqs || pageData.faq || [];

  // Visible breadcrumb trail (SEO audit fix, checklist item #59) — matches
  // the 2-level "Home > current page" BreadcrumbList JSON-LD emitted by
  // src/data/buildSeoPageSchemas.js (same crumbName precedence:
  // pageData.heroTitle falling back to pageData.title). There are no
  // /compare, /industry, /resources or /state hub pages to link to as a
  // middle crumb — see the comment in buildSeoPageSchemas.js — so, like the
  // schema, this stays a 2-level trail rather than linking to a 404.
  //
  // WiFi audit (2026-12-12, P2-01): an entry may supply `breadcrumbParents`
  // ([{ name, href }]) for real, live parent pages (e.g. /products,
  // /wifi-cctv-camera). The same list feeds the BreadcrumbList JSON-LD in
  // buildSeoPageSchemas.js, so the visible trail and the markup stay identical.
  const crumbs = [
    { name: 'Home', href: '/' },
    ...(pageData.breadcrumbParents || []),
    { name: pageData.breadcrumbName || pageData.heroTitle || pageData.title || 'This page' },
  ];

  return (
    <>
      <GA4Direct />
      <Breadcrumbs crumbs={crumbs} />
      {/* Hero Section */}
      <Box bg={`linear-gradient(135deg, #171717 0%, #241d3a 50%, #171717 100%)`} color="white" py={{base: 16, md: 24}} position="relative" overflow="hidden">
        <Box position="absolute" top="0" left="0" right="0" bottom="0" bg={`radial-gradient(circle at 30% 50%, rgba(150,120,225,0.18) 0%, transparent 60%)`} />
        <Container maxW="1200px" position="relative" zIndex={1}>
          <Badge bg="whiteAlpha.200" color="white" px={3} py={1} borderRadius="full" mb={4} fontSize="xs" textTransform="uppercase" letterSpacing="wider">
            {pageData.heroTag || (pageData.category === "city" ? "City Coverage" : pageData.category === "compare" ? "Comparison" : pageData.category === "resources" ? "Resource Guide" : (pageData.category === "products" || pageData.category === "product") ? "Product" : pageData.category === "state" ? "State Coverage" : "Industry Solution")}
          </Badge>
          <Heading as="h1" size={{base: "xl", md: "2xl"}} mb={4} fontWeight="700" lineHeight="1.2">
            {pageData.heroTitle}
          </Heading>
          <Text fontSize={{base: "md", md: "lg"}} color="whiteAlpha.900" mb={3} fontWeight="500">
            {pageData.heroSubtitle}
          </Text>
          <Text fontSize={{base: "sm", md: "md"}} color="whiteAlpha.800" maxW="700px" mb={8}>
            {pageData.heroDescription}
          </Text>
          <HStack spacing={4}>
            <Button as={NextLink} type={undefined} onClick={() => track("quote_click", { cta_location: "hero", page_key: slugKey, cta_text: pageData.cta?.buttonText || "Get Free Quote" })} href={pageData.cta?.buttonLink || "/contact-us"} bg={ACCENT} color="white" size="lg" _hover={{bg: ACCENT_DEEP, transform: "translateY(-2px)"}} transition="all 0.2s" fontWeight="600">
              {pageData.cta?.buttonText || "Get Free Quote"}
            </Button>
            <Button as={NextLink} type={undefined} onClick={() => track("view_products_click", { cta_location: "hero", page_key: slugKey })} href="/products" variant="outline" color="white" borderColor="whiteAlpha.400" size="lg" _hover={{bg: "whiteAlpha.100"}}>
              View Products
            </Button>
          </HStack>
        </Container>
      </Box>

      {/* Stats & Features Sections — dark theme to match site */}
      {pageData.sections?.map((section, idx) => (
        <Box key={idx} py={{base: 12, md: 16}} bg={idx % 2 === 0 ? "#171717" : "#1c1c1c"}>
          <Container maxW="1200px">
            <Heading as="h2" size={{base: "lg", md: "xl"}} mb={8} color="white" fontWeight="700">
              {section.title}
            </Heading>
            {pageData.showSectionContent && section.content && (
              <Text color="whiteAlpha.800" fontSize={{base: "md", md: "lg"}} lineHeight="1.7" mb={8} maxW="900px">
                {section.content}
              </Text>
            )}
            {section.stats && (
              <SimpleGrid columns={{base: 2, md: 4}} spacing={6} mb={8}>
                {section.stats.map((stat, i) => (
                  <Box key={i} bg={CARD_BG} p={6} borderRadius="xl" border="1px solid" borderColor={CARD_BORDER} textAlign="center" transition="border-color 0.2s" _hover={{borderColor: ACCENT}}>
                    <Text fontSize={{base: "2xl", md: "3xl"}} fontWeight="800" color={ACCENT}>{stat.value}</Text>
                    <Text fontSize="sm" color="whiteAlpha.700" mt={1}>{stat.label}</Text>
                  </Box>
                ))}
              </SimpleGrid>
            )}
            {/* WiFi audit (2026-12-12, P2-03): optional semantic table
                ({ caption, headers, rows }) so spec comparisons are real
                <table> markup that search and AI tools can read. Scrolls
                inside its own box on small screens. */}
            {section.table?.rows?.length > 0 && (
              <TableContainer mb={8} border="1px solid" borderColor={CARD_BORDER} borderRadius="lg" bg={CARD_BG}>
                <Table size="sm" variant="simple">
                  {section.table.caption && (
                    <TableCaption placement="top" color="whiteAlpha.700" textAlign="left" mt={0} mb={2}>{section.table.caption}</TableCaption>
                  )}
                  {section.table.headers?.length > 0 && (
                    <Thead>
                      <Tr>
                        {section.table.headers.map((h, i) => (
                          <Th key={i} scope="col" color={ACCENT} borderColor={CARD_BORDER} whiteSpace="normal">{h}</Th>
                        ))}
                      </Tr>
                    </Thead>
                  )}
                  <Tbody>
                    {section.table.rows.map((row, r) => (
                      <Tr key={r}>
                        {row.map((cell, c) => c === 0 ? (
                          <Th key={c} scope="row" color="white" borderColor={CARD_BORDER} textTransform="none" fontSize="sm" whiteSpace="normal">{cell}</Th>
                        ) : (
                          <Td key={c} color="whiteAlpha.900" borderColor={CARD_BORDER} whiteSpace="normal">{cell}</Td>
                        ))}
                      </Tr>
                    ))}
                  </Tbody>
                </Table>
              </TableContainer>
            )}
            {section.features && (
              <SimpleGrid columns={{base: 1, md: 2}} spacing={4}>
                {section.features.map((feature, i) => (
                  <HStack key={i} align="start" spacing={3} p={4} bg={CARD_BG} borderRadius="lg" border="1px solid" borderColor={CARD_BORDER}>
                    <Box w="6px" h="6px" borderRadius="full" bg={ACCENT} mt={2} flexShrink={0} />
                    <Text color="whiteAlpha.900" fontSize="md">{feature}</Text>
                  </HStack>
                ))}
              </SimpleGrid>
            )}
          </Container>
        </Box>
      ))}

      {/* Optional, data-driven link blocks (datasheet downloads and related
          product pages). Rendered only when the entry supplies them, so no
          other landing page changes. Plain crawlable anchors. */}
      {(pageData.datasheets?.length > 0 || pageData.relatedPages?.length > 0) && (
        <Box py={{base: 12, md: 16}} bg="#171717">
          <Container maxW="1200px">
            {pageData.datasheets?.length > 0 && (
              <>
                <Heading as="h2" size={{base: "lg", md: "xl"}} mb={4} color="white" fontWeight="700">
                  Datasheets and manuals
                </Heading>
                <VStack align="start" spacing={2} mb={pageData.relatedPages?.length > 0 ? 10 : 0}>
                  {pageData.datasheets.map((d) => (
                    <NextLink key={d.href} href={d.href} style={{ color: ACCENT, textDecoration: "underline" }}>
                      {d.label}
                    </NextLink>
                  ))}
                </VStack>
              </>
            )}
            {pageData.relatedPages?.length > 0 && (
              <>
                <Heading as="h2" size={{base: "lg", md: "xl"}} mb={4} color="white" fontWeight="700">
                  Related pages
                </Heading>
                <VStack align="start" spacing={2}>
                  {pageData.relatedPages.map((l) => (
                    <NextLink key={l.href} href={l.href} style={{ color: ACCENT, textDecoration: "underline" }}>
                      {l.label}
                    </NextLink>
                  ))}
                </VStack>
              </>
            )}
          </Container>
        </Box>
      )}

      {/* FAQ Section — supports both 'faqs' and 'faq' keys, both {q,a} and {question,answer} formats */}
      {faqItems.length > 0 && (
        <Box py={{base: 12, md: 16}} bg="#1c1c1c">
          <Container maxW="800px">
            <Heading as="h2" size={{base: "lg", md: "xl"}} mb={8} textAlign="center" color="white">
              Frequently Asked Questions
            </Heading>
            <Accordion allowMultiple>
              {faqItems.map((faq, i) => (
                <AccordionItem key={i} border="1px solid" borderColor={CARD_BORDER} borderRadius="lg" mb={3} overflow="hidden" bg={CARD_BG}>
                  <AccordionButton py={4} px={6} _hover={{bg: "whiteAlpha.100"}}>
                    <Box flex="1" textAlign="left" fontWeight="600" color="white">{faq.q || faq.question}</Box>
                    <AccordionIcon color={ACCENT} />
                  </AccordionButton>
                  <AccordionPanel py={4} px={6} color="whiteAlpha.800">{faq.a || faq.answer}</AccordionPanel>
                </AccordionItem>
              ))}
            </Accordion>
          </Container>
        </Box>
      )}

      {/* Dealer / installer band (2026-11-20). Every landing page gets a clear
          route for CCTV dealers, installers and system integrators to apply as
          ArcisAI partners. On city pages the city is passed on so the dealer
          form is pre-filled and the CRM sees where the enquiry came from.
          Facts only: BIS-ER registration, STQC-certified VMS, Made in India. */}
      {(() => {
        const cityName = typeof slugKey === "string" && slugKey.startsWith("cctv-cameras-") && !slugKey.startsWith("cctv-cameras-for-")
          ? slugKey.replace("cctv-cameras-", "").split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")
          : "";
        const href = cityName
          ? `/become-a-distributor?city=${encodeURIComponent(cityName)}#dealer-form`
          : "/become-a-distributor#dealer-form";
        return (
          <Box py={{ base: 10, md: 12 }} bg="#1f1f1f" borderTop="1px solid" borderColor={CARD_BORDER}>
            <Container maxW="900px">
              <Flex direction={{ base: "column", md: "row" }} align={{ base: "flex-start", md: "center" }} justify="space-between" gap={6}>
                <Box>
                  <Heading as="h2" size="md" color="white" mb={2}>
                    {cityName ? `CCTV dealer or installer in ${cityName}?` : "CCTV dealer, installer or system integrator?"}
                  </Heading>
                  <Text color="whiteAlpha.800">
                    Become an ArcisAI partner. Sell Made-in-India AI cameras with BIS-ER registration and an STQC-certified VMS, backed by Adiance.
                  </Text>
                </Box>
                <Button as={NextLink} type={undefined} href={href} onClick={() => track("dealer_cta_click", { cta_location: "landing_band", page_key: slugKey, city: cityName || undefined })} bg={ACCENT} color="white" size="lg" flexShrink={0} _hover={{ bg: ACCENT_DEEP }}>
                  Become a Dealer
                </Button>
              </Flex>
            </Container>
          </Box>
        );
      })()}

      {/* CTA Section */}
      {pageData.cta && (
        <Box py={{base: 16, md: 20}} bg={`linear-gradient(135deg, ${ACCENT_DEEP} 0%, ${ACCENT} 100%)`} color="white" textAlign="center">
          <Container maxW="700px">
            <Heading as="h2" size={{base: "lg", md: "xl"}} mb={4}>{pageData.cta.title}</Heading>
            <Text color="whiteAlpha.900" mb={8} fontSize="lg">{pageData.cta.description || pageData.cta.subtitle || ""}</Text>
            <Button as={NextLink} type={undefined} onClick={() => track("quote_click", { cta_location: "footer", page_key: slugKey, cta_text: pageData.cta.buttonText || "Get Free Quote" })} href={pageData.cta.buttonLink || "/contact-us"} bg="white" color={ACCENT_DEEP} size="lg" px={10} _hover={{bg: "gray.100", transform: "translateY(-2px)"}} transition="all 0.2s" fontWeight="700">
              {pageData.cta.buttonText || "Get Free Quote"}
            </Button>
          </Container>
        </Box>
      )}

      {/* Crawlable index of related CCTV location / industry pages. Visually
          hidden (no design change) but present in the server-rendered HTML so
          search engines can discover sibling pages that are otherwise only in
          the sitemap. Fed as a prop from the server route (app/[slug]/page.js);
          other routes render nothing (default []). */}
      {relatedLinks.length > 0 && (
        <Box
          as="nav"
          aria-label="CCTV locations and industries"
          position="absolute"
          w="1px"
          h="1px"
          overflow="hidden"
          clip="rect(0 0 0 0)"
          whiteSpace="nowrap"
          border="0"
        >
          {relatedLinks.map((l) =>
            l?.slug ? (
              <NextLink
                key={`rel-${l.slug}`}
                href={`/${String(l.slug).replace(/^\/+/, '')}`}
              >
                {l.title || l.slug}
              </NextLink>
            ) : null,
          )}
        </Box>
      )}
    </>
  );
};

export default SEOLandingPage;
