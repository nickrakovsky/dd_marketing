import { demoAction, emailInput } from './email-fields';

interface CTAFormProps {
  buttonText?: string;
  placeholder?: string;
  ctaId?: string;
}

export default function CTAForm({ buttonText = demoAction, placeholder = emailInput.placeholder, ctaId = "benefit-hero" }: CTAFormProps) {
  const { autocomplete, ...attributes } = emailInput;
  return (
    <form className="mx-auto w-full max-w-lg mb-8" data-lead-capture data-cta-id={ctaId} data-cta-placement="hero">
      <div className="dd-email-fields">
        <input {...attributes} id={`${ctaId}-email`} aria-label="Email address" autoComplete={autocomplete} placeholder={placeholder} maxLength={254} />
        <button type="submit" className="dd-action">{buttonText}</button>
      </div>
    </form>
  );
}
