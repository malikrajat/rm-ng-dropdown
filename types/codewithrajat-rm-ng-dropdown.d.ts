/**
 * Generated bundle index. Do not edit.
 */
import * as i0 from "@angular/core";
import { ElementRef } from "@angular/core";
import { ControlValueAccessor } from "@angular/forms";
import { CdkVirtualScrollViewport } from "@angular/cdk/scrolling";
/**
 * Configuration for the drop zone component.
 */
export interface DropConfig {
  /** Allowed file types (for example `image/*` or `.pdf`). */
  accept?: string;
  /** Maximum file size in bytes. A value of `0` (or no value) disables the limit. */
  maxSize?: number;
  /** Whether to allow multiple files. */
  multiple?: boolean;
  /** Custom CSS class applied to the drop zone. */
  cssClass?: string;
  /** Accessible label announced for the drop zone. */
  ariaLabel?: string;
}
/**
 * Payload emitted when files are dropped or selected.
 */
export interface FileDropEvent {
  /** Files that passed validation. */
  files: File[];
  /** Whether at least one file was rejected. */
  hasRejected: boolean;
  /** Files rejected by validation. */
  rejectedFiles: File[];
  /** Rejection reasons keyed by file name. */
  rejectionReasons: Map<string, string>;
}
/**
 * Signal-based drop zone for drag-and-drop and click-to-browse file selection.
 *
 * The component is standalone, uses `OnPush` change detection and does not rely
 * on `zone.js`, so it works in both zone-based and zoneless applications.
 *
 * @example
 * ```html
 * <rm-drop-zone
 *   [config]="{ accept: 'image/*', multiple: true }"
 *   [(files)]="files"
 *   (fileDropped)="onFilesDropped($event)"
 * />
 * ```
 */
export declare class RmNgDropdown {
  /** Accessible label used when `config().ariaLabel` is not provided. */
  protected readonly defaultAriaLabel = "Drop files here or click to browse";
  /** Configuration for the drop zone. */
  readonly config: import("@angular/core").InputSignal<DropConfig>;
  /** Two-way binding for the selected files. */
  readonly files: import("@angular/core").ModelSignal<File[]>;
  /** Emits the validation result whenever files are dropped or selected. */
  readonly fileDropped: import("@angular/core").OutputEmitterRef<FileDropEvent>;
  /** Reference to the hidden file input. */
  readonly fileInput: import("@angular/core").Signal<ElementRef<HTMLInputElement> | undefined>;
  /** Reference to the drop zone element. */
  readonly dropZone: import("@angular/core").Signal<ElementRef<HTMLDivElement> | undefined>;
  /** Whether a drag operation is currently over the drop zone. */
  readonly isDragging: import("@angular/core").WritableSignal<boolean>;
  /** Whether at least one file is selected. */
  readonly hasFiles: import("@angular/core").Signal<boolean>;
  /**
   * Tracks nested dragenter/dragleave events so moving over child elements does
   * not briefly clear the dragging state.
   */
  private dragDepth;
  /** Handles `dragenter` on the drop zone. */
  onDragEnter(event: DragEvent): void;
  /** Handles `dragover`; required so the browser allows a drop. */
  onDragOver(event: DragEvent): void;
  /** Handles `dragleave` on the drop zone. */
  onDragLeave(event: DragEvent): void;
  /** Handles the end of a drag operation. */
  onDragEnd(event: DragEvent): void;
  /** Handles a file drop. */
  onDrop(event: DragEvent): void;
  /** Opens the native file picker. */
  openFileDialog(): void;
  /** Activates the drop zone from the keyboard. */
  onKeyDown(event: KeyboardEvent): void;
  /** Handles a selection from the native file picker. */
  onFileInputChange(event: Event): void;
  /** Validates the incoming files, updates the model and emits the result. */
  private processFiles;
  static ɵfac: i0.ɵɵFactoryDeclaration<RmNgDropdown, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<RmNgDropdown, "rm-drop-zone", never, {
    "config": {
      "alias": "config";
      "required": false;
      "isSignal": true;
    };
    "files": {
      "alias": "files";
      "required": false;
      "isSignal": true;
    };
  }, {
    "files": "filesChange";
    "fileDropped": "fileDropped";
  }, never, ["*"], true, never>;
}
/**
 * Public interfaces and types for the dropdown component.
 */
/**
 * A single dropdown option.
 *
 * @typeParam T - Type of the option value. Defaults to `any` for backwards
 * compatibility with existing consumers.
 */
