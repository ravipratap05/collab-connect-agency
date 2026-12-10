
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

const SITE_URL = "https://www.collabconnect.co.in";
const BRAND_LOGO = `${SITE_URL}/collabconnect-navbar-icon.png`;

const SITE_TITLE =
  "CollabConnect | Digital Marketing & Social Media Agency India";

const SITE_DESCRIPTION =
  "CollabConnect is a digital marketing and social media agency in India helping startups, small businesses, coaches, restaurants and global brands grow through social media management, video editing, graphic design, UGC and influencer marketing. Serving businesses in India and worldwide.";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          Page not found
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  console.error(error);
  const router = useRouter();

  useEffect(() => {
    reportLovableError(error, {
      boundary: "tanstack_root_error_component",
    });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>

          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },

      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },

      {
        title: SITE_TITLE,
      },

      {
        name: "description",
        content: SITE_DESCRIPTION,
      },

      {
        name: "author",
        content: "CollabConnect",
      },

      {
        name: "robots",
        content:
          "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },

      {
        name: "theme-color",
        content: "#FDFBF6",
      },

      {
        name: "application-name",
        content: "CollabConnect",
      },

      // Open Graph
      {
        property: "og:site_name",
        content: "CollabConnect",
      },

      {
        property: "og:type",
        content: "website",
      },

      {
        property: "og:title",
        content: SITE_TITLE,
      },

      {
        property: "og:description",
        content: SITE_DESCRIPTION,
      },

      {
        property: "og:url",
        content: `${SITE_URL}/`,
      },

      {
        property: "og:image",
        content: `${SITE_URL}/og-image.jpg`,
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
          "CollabConnect - Digital Marketing and Social Media Management Agency",
      },

      // Twitter / X
      {
        name: "twitter:card",
        content: "summary_large_image",
      },

      {
        name: "twitter:title",
        content: SITE_TITLE,
      },

      {
        name: "twitter:description",
        content: SITE_DESCRIPTION,
      },

      {
        name: "twitter:image",
        content: `${SITE_URL}/og-image.jpg`,
      },

      {
        name: "twitter:url",
        content: `${SITE_URL}/`,
      },

      {
        name: "msapplication-TileColor",
        content: "#FDFBF6",
      },
    ],

    links: [
      {
        rel: "canonical",
        href: `${SITE_URL}/`,
      },

      // Favicon
      {
        rel: "icon",
        href: BRAND_LOGO,
        type: "image/png",
      },

      {
        rel: "shortcut icon",
        href: BRAND_LOGO,
        type: "image/png",
      },

      // Apple Touch Icon
      {
        rel: "apple-touch-icon",
        href: BRAND_LOGO,
      },

      {
        rel: "stylesheet",
        href: appCss,
      },

      {
        rel: "preconnect",
        href: "https://fonts.googleapis.com",
      },

      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },

      {
        rel: "stylesheet",
        href:
          "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300..700;1,300..700&family=Jost:wght@300;400;500;600&display=swap",
      },
    ],
  }),

  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <HeadContent />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "Organization",
                name: "CollabConnect",
                url: `${SITE_URL}/`,
                logo: BRAND_LOGO,

                description: SITE_DESCRIPTION,

                areaServed: [
                  {
                    "@type": "Country",
                    name: "India",
                  },
                  {
                    "@type": "Place",
                    name: "Worldwide",
                  },
                ],

                knowsAbout: [
                  "Digital Marketing",
                  "Social Media Management",
                  "Social Media Marketing",
                  "Video Editing",
                  "Graphic Design",
                  "UGC Content Creation",
                  "Influencer Marketing",
                  "Content Strategy",
                  "Brand Campaign Management",
                  "Instagram Marketing",
                  "Facebook Marketing",
                  "Lead Generation",
                ],

                sameAs: [
                  "https://www.instagram.com/_collab.connect",
                  "https://www.threads.net/@veer.collabs",
                ],
              },

              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                name: "CollabConnect",
                alternateName: "Collab Connect Agency",
                url: `${SITE_URL}/`,
                inLanguage: "en-IN",
              },
            ]),
          }}
        />
      </head>

      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}
