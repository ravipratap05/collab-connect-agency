import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Hero } from "@/components/site/Hero";
import { About } from "@/components/site/About";
import { Services } from "@/components/site/Services";
import { Pricing } from "@/components/site/Pricing";
import { WhyUs } from "@/components/site/WhyUs";
import { Portfolio } from "@/components/site/Portfolio";
import { Testimonials } from "@/components/site/Testimonials";
import { Faq } from "@/components/site/Faq";
import { Contact } from "@/components/site/Contact";
import { Footer } from "@/components/site/Footer";
import { Whatsapp } from "@/components/site/Whatsapp";


const title =
  "CollabConnect | Digital Marketing & Social Media Agency India";



const description =
  "CollabConnect is a digital marketing and social media agency in India helping startups, small businesses, coaches, restaurants and global brands grow through social media management, video editing, graphic design, UGC and influencer marketing, providing help to get paid and barter collaborations across the world and also in india.";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title,
      },

      {
        name: "description",
        content: description,
      },

      {
        name: "keywords",
        content:
          "CollabConnect, digital marketing agency India, social media marketing agency India, social media management agency, digital marketing for small businesses, social media management for startups, marketing agency for coaches, restaurant social media marketing, video editing agency India, graphic design agency India, UGC agency India, influencer marketing agency India, outsourced social media management, international digital marketing agency, influencer marketing agency, influencer marketing India, social media management, social media marketing, SMM, social media agency, brand collaboration, creator collaboration, UGC creators, Instagram influencers, paid collaboration, barter collaboration, brand deals, PR campaigns, social media campaigns, content strategy, Instagram management, creator growth, follower growth, reel growth, nano influencers, micro influencers",
      },

      {
        name: "robots",
        content:
          "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },

      {
        name: "author",
        content: "CollabConnect",
      },

      {
        name: "language",
        content: "English",
      },

      {
        name: "geo.region",
        content: "IN",
      },

      {
        name: "theme-color",
        content: "#FDFBF6",
      },

      // Open Graph
      {
        property: "og:title",
        content: title,
      },

      {
        property: "og:description",
        content:
          "Connect brands with creators for influencer marketing, UGC content, paid collaborations, social media management and impactful brand campaigns.",
      },

      {
        property: "og:type",
        content: "website",
      },

      {
        property: "og:url",
        content: "https://www.collabconnect.co.in/",
      },

      {
        property: "og:site_name",
        content: "CollabConnect",
      },

      {
        property: "og:image",
        content: "https://www.collabconnect.co.in/og-image.jpg",
      },

      {
        property: "og:image:width",
        content: "1200",
      },

      {
        property: "og:image:height",
        content: "630",
      },

      {
        property: "og:image:alt",
        content:
          "CollabConnect - Influencer Marketing and Social Media Management Agency",
      },

      // Twitter / X
      {
        name: "twitter:card",
        content: "summary_large_image",
      },

      {
        name: "twitter:title",
        content: title,
      },

      {
        name: "twitter:description",
        content:
          "India's influencer marketing and social media management agency connecting brands with creators.",
      },

      {
        name: "twitter:image",
        content: "https://www.collabconnect.co.in/og-image.jpg",
      },

      {
        name: "twitter:url",
        content: "https://www.collabconnect.co.in/",
      },

      {
        name: "msapplication-TileColor",
        content: "#FDFBF6",
      },
    ],

    links: [
      {
        rel: "canonical",
        href: "https://www.collabconnect.co.in/",
      },

      {
        rel: "icon",
        type: "image/jpeg",
        sizes: "512x512",
        href: "/favicon.jpg",
      },

      {
        rel: "apple-touch-icon",
        sizes: "512x512",
        href: "/favicon.jpg",
      },
    ],

    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ProfessionalService",

          name: "CollabConnect",

          description,

          url: "https://www.collabconnect.co.in/",

          logo: "https://www.collabconnect.co.in/logo.jpg",

          image: "https://www.collabconnect.co.in/og-image.jpg",

          email: "work.collabconnect@gmail.com",

          areaServed: {
            "@type": "Country",
            name: "India",
          },
          {

    "@type": "Place",

    name: "Worldwide",

  },

          
serviceType: [
  "Digital Marketing",
  "Social Media Management",
  "Social Media Marketing",
  "Instagram Marketing",
  "Video Editing",
  "Graphic Design",
  "UGC Content Creation",
  "Influencer Marketing",
  "Content Strategy",
  "Brand Campaign Management",
  "Social Media Management for Small Businesses",
  "Facebook Management",
  "Facebook Ads",
  "Facebook Marketing",
  "Instagram Growth",
  "Lead Generation by Content",
  "Customer Conversion",
  "Brand Management",
],


          sameAs: [
            "https://www.instagram.com/_collab.connect",
            "https://www.threads.net/@veer.collabs",
          ],
        }),
      },

      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",

          name: "CollabConnect",

          url: "https://www.collabconnect.co.in/",
        }),
      },
    ],
  }),

  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen">
      <Nav />

      <main>
        <Hero />
        <About />
        <Services />
        <WhyUs />
        <Portfolio />
        <Pricing />
        <Testimonials />
        <Faq />
        <Contact />
      </main>

      <Footer />
      <Whatsapp />
       
    </div>
  );
}
