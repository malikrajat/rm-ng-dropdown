# 09 — Reactive Forms

Use the dropdown as a form control, with real validators, dirty/touched state and a submit that respects validity.

## Component

```typescript
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DropdownComponent, type DropdownOption } from '@codewithrajat/rm-ng-dropdown';

@Component({
  selector: 'app-profile-form',
  imports: [ReactiveFormsModule, DropdownComponent],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()">
      <div class="field">
        <label>Country</label>
        <rm-dropdown
          formControlName="country"
          [options]="countries"
          [config]="{
            placeholder: 'Select a country',
            searchable: true,
            showClearButton: true
          }"
        />
        @if (form.controls.country.touched && form.controls.country.invalid) {
          <p class="error">Country is required.</p>
        }
      </div>

      <div class="field">
        <label>Languages</label>
        <rm-dropdown
          formControlName="languages"
          [options]="languages"
          [config]="{
            placeholder: 'Select languages',
            multiSelect: true,
            searchable: true
          }"
        />
        @if (form.controls.languages.touched && form.controls.languages.invalid) {
          <p class="error">Select at least one language.</p>
        }
      </div>

      <button type="submit" [disabled]="form.invalid">Save</button>
      <button type="button" (click)="reset()">Reset</button>
    </form>

    @if (saved()) {
      <pre>{{ payload() }}</pre>
    }
  `,
  styles: `
    .field { margin-bottom: 20px; }
    label { display: block; margin-bottom: 6px; font-weight: 500; }
    .error { color: #ef4444; font-size: 0.8125rem; margin: 6px 0 0; }
    button + button { margin-left: 8px; }
    pre { margin-top: 18px; background: #f3f4f6; padding: 12px; border-radius: 6px; }
  `,
})
export class ProfileFormComponent {
  private readonly fb = inject(FormBuilder);

  readonly countries: DropdownOption[] = [
    { value: 'in', label: 'India' },
    { value: 'de', label: 'Germany' },
    { value: 'br', label: 'Brazil' },
  ];

  readonly languages: DropdownOption[] = [
    { value: 'en', label: 'English' },
    { value: 'hi', label: 'Hindi' },
    { value: 'de', label: 'German' },
  ];

  readonly form = this.fb.group({
    country: [null as string | null, Validators.required],
    languages: [[] as string[], Validators.required],
  });

  readonly saved = signal(false);
  readonly payload = signal('');

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.payload.set(JSON.stringify(this.form.getRawValue(), null, 2));
    this.saved.set(true);
  }

  reset(): void {
    this.form.reset({ country: null, languages: [] });
    this.saved.set(false);
  }
}
```

## How it works

The dropdown implements `ControlValueAccessor`, so `formControlName` works after importing `ReactiveFormsModule` in the host component. `DropdownComponent` alone is not enough for form bindings.

Validators are attached to the `FormControl`, not to `config.required`. `config.required` only decides whether the component paints its own error message; it does not change `form.valid`. This example keeps validation in the form and renders one clear message after the field is touched. If you prefer the component's built-in message, set `required: true` and `errorMessage` and skip the manual error paragraph.

For a multi-select field the initial value must be an array (`[] as string[]`). `Validators.required` already treats an empty array as empty, so no extra validator is needed for "at least one".

`setDisabledState` is implemented, so `this.form.controls.country.disable()` also disables the dropdown.

`payload` is written only on a successful submit. It is deliberately a signal assignment rather than a `computed()`: a `computed` with no signal dependencies would compute once and then cache that first value forever, because a reactive form is not a signal source.

## Template-driven forms

The same component works with `ngModel` if you import `FormsModule` instead:

```html
<rm-dropdown [(ngModel)]="country" [options]="countries" />
```

Reactive forms are recommended for anything with validation, because the validators live next to the control definition instead of in template attributes.

Next: [Icons and Custom Options](./10-icons-and-custom-options.md)
