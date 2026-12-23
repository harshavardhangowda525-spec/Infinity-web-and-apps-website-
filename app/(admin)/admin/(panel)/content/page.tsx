import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ActionForm } from "@/components/admin/ActionForm";
import { Nothing, Text } from "@/components/admin/parts";
import { facts } from "@/content/facts";
import type { faqs, projects, testimonials } from "@/db/schema";
import { listContent, readSettings, type ContentKind } from "@/lib/server/admin";
import { publicContent } from "@/lib/server/content";
import { deleteContentAction, saveFaqAction, saveProjectAction, saveSettingsAction, saveTestimonialAction } from "../../actions";

export const metadata: Metadata = { title: "Content" };

export default async function Content() {
  const [saved, all, live] = await Promise.all([readSettings(), listContent(), publicContent()]);
  const proposed = facts.websiteIncludes.value?.join("\n") ?? "";
  return (
    <>
      <h1>Content</h1>
      <p className="mt-3">What you save here is on the site for the next visitor.</p>

      <section className="admin-section max-w-[44rem]">
        <h2>Contact and prices</h2>
        <ActionForm action={saveSettingsAction} submit="Save" className="space-y-5">
          <Text name="whatsapp" label="WhatsApp number" type="tel" value={saved.whatsapp ?? live.whatsapp} hint="Every “Email us” button becomes “Message on WhatsApp”. Empty it to go back to email." />
          <Text name="phone" label="Phone number" type="tel" value={saved.phone ?? live.phone} hint="Shown at the foot of every page." />
          <Text name="websitePrice" label="Price of a standard website, in rupees" inputMode="numeric" value={saved.websitePrice ?? live.websitePrice.replace(/\D/g, "")} />
          <Text
            name="websiteIncludes"
            label="What that price includes, one line each"
            area={7}
            value={(saved.websiteIncludes ?? live.websiteIncludes ?? []).join("\n")}
            hint="Hidden from the site while it is empty."
          />
          {!saved.websiteIncludes?.length && proposed && (
            <details className="disclosure">
              <summary>Show the list proposed in the brief</summary>
              <p className="whitespace-pre-line pb-2">{proposed}</p>
            </details>
          )}
          <Text name="otherPrices" label="Shops, apps and dashboards" area={2} value={saved.otherPrices ?? live.otherPrices} hint="Empty shows “Fixed quote after one call.”" />
        </ActionForm>
      </section>

      <Group
        title="Questions"
        kind="faqs"
        items={all.faqs}
        name={(faq) => `${faq.page === "home" ? "Home page" : "Pricing page"}: ${faq.question}`}
        form={(faq) => <FaqForm faq={faq} />}
        add="Add a question"
      />
      <Group
        title="Projects"
        kind="projects"
        items={all.projects}
        name={(project) => project.clientName}
        form={(project) => <ProjectForm project={project} />}
        add="Add a project"
        empty="The Work section appears on the site with your first published project."
      />
      <Group
        title="Testimonials"
        kind="testimonials"
        items={all.testimonials}
        name={(t) => `${t.person}, ${t.business}`}
        form={(t) => <TestimonialForm testimonial={t} />}
        add="Add a testimonial"
        empty="Only real words from real clients, with their permission."
      />
    </>
  );
}

