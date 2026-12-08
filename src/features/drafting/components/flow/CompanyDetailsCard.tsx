import { companyTarget } from '../../document';
import { useFlowCopy } from '../../flow-i18n';
import { GOVERNING_LAWS } from '../../fixtures/doc-types';
import { useDraftingLanguage } from '../../i18n';
import type { CompanyFacts, EditableCompanyField } from '../../types';
import { fieldBox } from '../workspace/styles';
import { Pills } from './QuestionBlock';

interface CompanyDetailsProps {
  company: CompanyFacts;
  onChange: (field: EditableCompanyField, value: string) => void;
  onFocusTarget: (target: string) => void;
}

/**
 * The company facts the document quotes, shown in the "Your company details" card. Each field
 * carries its `cf-<field>` id so clicking the value in the preview lands here.
 */
export function CompanyDetailsFields({ company, onChange, onFocusTarget }: CompanyDetailsProps) {
  const { copy } = useFlowCopy();
  const { copy: base } = useDraftingLanguage();
  const textFields: Array<[EditableCompanyField, string, string?]> = [
    ['businessName', base.businessName],
    ['docRef', base.docRef, base.contractTitlePlaceholder],
    ['signingPlace', copy.signingLocation, base.signingPlacePlaceholder],
    ['taxHandling', base.taxHandling],
    ['courtLocation', base.courtLocation],
  ];
  const focusProps = (field: EditableCompanyField) => ({
    id: companyTarget(field),
    onFocusCapture: () => onFocusTarget(companyTarget(field)),
  });

  return (
    <div className="flex flex-col gap-3 pb-5 pt-3">
      {textFields.map(([field, label, placeholder]) => (
        <div key={field} {...focusProps(field)} className="flex scroll-mt-4 flex-col gap-1.5">
          <label htmlFor={`${companyTarget(field)}-input`} className="text-xs text-neutral-600">
            {label}
          </label>
          <input
            id={`${companyTarget(field)}-input`}
            className={fieldBox}
            placeholder={placeholder}
            value={company[field]}
            onChange={(event) => onChange(field, event.target.value)}
          />
        </div>
      ))}
      <div {...focusProps('governingLaw')} className="flex scroll-mt-4 flex-col gap-1.5">
        <span className="text-xs text-neutral-600">{copy.governingLawLabel}</span>
        <Pills
          label={copy.governingLawLabel}
          value={company.governingLaw}
          options={GOVERNING_LAWS.map((law) => ({ value: law, label: law }))}
          onChange={(value) => onChange('governingLaw', value)}
        />
      </div>
    </div>
  );
}
