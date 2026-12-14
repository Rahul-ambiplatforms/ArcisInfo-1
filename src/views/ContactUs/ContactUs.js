'use client';
import React, { useState, useEffect } from "react";
import { trackLead, getAttribution } from "@/src/utils/track";
import {
  Box,
  FormControl,
  FormLabel,
  Input,
  Select,
  Text,
  useToast,
  Textarea,
  Checkbox,
  Flex,
  Heading,
  SimpleGrid,
  HStack,
  VStack,
  Image,
  Center,
} from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import OurClient from "../HomePage/Components/OurClient";
import CustomButton from "../../Components/CustomButton";
import { contactUsSEO } from "./Data/SEOContent";
import PageContentWrapper from "../../Components/PageContentWrapper";
import CountrySelector from "./Components/CountrySelector";

const ContactSection = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    countryCode: "+91",
    phone: "",
    company: "",
    location: "",
    // location2: "",
    customerType: "",
    camerasFor: "",
    message: "",
    customerQuantity: "",
    leadType: "ArcisAI Website-(Contact)",
    updates: false,
  });

  const [location2, setLocation2] = useState("");

  // Partner/dealer enquiries arrive from /become-a-distributor and /partners as
  // /contact-us?type=partner. Pre-select "Distributor" so those leads are
  // labelled as channel enquiries in the lead notes. Only when still empty.
  useEffect(() => {
    try {
      const t = new URLSearchParams(window.location.search).get("type");
      if (t === "partner" || t === "distributor") {
        setFormData((prev) => (prev.customerType ? prev : { ...prev, customerType: "Distributor" }));
      }
      // WiFi audit (2026-12-12, P1-05): product CTAs link here with
      // ?interest=<page>, e.g. /contact-us?interest=wifi-cctv-camera. The value
      // was already captured in attribution, but nothing on the form showed it.
      // Pre-fill the message (only if empty) so the visitor and the sales team
      // both see which product the enquiry is about. The select fields are left
      // alone: their option lists have no product values, and adding new
      // values would change what the CRM receives.
      const interest = (new URLSearchParams(window.location.search).get("interest") || "")
        .replace(/[^a-z0-9-]/gi, "")
        .slice(0, 60);
      if (interest) {
        const label = interest.replace(/-/g, " ").replace(/\bcctv\b/gi, "CCTV").replace(/\bwifi\b/gi, "WiFi").replace(/\b4g\b/gi, "4G");
        setFormData((prev) => ({
          ...prev,
          interest,
          message: prev.message || `I am interested in: ${label}`,
        }));
      }
    } catch (e) { /* ignore */ }
  }, []);

  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  const BACKEND_URL = "https://vmukti.com/backend/api/send-email-arcis";
  const SALES_AGENT_URL = "https://arcisai-proxy.onrender.com/api/webhook";
  const WEB_HOOK_AUTOMATION = "https://hook.eu1.make.com/ong8i47uogn9j5vaofu8gzk82mej69d3";

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === "phone") {
      // ARC-029 (2026-11-18): browser autofill (autoComplete="tel-national",
      // added 23 Oct) can paste "+91 98765 43210" or "098765 43210". The old
      // code kept the FIRST 10 digits, which saved a wrong number
      // ("9198765432"). Drop a leading 91 / 0 only when there are more than
      // 10 digits, then keep 10. Normal typing is unchanged.
      let digitsOnly = value.replace(/\D/g, "");
      if (formData.countryCode === "+91") {
        if (digitsOnly.length > 10) digitsOnly = digitsOnly.replace(/^(?:91|0)/, "");
        digitsOnly = digitsOnly.slice(0, 10);
      } else {
        // WiFi audit (2026-12-12): international numbers are not always 10
        // digits. Keep up to 14 national digits for non-India country codes.
        digitsOnly = digitsOnly.replace(/^0+/, "").slice(0, 14);
      }
      setFormData((prev) => ({
        ...prev,
        [name]: digitsOnly,
      }));
    } else if (name === "location2") {
      setLocation2(value);
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    // +91 numbers must be 10 digits; other country codes allow 6–14 digits.
    const phoneRegex = formData.countryCode === "+91" ? /^\d{10}$/ : /^\d{6,14}$/;

    if (
      !formData.name ||
      !formData.email ||
      !formData.phone ||
      !formData.company ||
      !formData.location ||
      !formData.camerasFor ||
      !formData.customerType
    ) {
      toast({
        title: "Missing required fields",
        description: "Please fill in all required fields",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    if (!emailRegex.test(formData.email)) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    if (!phoneRegex.test(formData.phone)) {
      toast({
        title: "Invalid Phone Number",
        description: formData.countryCode === "+91" ? "Please enter a valid 10-digit phone number." : "Please enter a valid phone number (6 to 14 digits, without the country code).",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    setIsLoading(true);

    // Where this lead came from (UTM, ?interest, ?city, landing page, referrer).
    const attr = getAttribution();
    const leadSource = attr.utm_source
      ? "Arcis Website Contact (" + attr.utm_source + (attr.utm_campaign ? "/" + attr.utm_campaign : "") + ")"
      : "Arcis Website Contact";

    // Send lead to ArcisAI Sales Agent (non-blocking)
    fetch(SALES_AGENT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "api-key": "default-api-key" },
      body: JSON.stringify({
        name: formData.name,
        email: formData.email,
        phone: formData.countryCode + formData.phone,
        company: formData.company,
        source: leadSource,
        notes: "Customer Type: " + formData.customerType + " | Cameras For: " + formData.camerasFor + " | Quantity: " + formData.customerQuantity + " | Message: " + formData.message,
        metadata: {
          location: location2 + " " + formData.location,
          customer_type: formData.customerType,
          cameras_for: formData.camerasFor,
          quantity: formData.customerQuantity,
          page_url: window.location.href,
          attribution: attr,
        }
      }),
    }).catch(() => { });

    fetch(WEB_HOOK_AUTOMATION, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: formData.name,
        email: formData.email,
        phone: formData.countryCode + formData.phone,
        company: formData.company,
        source: leadSource,
        attribution: attr,
        interest: attr.interest || "",
        city: attr.city || "",
        landingPage: attr.landing_page || "",
        referrer: attr.referrer || "",

        customerType: formData.customerType,
        camerasFor: formData.camerasFor,
        quantity: formData.customerQuantity,
        message: formData.message,

        location: location2 + " " + formData.location,
        pageUrl: window.location.href,

        date: new Date().toISOString(),
      }),
    }).catch(() => { });


    try {
      const response = await fetch(BACKEND_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          location: location2 + " " + formData.location,
          formType: "Contact",
        }),
      });
      // console.log("formData::", formData);
      // console.log("RESPONSE::", JSON.stringify({ ...formData, "location": formData.location + " " + location2 , formType: "Contact" }));
      const data = await response.json();
      if (response.ok) {
        // Conversion tracking (2026-09-16). This form is the main enquiry route
        // on the site and fired no analytics event of any kind, so every lead it
        // produced was invisible in GA4 — there was no way to tell whether this
        // page converted at all. Fired only inside response.ok, so a failed
        // submit is never counted as a lead.
        trackLead("contact-us");

        toast({
          title: "Message Sent!",
          description: "We'll get back to you soon.",
          status: "success",
          duration: 5000,
          isClosable: true,
        });

        router.push("/thank-you");

        setFormData({
          name: "",
          email: "",
          phone: "",
          company: "",
          location: "",
          // location2: "",
          customerType: "",
          camerasFor: "",
          message: "",
          customerQuantity: "",
          leadType: "ArcisAI Website-(Contact)",
          updates: false,
        });
      } else {
        throw new Error(data.error || "Failed to send message");
      }
    } catch (error) {
      console.error("Error:", error);
      toast({
        title: "Failed to send message",
        description: error.message || "Please try again later.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Edge AI Features Data
  const edgeAIFeatures = [
    { name: "Line-Cross Detection", image: "/images/contact_edgeai_1.webp" },
    {
      name: "Customer Traffic Statistics",
      image: "/images/contact_edgeai_2.webp",
    },
    { name: "Area Detection", image: "/images/contact_edgeai_3.webp" },
    { name: "Missing Object Detection", image: "/images/contact_edgeai_4.webp" },
    { name: "Unattended Baggage", image: "/images/contact_edgeai_5.webp" },
    { name: "Face Detection", image: "/images/contact_edgeai_6.webp" },
    { name: "Motion Detection", image: "/images/contact_edgeai_7.webp" },
    { name: "Human Detection", image: "/images/contact_edgeai_8.webp" },
  ];

  return (
    <>
      {/* Schema Markup — deliberately NOT inside <Helmet>.
          HelmetProvider is mounted in app/providers.js, a 'use client' module,
          so Helmet only injects into <head> after hydration and nothing it
          renders reaches the server HTML a crawler reads. Rendered inline the
          <script> is server-rendered normally; JSON-LD is valid anywhere in
          the document. The meta/title/canonical tags that used to sit here
          were dead for the same reason and are already emitted by the
          `metadata` export in app/contact-us/page.js — including the
          en-IN / en / x-default hreflang set, which was likewise inert here. */}
      {contactUsSEO.schema?.length > 0 &&
        contactUsSEO.schema.map((schema, index) => (
          <script
            key={`schema-${index}`}
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(schema),
            }}
          />
        ))}
      <PageContentWrapper noPadding>
        <Box
          bg="#171717"
          color="white"
          w="100%"
          position="relative"
          overflow="hidden"
        >
          {/* Content Section */}
          <Box position="relative" zIndex={1}>
            <Box
              w="100%"
              mx="auto"
              px={{ base: "16px", md: "32px", lg: "64px" }}
              pt={{ base: "10px", md: "20px", lg: "16px" }}
              pb={{ base: "8px", md: "8px", lg: "8px" }}
              position="relative"
              overflow="hidden"
            >
              {/* Background GIF - Only in top section */}
              <Box
                position="absolute"
                top="0"
                left="0"
                right="0"
                bottom="0"
                zIndex={0}
                opacity={0.4}
                pointerEvents="none"
              >
                <Image loading="lazy"
                  src="/images/home_wave_gif_1.webp" htmlWidth="800" htmlHeight="600"
                  alt="Background Wave"
                  w="100%"
                  h="100%"
                  objectFit="cover"
                />
              </Box>

              {/* Content with higher z-index */}
              <Box position="relative" zIndex={1}>
                <VStack
                  spacing={{ base: "4px", md: "12px", lg: "12px" }}
                  textAlign="center"
                >
                  {/* Contact Us Text */}
                  <Text
                    fontSize={{ base: "14px", md: "16px", lg: "18px" }}
                    fontWeight="400"
                    color="white"
                  >
                    Contact Us
                  </Text>

                  {/* Main Heading */}
                  <Heading
                    as="h1"
                    fontSize={{ base: "28px", md: "40px", lg: "48px" }}
                    fontWeight="400"
                    lineHeight={{ base: "36px", md: "48px", lg: "56px" }}
                    maxW="1200px"
                    mx="auto"
                  >
                    Request a CCTV Quote, Demo or Consultation
                  </Heading>

                  {/* Description Paragraph */}
                  <Text
                    fontSize={{ base: "14px", md: "16px", lg: "18px" }}
                    fontWeight="400"
                    lineHeight={{ base: "20px", md: "24px", lg: "28px" }}
                    maxW="1000px"
                    mx="auto"
                    textAlign="justify"
                    px={{ base: "16px", md: "32px", lg: "0" }}
                  >
                    We're not just another CCTV brand, we are your intelligent
                    security partner - combining EdgeAI cameras, ArcisGPT
                    summaries, and a STQC-certified Indian VMS. We deliver
                    real-time alerts, secure access and smart surveillance built
                    for homes, offices, businesses and your needs.
                  </Text>

                  {/* Features Heading */}
                  <Heading
                    as="h2"
                    fontSize={{ base: "20px", md: "28px", lg: "32px" }}
                    fontWeight="400"
                    mt={{ base: "16px", md: "24px", lg: "32px" }}
                  >
                    8 Inbuilt Edge AI Features
                  </Heading>

                  {/* Features Grid */}
                  <SimpleGrid
                    columns={{ base: 4, md: 4 }}
                    spacing={{ base: "4px", md: "16px", lg: "16px" }}
                    w="100%"
                    mx="auto"
                    mt={{ base: "8px", md: "12px", lg: "16px" }}
                    mb={{ base: "8px", md: "12px", lg: "32px" }}
                  >
                    {edgeAIFeatures.map((feature, index) => (
                      <VStack key={index}>
                        {/* Icon Box with Dashed Border */}
                        <Center
                          w={{ base: "56px", md: "100px", lg: "120px" }}
                          // h={{ base: "80px", md: "100px", lg: "120px" }}
                          position="relative"
                        // border="2px dashed"
                        // borderColor="#A4FF79"
                        // borderRadius="8px"
                        // bg="transparent"
                        >
                          <Image loading="lazy"
                            src={feature.image}
                            alt={feature.name}
                            w={{ base: "36px", md: "60px", lg: "70px" }}
                            h={{ base: "36px", md: "60px", lg: "70px" }}
                            objectFit="contain"
                          // filter="brightness(0) invert(1)"
                          />
                        </Center>
                        {/* Feature Name */}
                        <Text
                          fontSize={{ base: "12px", md: "14px", lg: "16px" }}
                          fontWeight="400"
                          textAlign="center"
                          color="white"
                        >
                          {feature.name}
                        </Text>
                      </VStack>
                    ))}
                  </SimpleGrid>
                </VStack>
              </Box>
            </Box>

            {/* Contact Form Section */}
            <Box
              w="100%"
              mx="auto"
              px={{ base: "16px", md: "32px", lg: "64px" }}
              py={{ base: "24px", md: "60px", lg: "80px" }}
              bg="#171717"
              position="relative"
              zIndex={1}
            >
              <Box
                as="form"
                onSubmit={handleSubmit}
                mx="auto"
                sx={{
                  "@media (max-width: 768px)": {
                    "& .form-grid": {
                      gridTemplateColumns: "1fr !important",
                    },
                  },
                  "@media (min-width: 769px) and (max-width: 1024px)": {
                    "& .form-grid": {
                      gridTemplateColumns: "repeat(2, 1fr) !important",
                    },
                  },
                  "@media (min-width: 1025px)": {
                    "& .form-grid": {
                      gridTemplateColumns: "repeat(3, 1fr) !important",
                    },
                  },
                }}
              >
                <SimpleGrid
                  className="form-grid"
                  columns={{ base: 1, md: 2, lg: 3 }}
                  spacing={{ base: "16px", md: "20px", lg: "24px" }}
                  mb={{ base: "16px", md: "20px", lg: "24px" }}
                >
                  {/* Row 1 */}
                  <FormControl isRequired>
                    <FormLabel
                      fontSize={{ base: "12px", md: "13px", lg: "14px" }}
                      fontWeight="500"
                      mb="8px"
                      color="white"
                    >
                      Full name
                    </FormLabel>
                    <Input
                      placeholder="Enter your name"
                      name="name"
                      autoComplete="name"
                      value={formData.name}
                      onChange={handleChange}
                      bg="rgba(255,255,255,0.2)"
                      border="none"
                      h={{ base: "44px", md: "48px", lg: "52px" }}
                      color="white"
                      _placeholder={{ color: "white" }}
                      _focus={{
                        border: "1px solid #9678E1",
                        boxShadow: "0 0 0 1px #9678E1",
                      }}
                      fontSize={{ base: "16px", md: "16px", lg: "16px" }}
                      px="16px"
                    />
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel
                      fontSize={{ base: "12px", md: "13px", lg: "14px" }}
                      fontWeight="500"
                      mb="8px"
                      color="white"
                    >
                      Email Address
                    </FormLabel>
                    <Input
                      placeholder="Enter your email"
                      name="email"
                      autoComplete="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      bg="rgba(255,255,255,0.2)"
                      border="none"
                      // borderRadius="8px"
                      h={{ base: "44px", md: "48px", lg: "52px" }}
                      color="white"
                      _placeholder={{ color: "white" }}
                      _focus={{
                        border: "1px solid #9678E1",
                        boxShadow: "0 0 0 1px #9678E1",
                      }}
                      fontSize={{ base: "16px", md: "16px", lg: "16px" }}
                      px="16px"
                    />
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel
                      fontSize={{ base: "12px", md: "13px", lg: "14px" }}
                      fontWeight="500"
                      mb="8px"
                      color="white"
                    >
                      Phone Number
                    </FormLabel>
                    <HStack spacing="8px">
                      <CountrySelector
                        value={formData.countryCode}
                        onChange={(code) =>
                          setFormData((prev) => ({
                            ...prev,
                            countryCode: code,
                          }))
                        }
                      />
                      <Input
                        placeholder="Enter your phone number"
                        name="phone"
                        autoComplete="tel-national"
                        type="tel"
                        value={formData.phone}
                        onChange={handleChange}
                        maxLength={formData.countryCode === "+91" ? 10 : 14}
                        bg="rgba(255,255,255,0.2)"
                        border="none"
                        // borderRadius="8px"
                        h={{ base: "44px", md: "48px", lg: "52px" }}
                        color="white"
                        _placeholder={{ color: "white" }}
                        _focus={{
                          border: "1px solid #9678E1",
                          boxShadow: "0 0 0 1px #9678E1",
                        }}
                        fontSize={{ base: "16px", md: "16px", lg: "16px" }}
                        px="16px"
                        flex="1"
                      />
                    </HStack>
                  </FormControl>
                </SimpleGrid>

                <SimpleGrid
                  className="form-grid"
                  columns={{ base: 1, md: 2, lg: 3 }}
                  spacing={{ base: "16px", md: "20px", lg: "24px" }}
                  mb={{ base: "16px", md: "20px", lg: "24px" }}
                >
                  {/* Row 2 */}
                  <FormControl isRequired>
                    <FormLabel
                      fontSize={{ base: "12px", md: "13px", lg: "14px" }}
                      fontWeight="500"
                      mb="8px"
                      color="white"
                    >
                      Company
                    </FormLabel>
                    <Input
                      placeholder="Enter your company name"
                      name="company"
                      autoComplete="organization"
                      value={formData.company}
                      onChange={handleChange}
                      bg="rgba(255,255,255,0.2)"
                      border="none"
                      // borderRadius="8px"
                      h={{ base: "44px", md: "48px", lg: "52px" }}
                      color="white"
                      _placeholder={{ color: "white" }}
                      _focus={{
                        border: "1px solid #9678E1",
                        boxShadow: "0 0 0 1px #9678E1",
                      }}
                      fontSize={{ base: "16px", md: "16px", lg: "16px" }}
                      px="16px"
                    />
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel
                      fontSize={{ base: "12px", md: "13px", lg: "14px" }}
                      fontWeight="500"
                      mb="8px"
                      color="white"
                    >
                      State
                    </FormLabel>
                    <Input
                      placeholder="Enter your state"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      bg="rgba(255,255,255,0.2)"
                      border="none"
                      // borderRadius="8px"
                      h={{ base: "44px", md: "48px", lg: "52px" }}
                      color="white"
                      _placeholder={{ color: "white" }}
                      _focus={{
                        border: "1px solid #9678E1",
                        boxShadow: "0 0 0 1px #9678E1",
                      }}
                      fontSize={{ base: "16px", md: "16px", lg: "16px" }}
                      px="16px"
                    />
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel
                      fontSize={{ base: "12px", md: "13px", lg: "14px" }}
                      fontWeight="500"
                      mb="8px"
                      color="white"
                    >
                      City
                    </FormLabel>
                    <Input
                      placeholder="Enter your city"
                      name="location2"
                      value={location2}
                      onChange={handleChange}
                      bg="rgba(255,255,255,0.2)"
                      border="none"
                      // borderRadius="8px"
                      h={{ base: "44px", md: "48px", lg: "52px" }}
                      color="white"
                      _placeholder={{ color: "white" }}
                      _focus={{
                        border: "1px solid #9678E1",
                        boxShadow: "0 0 0 1px #9678E1",
                      }}
                      fontSize={{ base: "16px", md: "16px", lg: "16px" }}
                      px="16px"
                    />
                  </FormControl>
                </SimpleGrid>

                <SimpleGrid
                  className="form-grid"
                  columns={{ base: 1, md: 2, lg: 3 }}
                  spacing={{ base: "16px", md: "20px", lg: "24px" }}
                  mb={{ base: "16px", md: "20px", lg: "24px" }}
                >
                  {/* Row 3 */}
                  <FormControl isRequired>
                    <FormLabel
                      fontSize={{ base: "12px", md: "13px", lg: "14px" }}
                      fontWeight="500"
                      mb="8px"
                      color="white"
                    >
                      I want camera for
                    </FormLabel>
                    <Select
                      placeholder="Select option"
                      name="camerasFor"
                      value={formData.camerasFor}
                      onChange={handleChange}
                      bg="rgba(255,255,255,0.2)"
                      border="none"
                      // borderRadius="8px"
                      h={{ base: "44px", md: "48px", lg: "52px" }}
                      color="white"
                      _placeholder={{ color: "white" }}
                      _focus={{
                        border: "1px solid #9678E1",
                        boxShadow: "0 0 0 1px #9678E1",
                      }}
                      fontSize={{ base: "16px", md: "16px", lg: "16px" }}
                    // px="16px"
                    >
                      <option
                        value="Office"
                        style={{ background: "black", color: "white" }}
                      >
                        Office
                      </option>
                      <option
                        value="Factory"
                        style={{ background: "black", color: "white" }}
                      >
                        Factory
                      </option>
                      <option
                        value="Home"
                        style={{ background: "black", color: "white" }}
                      >
                        Home
                      </option>
                      <option
                        value="Other"
                        style={{ background: "black", color: "white" }}
                      >
                        Other
                      </option>
                    </Select>
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel
                      fontSize={{ base: "12px", md: "13px", lg: "14px" }}
                      fontWeight="500"
                      mb="8px"
                      color="white"
                    >
                      Who you are
                    </FormLabel>
                    <Select
                      placeholder="Select option"
                      name="customerType"
                      value={formData.customerType}
                      onChange={handleChange}
                      bg="rgba(255,255,255,0.2)"
                      border="none"
                      // borderRadius="8px"
                      h={{ base: "44px", md: "48px", lg: "52px" }}
                      color="white"
                      _placeholder={{ color: "white" }}
                      _focus={{
                        border: "1px solid #9678E1",
                        boxShadow: "0 0 0 1px #9678E1",
                      }}
                      fontSize={{ base: "16px", md: "16px", lg: "16px" }}
                    // px="16px"
                    >
                      <option
                        value="Government"
                        style={{ background: "black", color: "white" }}
                      >
                        Government
                      </option>
                      <option
                        value="Stockist"
                        style={{ background: "black", color: "white" }}
                      >
                        Stockist
                      </option>
                      <option
                        value="Distributor"
                        style={{ background: "black", color: "white" }}
                      >
                        Distributor
                      </option>
                      <option
                        value="Dealer"
                        style={{ background: "black", color: "white" }}
                      >
                        Dealer
                      </option>
                      <option
                        value="Customer"
                        style={{ background: "black", color: "white" }}
                      >
                        Customer
                      </option>
                      <option
                        value="New Customer"
                        style={{ background: "black", color: "white" }}
                      >
                        New Customer
                      </option>
                      <option
                        value="End User"
                        style={{ background: "black", color: "white" }}
                      >
                        End User
                      </option>
                      <option
                        value="System Integrator"
                        style={{ background: "black", color: "white" }}
                      >
                        System Integrator
                      </option>
                      <option
                        value="Other"
                        style={{ background: "black", color: "white" }}
                      >
                        Other
                      </option>
                    </Select>
                  </FormControl>

                  <FormControl>
                    <FormLabel
                      fontSize={{ base: "12px", md: "13px", lg: "14px" }}
                      fontWeight="500"
                      mb="8px"
                      color="white"
                    >
                      No. of camera required
                    </FormLabel>
                    <Input
                      placeholder="Eg. 50"
                      name="customerQuantity"
                      type="number"
                      min={1}
                      value={formData.customerQuantity}
                      onChange={handleChange}
                      bg="rgba(255,255,255,0.2)"
                      border="none"
                      // borderRadius="8px"
                      h={{ base: "44px", md: "48px", lg: "52px" }}
                      color="white"
                      _placeholder={{ color: "white" }}
                      _focus={{
                        border: "1px solid #9678E1",
                        boxShadow: "0 0 0 1px #9678E1",
                      }}
                      fontSize={{ base: "16px", md: "16px", lg: "16px" }}
                      px="16px"
                    />
                  </FormControl>
                </SimpleGrid>

                {/* Row 4 - Message and Checkbox */}
                <Box
                  mb={{ base: "16px", md: "20px", lg: "24px" }}
                  sx={{
                    "@media (min-width: 1025px)": {
                      display: "grid",
                      gridTemplateColumns: "2fr 1fr",
                      gap: "24px",
                    },
                  }}
                >
                  <FormControl>
                    <FormLabel
                      fontSize={{ base: "12px", md: "13px", lg: "14px" }}
                      fontWeight="500"
                      mb="8px"
                      color="white"
                    >
                      Your Message
                    </FormLabel>
                    <Textarea
                      placeholder="Enter your message here"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      bg="rgba(255,255,255,0.2)"
                      border="none"
                      // borderRadius="8px"
                      minH={{ base: "120px", md: "140px", lg: "160px" }}
                      color="white"
                      _placeholder={{ color: "white" }}
                      _focus={{
                        border: "1px solid #9678E1",
                        boxShadow: "0 0 0 1px #9678E1",
                      }}
                      fontSize={{ base: "16px", md: "16px", lg: "16px" }}
                      px="16px"
                      py="12px"
                    // resize="vertical"
                    />
                  </FormControl>

                  <Box
                    display="flex"
                    flexDirection="column"
                    justifyContent="flex-start"
                    sx={{
                      "@media (max-width: 1024px)": {
                        marginTop: "16px",
                      },
                    }}
                  >
                    <FormControl mb={{ base: "16px", md: "20px", lg: "24px" }}>
                      <Checkbox
                        name="updates"
                        isChecked={formData.updates}
                        onChange={handleChange}
                        colorScheme="purple"
                        fontSize={{ base: "12px", md: "13px", lg: "14px" }}
                        color="white"
                      >
                        Please send me ArcisAI updates and offers.
                      </Checkbox>
                    </FormControl>

                    <Box w="100%">
                      <CustomButton
                        width="100%"
                        height={{ base: "44px", md: "48px", lg: "52px" }}
                        bgColor="rgba(255,255,255,0.2)"
                        hoverBgColor="#3A3A3A"
                        borderColor="white"
                        hoverBorderColor="#A4FF79"
                        textColor="white"
                        hoverTextColor="#A4FF79"
                        fontSize={{ base: "16px", md: "16px", lg: "16px" }}
                        fontWeight="500"
                        showGlow={false}
                        as="button"
                        type="submit"
                        disabled={isLoading}
                        sx={{
                          opacity: isLoading ? 0.6 : 1,
                          cursor: isLoading ? "not-allowed" : "pointer",
                        }}
                      >
                        {isLoading ? "Sending..." : "Send message"}
                      </CustomButton>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>

            {/* OurClient Component */}
            <OurClient />
          </Box>
        </Box>
      </PageContentWrapper>
    </>
  );
};

export default ContactSection;
