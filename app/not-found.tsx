import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "./components/Closing";
import { ArrowRight, PhoneIcon } from "./components/Icons";
import Nav from "./components/Nav";
import PageHeader from "./components/PageHeader";
import { site } from "./lib/site";

export const metadata: Metadata = {
  title: `Page not found | ${site.fullName}`,
  robots: { index: false, follow: true },
};

/** Any address the site doesn't have: the same header and footer, and the way back to the homes. */
export default function NotFound() {
  return (
    <>
      <Nav />
      <main id="main">
        <PageHeader
          eyebrow="Page not found"
          title="That page isn’t here"
          lead="It may have moved, or the link may be old. Every home we sell is still one tap away."
        >
          <div className="flex flex-wrap gap-3">
            <Link href="/homes" className="btn btn-red group px-6 py-3">
              See all homes
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="/" className="btn btn-ghost-white px-6 py-3">
              Home page
            </Link>
            <a href={site.phoneHref} className="btn btn-ghost-white px-6 py-3">
              <PhoneIcon className="h-4 w-4" />
              {site.phone}
            </a>
          </div>
        </PageHeader>
      </main>
      <Footer />
    </>
  );
}
