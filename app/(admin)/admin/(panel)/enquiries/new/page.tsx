import type { Metadata } from "next";
import { ActionForm } from "@/components/admin/ActionForm";
import { Text } from "@/components/admin/parts";
import { needs } from "@/lib/enquiry";
import { requireOwner } from "@/lib/server/owner";
import { knownSources } from "@/lib/source";
import { addEnquiryAction } from "../../../actions";

export const metadata: Metadata = { title: "Add an enquiry" };

export default async function NewEnquiry() {
  await requireOwner();
  return (
    <div className="max-w-[38rem]">
      <h1>Add an enquiry</h1>
      <p className="mt-3">For people who phoned, or wrote to you elsewhere.</p>
      <ActionForm action={addEnquiryAction} submit="Add" className="mt-7 space-y-5">
        <Text name="name" label="Name" autoComplete="off" />
        <Text name="phone" label="Phone" type="tel" autoComplete="off" />
        <Text name="business" label="Business name" autoComplete="off" />
        <Text name="email" label="Email (optional)" type="email" autoComplete="off" />
        <div className="field">
          <label htmlFor="need">What they need</label>
          <select id="need" name="need" defaultValue={needs[0]}>
            {needs.map((need) => (
              <option key={need}>{need}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="source">How they found you</label>
          <select id="source" name="source" defaultValue="call">
            {knownSources.map((source) => (
              <option key={source}>{source}</option>
            ))}
          </select>
        </div>
        <Text name="message" label="What they said (optional)" area={4} />
      </ActionForm>
    </div>
  );
}