export interface DropdownOption<T = any> {
  /** Value stored in the form control when the option is selected. */
  value: T;
  /** Text displayed for the option. */
  label: string;
  /** Whether the option can be selected. */
  disabled?: boolean;
  /** Optional group identifier. */
  group?: string;
  /** Optional icon or image URL displayed next to the label. */
  icon?: string;
}
/**
 * Loads a page of options for `dataSourceMode: 'async'`.
 *
 * @param page - Zero-based page index.
 * @param searchTerm - Current search term.
 */
export type LoadOptionsFunction<T = any> = (page: number, searchTerm: string) => Promise<OptionsResponse<T>>;
/**
 * Response returned by a {@link LoadOptionsFunction}.
 */
export interface OptionsResponse<T = any> {
  /** Options for the requested page. */
  options: DropdownOption<T>[];
  /** Whether another page is available. */
  hasMore: boolean;
  /** Optional total number of options. */
  totalCount?: number;
}
/**
 * Configuration for {@link DropdownComponent}.
 */
export interface DropdownConfig {
  /** Allows selecting more than one option. */
  multiSelect?: boolean;
  /** Disables the whole control. */
  disabled?: boolean;
  /** Placeholder shown when nothing is selected. */
  placeholder?: string;
  /** Enables client-side filtering by label. */
  searchable?: boolean;
  /** Clears the selection when the user clicks outside. */
  clearOnClickOutside?: boolean;
  /** Maximum height of the panel in pixels. Defaults to `300`. */
  maxHeight?: number;
  /** Shows a clear button. */
  showClearButton?: boolean;
  /** Custom CSS class applied to the host element. */
  cssClass?: string;
  /** Whether to close the panel after selecting an option. */
  closeOnSelect?: boolean;
  /** Marks the field as required and shows a validation message when empty. */
  required?: boolean;
  /** Message shown when the required field is empty. */
  errorMessage?: string;
  /** Background colour of multi-select chips. Defaults to `#e5e7eb`. */
  chipColor?: string;
  /** Text colour of multi-select chips. Defaults to `#111827`. */
  chipTextColor?: string;
  /**
   * Data source strategy:
   * - `static` (default): render the provided `options` array.
   * - `load-more`: page through the provided `options` array.
   * - `async`: fetch pages through {@link DropdownConfig.loadOptions}.
   */
  dataSourceMode?: 'static' | 'load-more' | 'async';
  /** Loader used when `dataSourceMode` is `'async'`. */
  loadOptions?: LoadOptionsFunction;
  /** Uses CDK virtual scrolling for large option lists. */
  useVirtualScroll?: boolean;
  /** Row height in pixels for virtual scrolling. Defaults to `36`. */
  virtualScrollItemSize?: number;
  /** Buffer size in rows for virtual scrolling. Defaults to `4`. */
  virtualScrollBufferSize?: number;
  /** Shows a "Load more" button. */
  showLoadMoreButton?: boolean;
  /** Number of rows loaded per page. Defaults to `10`. */
  loadMorePageSize?: number;
  /** Shows checkbox or radio indicators in the option rows. */
  showCheckboxes?: boolean;
  /** Colour of clear and remove buttons. Defaults to `#6b7280`. */
  buttonColor?: string;
  /** Colour of the error message and border. Defaults to `#ef4444`. */
  errorColor?: string;
}
/**
 * Accessible, signal-based dropdown with support for single and multi select,
 * search, pagination, async data sources and CDK virtual scrolling.
 *
 * Implements `ControlValueAccessor`, so it works with both template-driven and
 * reactive forms. The component is standalone, `OnPush` and zone-less friendly.
 */
