type WordNode = {
  type: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  content?: WordNode[];
};

export function contentSnapshot(document: WordNode): string {
  function clean(node: WordNode): WordNode {
    const result: WordNode = { ...node };
    if (node.marks) {
      const marks = node.marks.filter((mark) => mark.type !== 'commentMark');
      if (marks.length) result.marks = marks;
      else delete result.marks;
    }
    if (node.content) {
      result.content = [];
      for (const child of node.content) {
        if (['commentRangeStart', 'commentRangeEnd', 'commentReference'].includes(child.type))
          continue;
        const next = clean(child);
        const previous = result.content.at(-1);
        if (
          next.type === 'text' &&
          previous?.type === 'text' &&
          JSON.stringify(previous.marks) === JSON.stringify(next.marks) &&
          JSON.stringify(previous.attrs) === JSON.stringify(next.attrs)
        ) {
          previous.text = (previous.text ?? '') + (next.text ?? '');
        } else result.content.push(next);
      }
    }
    return result;
  }
  return JSON.stringify(clean(document));
}
