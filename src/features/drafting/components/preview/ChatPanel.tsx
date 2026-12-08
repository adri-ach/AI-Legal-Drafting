import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button, cn } from '@business-control-ui/ui';
import sparklesBrandIcon from '../../assets/editor-rail/sparkles-brand.svg';
import errorCircleIcon from '../../assets/error-circle.svg';
import forumIcon from '../../assets/forum.svg';
import config from '@/lib/config';
import { usePreviewCopy } from '../../preview-i18n';
import type { Conversation } from './assistant';

export const MAX_CHAT_CONVERSATIONS = 4;

interface ChatPanelProps {
  conversation: Conversation | undefined;
  pending: boolean;
  onSend: (text: string) => void;
  onApplyProposal: (conversationId: string, messageId: string) => void;
}

/**
 * AI Assistant card (Figma "AI Assistant Panel"): one Ask thread about the document.
 * Empty, it offers the suggested actions; the composer sits in its own rounded box.
 */
export function ChatPanel({ conversation, pending, onSend, onApplyProposal }: ChatPanelProps) {
  const { copy } = usePreviewCopy();
  const [text, setText] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  const messages = conversation?.messages ?? [];
  const used = messages.filter((m) => m.role === 'user').length;
  const limitReached = used >= MAX_CHAT_CONVERSATIONS;

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages.length, pending]);

  const send = (value: string) => {
    if (!value.trim() || pending || limitReached) return;
    onSend(value.trim());
    setText('');
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={listRef}
        className="flex min-h-0 flex-1 flex-col justify-end gap-3 overflow-y-auto px-4 py-5"
      >
        {messages.length === 0 && !pending && (
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
              <img src={sparklesBrandIcon} alt="" width={32} height={32} />
              <p className="text-sm leading-6 text-neutral-600">{copy.startChat}</p>
            </div>
            <div className="flex flex-col gap-3">
              <span className="text-xs text-neutral-500">{copy.suggestedActions}</span>
              <div className="flex flex-wrap gap-2">
                {copy.askStarters.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => send(starter)}
                    className="border-border-default rounded-full border px-3 py-1.5 text-xs text-neutral-800 hover:bg-neutral-50"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              'max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm leading-6',
              message.role === 'user'
                ? 'bg-brand-700 self-end text-white'
                : 'self-start bg-neutral-100 text-neutral-800',
            )}
          >
            <p>{message.text}</p>
            {message.proposal && conversation && (
              <div className="border-border-default mt-2 flex flex-col gap-2 rounded-xl border bg-white p-3 font-serif text-xs leading-5">
                <del className="text-error-600">{message.proposal.original}</del>
                <ins className="text-success-700 no-underline">{message.proposal.text}</ins>
                {message.proposal.applied ? (
                  <p className="text-success-700 font-sans">{copy.suggestionApplied}</p>
                ) : (
                  <Button
                    type="button"
                    size="xs"
                    variant="primary"
                    onClick={() => onApplyProposal(conversation.id, message.id)}
                    className="w-fit font-sans"
                  >
                    {copy.applySuggestion}
                  </Button>
                )}
              </div>
            )}
          </div>
        ))}
        {pending && (
          <p role="status" className="flex items-center gap-2 self-start text-xs text-neutral-500">
            <Loader2 className="size-3.5 animate-spin" />
            {copy.working}
          </p>
        )}
      </div>

      {limitReached && !pending ? (
        <div className="p-4">
          <div className="flex flex-col gap-5 rounded-2xl border border-[#6d99ff] bg-[#d9e7ff] py-3 pl-4 pr-3">
            <div className="flex flex-col gap-1">
              <img src={errorCircleIcon} alt="" width={24} height={24} />
              <p className="text-sm font-medium leading-[18px] tracking-[0.15px] text-[#003eb8]">
                {copy.chatLimitTitle}
              </p>
              <p className="text-xs leading-4 text-[#003eb8]">{copy.chatLimitBody}</p>
            </div>
            <a
              href={`${config.get<string>('app.businessControl.url', '') ?? ''}/request-expert`}
              target="_blank"
              rel="noreferrer"
              className="bg-brand-accent flex h-9 w-fit items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium leading-[18px] tracking-[0.15px] text-white hover:brightness-90"
            >
              <img src={forumIcon} alt="" width={16} height={16} />
              {copy.getExpertHelp}
            </a>
          </div>
        </div>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            send(text);
          }}
          className="p-4"
        >
          <div className="focus-within:border-brand-accent flex flex-col items-end gap-4 rounded-lg border border-neutral-200 px-3 py-3">
            <textarea
              aria-label={copy.askPrompt}
              value={text}
              rows={2}
              placeholder={copy.askPrompt}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  send(text);
                }
              }}
              className="w-full resize-none text-sm leading-5 text-neutral-800 outline-none placeholder:text-neutral-500"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!text.trim() || pending}
              className="disabled:bg-neutral-350 disabled:opacity-100"
            >
              {copy.send}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