export declare class DropdownComponent implements ControlValueAccessor {
  /** Options rendered in the panel. */
  readonly options: import("@angular/core").InputSignal<DropdownOption<any>[]>;
  /** Component configuration. */
  readonly config: import("@angular/core").InputSignal<DropdownConfig>;
  /** Selected value. Supports two-way binding. */
  readonly value: import("@angular/core").ModelSignal<any>;
  /** Emits when the panel opens. */
  readonly opened: import("@angular/core").OutputEmitterRef<void>;
  /** Emits when the panel closes. */
  readonly closed: import("@angular/core").OutputEmitterRef<void>;
  /** Emits whenever the selection changes. */
  readonly selectionChange: import("@angular/core").OutputEmitterRef<any>;
  private readonly internalIsOpen;
  private readonly internalSearchTerm;
  private readonly internalFocusedOptionIndex;
  private readonly internalInstanceId;
  private readonly internalDisplayedOptions;
  private readonly internalCurrentPage;
  private readonly internalIsLoadingMore;
  private readonly internalHasMoreOptions;
  private readonly internalDropdownWidth;
  private readonly internalError;
  private readonly internalTotalCount;
  private readonly internalDisabled;
  private readonly internalTouched;
  /** Reference to the host dropdown element. */
  readonly dropdownContainer: import("@angular/core").Signal<ElementRef<HTMLElement> | undefined>;
  /** Reference to the search input. */
  readonly searchInput: import("@angular/core").Signal<ElementRef<HTMLInputElement> | undefined>;
  /** Reference to the virtual scroll viewport. */
  readonly virtualScroll: import("@angular/core").Signal<CdkVirtualScrollViewport | undefined>;
  /** Whether the panel is open. */
  readonly isOpen: import("@angular/core").Signal<boolean>;
  /** Current search term. */
  readonly searchTerm: import("@angular/core").Signal<string>;
  /** Index of the keyboard-focused option. */
  readonly focusedOptionIndex: import("@angular/core").Signal<number>;
  /** Stable identifier used for ARIA relationships. */
  readonly instanceId: import("@angular/core").Signal<string>;
  /** Options rendered by the panel. */
  readonly displayedOptions: import("@angular/core").Signal<DropdownOption<any>[]>;
  /** Whether another page is loading. */
  readonly isLoadingMore: import("@angular/core").Signal<boolean>;
  /** Whether more pages are available. */
  readonly hasMoreOptions: import("@angular/core").Signal<boolean>;
  /** Measured panel width in pixels. */
  readonly dropdownWidth: import("@angular/core").Signal<number>;
  /** Current loading/validation error. */
  readonly error: import("@angular/core").Signal<string | null>;
  /** Total number of options reported by the data source. */
  readonly totalCount: import("@angular/core").Signal<number | null>;
  /** Whether the required-field error is visible. */
  readonly showError: import("@angular/core").Signal<boolean>;
  /** Disabled when the config or the bound form control says so. */
  readonly isDisabled: import("@angular/core").Signal<boolean>;
  /** ID of the option referenced by the combobox's active descendant. */
  readonly activeDescendant: import("@angular/core").Signal<string>;
  /** Options filtered by the current search term. */
  readonly filteredOptions: import("@angular/core").Signal<DropdownOption<any>[]>;
  /**
   * Options actually rendered by the virtual-scroll viewport.
   *
   * Static mode filters the local array, while `load-more` and `async` modes
   * render the pages accumulated in `displayedOptions()`.
   */
  readonly visibleOptions: import("@angular/core").Signal<DropdownOption<any>[]>;
  private onChange;
  private onTouched;
  constructor();
  /** Toggles the panel. */
  toggleDropdown(): void;
  /** Opens the panel and loads its first page. */
  openDropdown(): void;
  /** Closes the panel and clears the search term. */
  closeDropdown(): void;
  /** Handles a click outside the component. */
  onClickOutside(): void;
  /** Selects or deselects an option. */
  selectOption(option: DropdownOption): void;
  /** Removes an option from a multi-select value. */
  removeOption(option: DropdownOption, event?: Event): void;
  /** Clears the current selection. */
  clearSelection(event?: Event): void;
  /** Whether an option is selected. */
  isOptionSelected(option: DropdownOption): boolean;
  /** Whether any value is selected. */
  hasSelection(): boolean;
  /** Maps the selected values back to options. */
  getSelectedOptions(): DropdownOption[];
  /** Label shown for a single selection. */
  getSelectedOptionLabel(): string;
  /** Handles keyboard navigation. */
  onKeyDown(event: KeyboardEvent): void;
  private compareValues;
  private initializePagination;
  private loadPage;
  /** Loads the next page for pagination or async data sources. */
  loadMoreOptions(event?: Event): void;
  /** Track function used by CDK virtual scrolling. */
  trackByFn(_index: number, option: DropdownOption): unknown;
  private loadAsyncOptions;
  /** Updates the search term and resets pagination. */
  updateSearchTerm(term: string): void;
  /** `ControlValueAccessor`: writes a form value into the component. */
  writeValue(value: any): void;
  /** `ControlValueAccessor`: registers the change callback. */
  registerOnChange(fn: (value: any) => void): void;
  /** `ControlValueAccessor`: registers the touched callback. */
  registerOnTouched(fn: () => void): void;
  /** `ControlValueAccessor`: responds to the form control's disabled state. */
  setDisabledState(isDisabled: boolean): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<DropdownComponent, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<DropdownComponent, "rm-dropdown", never, {
    "options": {
      "alias": "options";
      "required": false;
      "isSignal": true;
    };
    "config": {
      "alias": "config";
      "required": false;
      "isSignal": true;
    };
    "value": {
      "alias": "value";
      "required": false;
      "isSignal": true;
    };
  }, {
    "value": "valueChange";
    "opened": "opened";
    "closed": "closed";
    "selectionChange": "selectionChange";
  }, never, never, true, never>;
}
/**
 * Displays the files selected in a drop zone and lets the user remove them.
 *
 * Supports two-way binding through the `files` model:
 *
 * ```html
 * <rm-file-preview [(files)]="files" />
 * ```
 */
