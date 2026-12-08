export type SectionInput = {
  title: string;
  body: string;
  level: 1 | 2;
  placement: 'cursor' | 'end';
};

export function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!,
  );
}

export function sectionHtml(input: SectionInput) {
  if (
    !input.title.trim() ||
    input.title.length > 160 ||
    input.body.length > 12000 ||
    ![1, 2].includes(input.level)
  )
    throw new Error('Enter a section title and choose a heading level.');
  const paragraphs = input.body
    .replace(/\r\n?/g, '\n')
    .split(/\n/)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('');
  return `<h${input.level}>${escapeHtml(input.title.trim())}</h${input.level}>${paragraphs || '<p></p>'}`;
}

export const SAMPLE_HTML = `
<p><strong>DOCUMENT DRAFTING / SAMPLE DOCUMENT</strong></p>
<p style="text-align: center; font-family: 'Times New Roman'; font-size: 16pt"><strong>SERVICES AGREEMENT</strong></p>
<p>This sample agreement is a place to try your drafting workflow. Select a clause, use Add section below in the floating toolbar, and download the edited Word document.</p>
<p><strong>Prepared for:</strong> Example Client<br><strong>Prepared by:</strong> Example Studio<br><strong>Effective date:</strong> 10 September 2026</p>
<h2>Scope of work</h2>
<p>The studio will design and develop a website based on the scope agreed with the client. The work includes a discovery session, design concepts, development, and a handover.</p>
<p>Changes to the agreed scope will be discussed and confirmed in writing before additional work begins.</p>
<h2>Delivery and review</h2>
<p>The studio will share completed milestones for review. The client will provide consolidated feedback within five business days.</p>
<table><tr><th>Milestone</th><th>Deliverable</th><th>Timing</th></tr><tr><td>Discovery</td><td>Scope and requirements</td><td>Week 1</td></tr><tr><td>Design</td><td>Approved page designs</td><td>Week 2</td></tr><tr><td>Handover</td><td>Website and documentation</td><td>Week 4</td></tr></table>
<h2>Payment</h2>
<p>The client will pay according to the agreed milestones. Invoices are payable within 30 days of receipt.</p>
<p>Questions about an invoice should be raised in writing before the payment due date. Both parties will work together to resolve any discrepancy.</p>
<h2>Acceptance</h2>
<p>Client name: ____________________</p>
<p>Signature: ____________________     Date: ____________________</p>
<p><em>Sample text for testing the editor.</em></p>`;
