import Nav from '../Nav';
import Footer from '../Footer';

/** The frame every booking and policy page sits in. A preview says out loud that nothing on it is real. */
export default function BookingPage({ title, lead = null, test = false, children }) {
  return (
    <>
      <Nav />
      <main className="version v4 bk-page">
        {test ? <p className="bk-test">This is a preview. Nothing you book here is real, and nobody gets a text.</p> : null}
        <h1>{title}</h1>
        {lead ? <p className="bk-lead">{lead}</p> : null}
        {children}
      </main>
      <Footer />
    </>
  );
}