export declare class FilePreviewComponent {
  /** Files to preview. */
  readonly files: import("@angular/core").InputSignal<File[]>;
  /** Emits the updated list when files are removed. Supports `[(files)]` binding. */
  readonly filesChange: import("@angular/core").OutputEmitterRef<File[]>;
  /** Number of files currently previewed. */
  readonly fileCount: import("@angular/core").Signal<number>;
  /** Removes the file at the given index. */
  removeFile(index: number): void;
  /** Removes every file. */
  clearFiles(): void;
  /** Returns the icon modifier class for a file. */
  getFileIconClass(file: File): string;
  /** Returns the upper-cased file extension, or an empty string. */
  getFileExtension(file: File): string;
  static ɵfac: i0.ɵɵFactoryDeclaration<FilePreviewComponent, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<FilePreviewComponent, "rm-file-preview", never, {
    "files": {
      "alias": "files";
      "required": false;
      "isSignal": true;
    };
  }, {
    "filesChange": "filesChange";
  }, never, never, true, never>;
}
/**
 * Renders a byte value as a human-readable file size.
 *
 * @example
 * ```html
 * <span [rmFileSize]="file.size"></span>
 * ```
 */
export declare class FileSizeDirective {
  /** Size in bytes. */
  readonly rmFileSize: import("@angular/core").InputSignal<number>;
  private readonly element;
  /** Formatted size, recomputed whenever the input changes. */
  readonly formattedSize: import("@angular/core").Signal<string>;
  constructor();
  static ɵfac: i0.ɵɵFactoryDeclaration<FileSizeDirective, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<FileSizeDirective, "[rmFileSize]", never, {
    "rmFileSize": {
      "alias": "rmFileSize";
      "required": false;
      "isSignal": true;
    };
  }, {}, never, never, true, never>;
}
/**
 * Emits whenever a click happens outside the host element.
 *
 * Used by the dropdown to close its panel, but generic enough for menus,
 * popovers and dialogs.
 *
 * @example
 * ```html
 * <div clickOutside (clickOutside)="close()">...</div>
 * ```
 */
export declare class ClickOutsideDirective {
  /** Emits when the user clicks outside the host element. */
  readonly clickOutside: import("@angular/core").OutputEmitterRef<void>;
  private readonly element;
  /** Handles a document-level click and emits when it lands outside. */
  onDocumentClick(event: Event): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClickOutsideDirective, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClickOutsideDirective, "[clickOutside]", never, {}, {
    "clickOutside": "clickOutside";
  }, never, never, true, never>;
}
/**
 * File validation options.
 */
export interface FileValidationOptions {
  /** Maximum file size in bytes. */
  maxSize?: number;
  /** Allowed file types (for example `image/*` or `.pdf`). */
  accept?: string;
  /** Whether multiple files are allowed. */
  multiple?: boolean;
}
/**
 * Result of validating a single file.
 */
export interface FileValidationResult {
  /** Whether the file passed validation. */
  isValid: boolean;
  /** Human-readable rejection reason when `isValid` is `false`. */
  reason?: string;
}
/**
 * Reusable file validation service.
 *
 * The service is provided in root and stores its options in a signal, so it can
 * be used from components, directives and tests without `zone.js`.
 */
export declare class FileValidationService {
  private readonly options;
  /** Read-only snapshot of the configured validation options. */
  readonly currentOptions: import("@angular/core").Signal<FileValidationOptions>;
  /** Replaces the validation options. */
  setOptions(options: FileValidationOptions): void;
  /** Validates a file against the current options. */
  validateFile(file: File): FileValidationResult;
  /** Formats bytes using the same rules as the drop zone. */
  formatBytes(bytes: number): string;
  static ɵfac: i0.ɵɵFactoryDeclaration<FileValidationService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
/**
 * Shared file helpers used by the drop zone, the validation service and the
 * file-size directive. Keeping the logic in one place guarantees that all
 * public entry points validate and format files the same way.
 */
/** The subset of the DOM `File` API needed for validation. */
export interface FileLike {
  readonly name: string;
  readonly type: string;
}
/**
 * Formats a number of bytes using binary (1024-based) units.
 *
 * @example
 * formatBytes(0); // "0 Bytes"
 * formatBytes(1536); // "1.5 KB"
 */
export declare function formatBytes(bytes: number): string;
/**
 * Checks a file against an HTML `accept` attribute value.
 *
 * Supports wildcard MIME types (`image/*`), exact MIME types
 * (`application/pdf`) and extensions (`.pdf`). Matching is case-insensitive.
 */
export declare function isFileTypeAccepted(file: FileLike, accept: string): boolean;