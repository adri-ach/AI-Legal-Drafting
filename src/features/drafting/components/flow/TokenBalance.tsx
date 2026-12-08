import tokenIcon from '../../assets/token.svg';
import { useAiTokenStore } from '../../billing';
import { useFlowCopy } from '../../flow-i18n';

/** AI-token balance pill in the top navigation (Figma "Balance card"). */
export function TokenBalance() {
  const { copy } = useFlowCopy();
  const tokens = useAiTokenStore((s) => s.tokens);

  return (
    <div
      role="status"
      aria-label={`${copy.creditBalance}: ${copy.tokensCount(tokens)}`}
      className="flex h-9 shrink-0 items-center gap-2.5 rounded-3xl border border-[rgba(0,92,255,0.15)] bg-linear-to-r from-[rgba(0,92,255,0.15)] via-[rgba(217,231,255,0.5)] to-white p-2"
    >
      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#005cff]">
        <img src={tokenIcon} alt="" />
      </span>
      <span className="whitespace-nowrap text-sm font-medium tabular-nums leading-[18px] tracking-[0.15px] text-neutral-900">
        {copy.tokensCount(tokens)}
      </span>
    </div>
  );
}
