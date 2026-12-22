/** @jsxImportSource solid-js */
import { demoAction, emailInput } from '../email-fields';

export function EmailFields() {
  return (
    <div class="dd-email-fields">
      <input {...emailInput} aria-label="Email address" maxlength={254} />
      <button class="dd-action" type="submit">{demoAction}</button>
    </div>
  );
}
