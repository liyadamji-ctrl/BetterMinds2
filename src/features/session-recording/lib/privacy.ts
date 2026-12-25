import type { eventWithTime, recordOptions } from "rrweb";

/**
 * Keeps personal data out of session recordings, before anything is sent.
 *
 * Hidden by default: every piece of text inside a page's <main> (names,
 * resumes, cover letters, applicants, AI feedback) is recorded as asterisks,
 * and so is everything typed or picked in a form. Only elements marked with
 * RECORD_TEXT stay readable, so a new page is private unless someone opts it
 * in. Clicks, scrolling, layout and page addresses are still recorded.
 *
 * Only put RECORD_TEXT on fixed interface wording, never on anything that can
 * show a person's own content.
 */
export const RECORD_TEXT = { "data-record-text": "" } as const;

const mask = (text: string) => text.replace(/\S/g, "*");

export const privacyOptions: recordOptions<eventWithTime> = {
  maskAllInputs: true,
  maskTextSelector: "main",
  maskTextFn: (text, element) =>
    element?.closest("[data-record-text]") ? text : mask(text),
  // Replaced by an empty box: applicants' resumes are shown in an iframe, and a
  // file input's value is the name of the file.
  blockSelector: "iframe, input[type='file']",
};

function stripQuery(href: string): string {
  return href.split(/[?#]/)[0];
}

function cleanAttributes(attributes: Record<string, unknown>) {
  if (typeof attributes.href === "string") attributes.href = stripQuery(attributes.href);
}

type AnyNode = { tagName?: string; attributes?: Record<string, unknown>; childNodes?: AnyNode[] };

function cleanNode(node: AnyNode) {
  if (node.tagName === "a" && node.attributes) cleanAttributes(node.attributes);
  node.childNodes?.forEach(cleanNode);
}

/**
 * Removes the part after "?" from page addresses and links. It can hold search
 * words, or skills read from a resume (the job site links on Internships).
 */
export function stripPersonalUrls(event: eventWithTime): eventWithTime {
  const data = event.data as {
    href?: string;
    node?: AnyNode;
    adds?: { node: AnyNode }[];
    attributes?: { attributes: Record<string, unknown> }[];
  };
  if (!data) return event;
  if (typeof data.href === "string") data.href = stripQuery(data.href);
  if (data.node) cleanNode(data.node);
  if (Array.isArray(data.adds)) data.adds.forEach((add) => cleanNode(add.node));
  if (Array.isArray(data.attributes)) data.attributes.forEach((a) => cleanAttributes(a.attributes));
  return event;
}