function Group<T extends { id: string; published: boolean }>({ title, kind, items, name, form, add, empty }: { title: string; kind: ContentKind; items: T[]; name: (item: T) => string; form: (item?: T) => ReactNode; add: string; empty?: string }) {
  return (
    <section className="admin-section max-w-[44rem]">
      <h2>{title}</h2>
      {items.length > 0 ? (
        <ul className="admin-list">
          {items.map((item) => (
            <li key={item.id}>
              <details className="disclosure">
                <summary className="justify-between gap-4">
                  <span>{name(item)}</span>
                  <span className="shrink-0 font-normal">{item.published ? "On the site" : "Hidden"}</span>
                </summary>
                <div className="space-y-3 pb-3 pt-4">
                  {form(item)}
                  <div className="danger">
                    <ActionForm action={deleteContentAction.bind(null, kind, item.id)} submit="Delete" quiet confirm={`Delete “${name(item)}”? This cannot be undone.`} />
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      ) : (
        empty && <Nothing>{empty}</Nothing>
      )}
      <details className="disclosure mt-3">
        <summary>{add}</summary>
        <div className="pt-4">{form()}</div>
      </details>
    </section>
  );
}

const Publish = ({ on }: { on?: boolean }) => (
  <label className="tick">
    <input type="checkbox" name="published" defaultChecked={on} />
    Show on the site
  </label>
);
const Permission = ({ id, value }: { id: string; value?: string }) => (
  <Text name="permissionNote" id={`permission-${id}`} label="Permission" value={value} hint="Who agreed, how and when. Nothing can be shown without this." />
);

function FaqForm({ faq }: { faq?: typeof faqs.$inferSelect }) {
  const id = faq?.id ?? "new-faq";
  return (
    <ActionForm action={saveFaqAction.bind(null, faq?.id ?? null)} submit="Save question" className="space-y-4" resetAfter={!faq}>
      <Text name="question" id={`question-${id}`} label="Question" value={faq?.question} />
      <Text name="answer" id={`answer-${id}`} label="Answer" area={4} value={faq?.answer} hint="Write {price} where the website price belongs." />
      <div className="grid grid-cols-2 gap-4">
        <div className="field">
          <label htmlFor={`page-${id}`}>Page</label>
          <select id={`page-${id}`} name="page" defaultValue={faq?.page ?? "home"}>
            <option value="home">Home page</option>
            <option value="pricing">Pricing page</option>
          </select>
        </div>
        <Text name="sortOrder" id={`order-${id}`} label="Place in the list" inputMode="numeric" value={faq?.sortOrder ?? 100} />
      </div>
      <Publish on={faq?.published} />
    </ActionForm>
  );
}

function ProjectForm({ project: p }: { project?: typeof projects.$inferSelect }) {
  const id = p?.id ?? "new-project";
  return (
    <ActionForm action={saveProjectAction.bind(null, p?.id ?? null)} submit="Save project" className="space-y-4" resetAfter={!p}>
      <Text name="clientName" id={`client-${id}`} label="Client" value={p?.clientName} />
      <Text name="slug" id={`slug-${id}`} label="Short name for the address" value={p?.slug} hint="Small letters and dashes, like rose-dental" autoCapitalize="none" />
      <Text name="summary" id={`summary-${id}`} label="What was built" area={3} value={p?.summary} hint="Results only if the client gave you the numbers." />
      <Text name="liveUrl" id={`url-${id}`} label="Address of the live site" value={p?.liveUrl} inputMode="url" autoCapitalize="none" />
      <Text name="cover" id={`cover-${id}`} label="Picture (optional)" value={p?.cover} hint="A file in the project's public folder, like /work/rose-dental.webp" autoCapitalize="none" />
      <details className="disclosure">
        <summary>More details (optional)</summary>
        <div className="space-y-4 pt-3">
          <Text name="title" id={`title-${id}`} label="Title" value={p?.title} />
          <Text name="body" id={`body-${id}`} label="The story" area={6} value={p?.body} />
          <Text name="services" id={`services-${id}`} label="Services" value={p?.services} />
          <Text name="year" id={`year-${id}`} label="Year" inputMode="numeric" value={p?.year} />
          <Text name="filmPath" id={`film-${id}`} label="Film folder" value={p?.filmPath} autoCapitalize="none" />
          <Text name="sortOrder" id={`order-${id}`} label="Place in the list" inputMode="numeric" value={p?.sortOrder ?? 0} />
        </div>
      </details>
      <Permission id={id} value={p?.permissionNote} />
      <Publish on={p?.published} />
    </ActionForm>
  );
}

function TestimonialForm({ testimonial: t }: { testimonial?: typeof testimonials.$inferSelect }) {
  const id = t?.id ?? "new-testimonial";
  return (
    <ActionForm action={saveTestimonialAction.bind(null, t?.id ?? null)} submit="Save testimonial" className="space-y-4" resetAfter={!t}>
      <Text name="quote" id={`quote-${id}`} label="Their words" area={3} value={t?.quote} />
      <Text name="person" id={`person-${id}`} label="Name" value={t?.person} />
      <Text name="business" id={`business-${id}`} label="Business" value={t?.business} />
      <Permission id={id} value={t?.permissionNote} />
      <Publish on={t?.published} />
    </ActionForm>
  );
}
