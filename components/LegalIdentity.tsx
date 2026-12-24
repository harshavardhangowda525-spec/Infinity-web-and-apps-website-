import { confirmed, facts } from "@/content/facts";

/** The registered name and address once confirmed; until then, who runs the business and where. */
export function LegalIdentity() {
  const registered = confirmed(facts.legalIdentity);
  const gst = confirmed(facts.gst);
  return (
    <>
      <p>
        {facts.companyName.value}, run by {facts.founder.value} in {facts.city.value}, India.
      </p>
      {registered && <p className="whitespace-pre-line">{registered}</p>}
      {gst && <p className="whitespace-pre-line">{gst}</p>}
      {!registered && process.env.NODE_ENV === "development" && <p className="pending">Waiting for you: {facts.legalIdentity.label}</p>}
    </>
  );
}
