import sections from '../../lib/sections.json';
import Nav from '../../components/Nav';
import Footer from '../../components/Footer';
import Section from '../../components/Section';
import ReviewWall from '../../components/ReviewWall';
import BookBar from '../../components/BookBar';
import { VAGARO_URL } from '../../lib/site.mjs';
import { pageMetadata } from '../../lib/page-meta.mjs';
import { beautySalonJsonLd } from '../../lib/local-business.mjs';
import { jsonLdString } from '../../lib/blog-schema.mjs';
import { websiteJsonLd } from '../../lib/seo-schema.mjs';

export const metadata = pageMetadata('home');

export default function Home() {
  return (
    <>
      <Nav />
      <Section version="v4" html={sections.hero + sections.trust} />
      <Section version="v3" html={sections.features} />
      <Section version="v2" html={sections.services} />
      <ReviewWall />
      <Section version="v4" html={sections.about + sections.book + sections.gallery} />
      <Footer />
      <BookBar href={VAGARO_URL} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(beautySalonJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(websiteJsonLd()) }} />
    </>
  );
}
