import * as i0 from "@angular/core";
import { ChangeDetectionStrategy, Component, Directive, ElementRef, Injectable, computed, effect, forwardRef, inject, input, model, output, signal, viewChild } from "@angular/core";
import { NG_VALUE_ACCESSOR } from "@angular/forms";
import * as i1 from "@angular/cdk/scrolling";
import { ScrollingModule } from "@angular/cdk/scrolling";
const UNIT_STEP = 1024;
const SIZE_UNITS = [
	"Bytes",
	"KB",
	"MB",
	"GB",
	"TB"
];
function formatBytes(bytes) {
	if (!Number.isFinite(bytes) || bytes <= 0) return "0 Bytes";
	const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(UNIT_STEP)), SIZE_UNITS.length - 1);
	return `${Number.parseFloat((bytes / UNIT_STEP ** unitIndex).toFixed(2))} ${SIZE_UNITS[unitIndex]}`;
}
function isFileTypeAccepted(file, accept) {
	const acceptedTypes = accept.split(",").map((type) => type.trim().toLowerCase()).filter((type) => type.length > 0);
	if (acceptedTypes.length === 0) return true;
	const fileType = file.type.toLowerCase();
	const fileName = file.name.toLowerCase();
	return acceptedTypes.some((acceptedType) => {
		if (acceptedType.endsWith("/*")) {
			const [category] = acceptedType.split("/");
			return category !== void 0 && fileType.startsWith(`${category}/`);
		}
		if (acceptedType.includes("/")) return fileType === acceptedType;
		return fileName.endsWith(acceptedType);
	});
}
var RmNgDropdown = class RmNgDropdown {
	defaultAriaLabel = "Drop files here or click to browse";
	config = input({}, ...ngDevMode ? [{ debugName: "config" }] : /* istanbul ignore next */ []);
	files = model([], ...ngDevMode ? [{ debugName: "files" }] : /* istanbul ignore next */ []);
	fileDropped = output();
	fileInput = viewChild("fileInput", ...ngDevMode ? [{ debugName: "fileInput" }] : /* istanbul ignore next */ []);
	dropZone = viewChild("dropZone", ...ngDevMode ? [{ debugName: "dropZone" }] : /* istanbul ignore next */ []);
	isDragging = signal(false, ...ngDevMode ? [{ debugName: "isDragging" }] : /* istanbul ignore next */ []);
	hasFiles = computed(() => this.files().length > 0, ...ngDevMode ? [{ debugName: "hasFiles" }] : /* istanbul ignore next */ []);
	dragDepth = 0;
	onDragEnter(event) {
		event.preventDefault();
		event.stopPropagation();
		this.dragDepth += 1;
		this.isDragging.set(true);
	}
	onDragOver(event) {
		event.preventDefault();
		event.stopPropagation();
		if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
		this.isDragging.set(true);
	}
	onDragLeave(event) {
		event.preventDefault();
		event.stopPropagation();
		this.dragDepth = Math.max(0, this.dragDepth - 1);
		if (this.dragDepth === 0) this.isDragging.set(false);
	}
	onDragEnd(event) {
		event.preventDefault();
		event.stopPropagation();
		this.dragDepth = 0;
		this.isDragging.set(false);
	}
	onDrop(event) {
		event.preventDefault();
		event.stopPropagation();
		this.dragDepth = 0;
		this.isDragging.set(false);
		const droppedFiles = event.dataTransfer?.files;
		if (!droppedFiles) return;
		this.processFiles(Array.from(droppedFiles));
	}
	openFileDialog() {
		this.fileInput()?.nativeElement.click();
	}
	onKeyDown(event) {
		if (event.key !== "Enter" && event.key !== " ") return;
		event.preventDefault();
		this.openFileDialog();
	}
	onFileInputChange(event) {
		const input = event.target;
		const selectedFiles = input.files;
		if (!selectedFiles) return;
		this.processFiles(Array.from(selectedFiles));
		input.value = "";
	}
	processFiles(incomingFiles) {
		const { accept, maxSize, multiple } = this.config();
		const validFiles = [];
		const rejectedFiles = [];
		const rejectionReasons = /* @__PURE__ */ new Map();
		for (const file of incomingFiles) {
			if (accept && !isFileTypeAccepted(file, accept)) {
				rejectedFiles.push(file);
				rejectionReasons.set(file.name, "File type not accepted");
				continue;
			}
			if (maxSize && file.size > maxSize) {
				rejectedFiles.push(file);
				rejectionReasons.set(file.name, `File size exceeds ${formatBytes(maxSize)}`);
				continue;
			}
			validFiles.push(file);
		}
		if (multiple) this.files.update((currentFiles) => [...currentFiles, ...validFiles]);
		else {
			const [firstValidFile] = validFiles;
			if (firstValidFile) this.files.set([firstValidFile]);
		}
		this.fileDropped.emit({
			files: validFiles,
			hasRejected: rejectedFiles.length > 0,
			rejectedFiles,
			rejectionReasons
		});
	}
	static ɵfac = i0.ɵɵngDeclareFactory({
		minVersion: "12.0.0",
		version: "22.3.4",
		ngImport: i0,
		type: RmNgDropdown,
		deps: [],
		target: i0.ɵɵFactoryTarget.Component
	});
	static ɵcmp = i0.ɵɵngDeclareComponent({
		minVersion: "17.2.0",
		version: "22.3.4",
		type: RmNgDropdown,
		isStandalone: true,
		selector: "rm-drop-zone",
		inputs: {
			config: {
				classPropertyName: "config",
				publicName: "config",
				isSignal: true,
				isRequired: false,
				transformFunction: null
			},
			files: {
				classPropertyName: "files",
				publicName: "files",
				isSignal: true,
				isRequired: false,
				transformFunction: null
			}
		},
		outputs: {
			files: "filesChange",
			fileDropped: "fileDropped"
		},
		viewQueries: [{
			propertyName: "fileInput",
			first: true,
			predicate: ["fileInput"],
			descendants: true,
			isSignal: true
		}, {
			propertyName: "dropZone",
			first: true,
			predicate: ["dropZone"],
			descendants: true,
			isSignal: true
		}],
		ngImport: i0,
		template: `
    <div
      #dropZone
      class="rm-drop-zone"
      [class]="config().cssClass || ''"
      [class.rm-drop-zone--dragging]="isDragging()"
      [class.rm-drop-zone--has-files]="hasFiles()"
      role="button"
      tabindex="0"
      [attr.aria-label]="config().ariaLabel || defaultAriaLabel"
      (dragenter)="onDragEnter($event)"
      (dragover)="onDragOver($event)"
      (dragleave)="onDragLeave($event)"
      (drop)="onDrop($event)"
      (dragend)="onDragEnd($event)"
      (click)="openFileDialog()"
      (keydown)="onKeyDown($event)"
    >
      <input
        #fileInput
        type="file"
        class="rm-drop-zone__input"
        [attr.accept]="config().accept || null"
        [multiple]="config().multiple || false"
        (change)="onFileInputChange($event)"
      />
      <ng-content />
    </div>
  `,
		isInline: true,
		styles: [":host{display:block}.rm-drop-zone{--rm-drop-zone-border: #cbd5e1;--rm-drop-zone-background: #f8fafc;--rm-drop-zone-active: #2563eb;--rm-drop-zone-success: #16a34a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.5rem;padding:2rem;border:2px dashed var(--rm-drop-zone-border);border-radius:.5rem;background-color:var(--rm-drop-zone-background);cursor:pointer;transition:border-color .2s ease,background-color .2s ease}.rm-drop-zone:focus-visible{outline:2px solid var(--rm-drop-zone-active);outline-offset:2px}.rm-drop-zone--dragging{border-color:var(--rm-drop-zone-active);background-color:color-mix(in srgb,var(--rm-drop-zone-active) 6%,transparent)}.rm-drop-zone--has-files{border-color:var(--rm-drop-zone-success);background-color:color-mix(in srgb,var(--rm-drop-zone-success) 6%,transparent)}.rm-drop-zone__input{display:none}\n"],
		changeDetection: i0.ChangeDetectionStrategy.OnPush
	});
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.4",
	ngImport: i0,
	type: RmNgDropdown,
	decorators: [{
		type: Component,
		args: [{
			selector: "rm-drop-zone",
			changeDetection: ChangeDetectionStrategy.OnPush,
			template: `
    <div
      #dropZone
      class="rm-drop-zone"
      [class]="config().cssClass || ''"
      [class.rm-drop-zone--dragging]="isDragging()"
      [class.rm-drop-zone--has-files]="hasFiles()"
      role="button"
      tabindex="0"
      [attr.aria-label]="config().ariaLabel || defaultAriaLabel"
      (dragenter)="onDragEnter($event)"
      (dragover)="onDragOver($event)"
      (dragleave)="onDragLeave($event)"
      (drop)="onDrop($event)"
      (dragend)="onDragEnd($event)"
      (click)="openFileDialog()"
      (keydown)="onKeyDown($event)"
    >
      <input
        #fileInput
        type="file"
        class="rm-drop-zone__input"
        [attr.accept]="config().accept || null"
        [multiple]="config().multiple || false"
        (change)="onFileInputChange($event)"
      />
      <ng-content />
    </div>
  `,
			styles: [":host{display:block}.rm-drop-zone{--rm-drop-zone-border: #cbd5e1;--rm-drop-zone-background: #f8fafc;--rm-drop-zone-active: #2563eb;--rm-drop-zone-success: #16a34a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.5rem;padding:2rem;border:2px dashed var(--rm-drop-zone-border);border-radius:.5rem;background-color:var(--rm-drop-zone-background);cursor:pointer;transition:border-color .2s ease,background-color .2s ease}.rm-drop-zone:focus-visible{outline:2px solid var(--rm-drop-zone-active);outline-offset:2px}.rm-drop-zone--dragging{border-color:var(--rm-drop-zone-active);background-color:color-mix(in srgb,var(--rm-drop-zone-active) 6%,transparent)}.rm-drop-zone--has-files{border-color:var(--rm-drop-zone-success);background-color:color-mix(in srgb,var(--rm-drop-zone-success) 6%,transparent)}.rm-drop-zone__input{display:none}\n"]
		}]
	}],
	propDecorators: {
		config: [{
			type: i0.Input,
			args: [{
				isSignal: true,
				alias: "config",
				required: false
			}]
		}],
		files: [{
			type: i0.Input,
			args: [{
				isSignal: true,
				alias: "files",
				required: false
			}]
		}, {
			type: i0.Output,
			args: ["filesChange"]
		}],
		fileDropped: [{
			type: i0.Output,
			args: ["fileDropped"]
		}],
		fileInput: [{
			type: i0.ViewChild,
			args: ["fileInput", { isSignal: true }]
		}],
		dropZone: [{
			type: i0.ViewChild,
			args: ["dropZone", { isSignal: true }]
		}]
	}
});
var ClickOutsideDirective = class ClickOutsideDirective {
	clickOutside = output();
	element = inject(ElementRef);
	onDocumentClick(event) {
		const target = event.target;
		if (target instanceof Node && this.element.nativeElement.contains(target)) return;
		this.clickOutside.emit();
	}
	static ɵfac = i0.ɵɵngDeclareFactory({
		minVersion: "12.0.0",
		version: "22.3.4",
		ngImport: i0,
		type: ClickOutsideDirective,
		deps: [],
		target: i0.ɵɵFactoryTarget.Directive
	});
	static ɵdir = i0.ɵɵngDeclareDirective({
		minVersion: "14.0.0",
		version: "22.3.4",
		type: ClickOutsideDirective,
		isStandalone: true,
		selector: "[clickOutside]",
		outputs: { clickOutside: "clickOutside" },
		host: { listeners: { "document:click": "onDocumentClick($event)" } },
		ngImport: i0
	});
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.4",
	ngImport: i0,
	type: ClickOutsideDirective,
	decorators: [{
		type: Directive,
		args: [{
			selector: "[clickOutside]",
			host: { "(document:click)": "onDocumentClick($event)" }
		}]
	}],
	propDecorators: { clickOutside: [{
		type: i0.Output,
		args: ["clickOutside"]
	}] }
});
var DropdownComponent = class DropdownComponent {
	options = input([], ...ngDevMode ? [{ debugName: "options" }] : /* istanbul ignore next */ []);
	config = input({}, ...ngDevMode ? [{ debugName: "config" }] : /* istanbul ignore next */ []);
	value = model(null, ...ngDevMode ? [{ debugName: "value" }] : /* istanbul ignore next */ []);
	opened = output();
	closed = output();
	selectionChange = output();
	internalIsOpen = signal(false, ...ngDevMode ? [{ debugName: "internalIsOpen" }] : /* istanbul ignore next */ []);
	internalSearchTerm = signal("", ...ngDevMode ? [{ debugName: "internalSearchTerm" }] : /* istanbul ignore next */ []);
	internalFocusedOptionIndex = signal(-1, ...ngDevMode ? [{ debugName: "internalFocusedOptionIndex" }] : /* istanbul ignore next */ []);
	internalInstanceId = Math.random().toString(36).slice(2, 9);
	internalDisplayedOptions = signal([], ...ngDevMode ? [{ debugName: "internalDisplayedOptions" }] : /* istanbul ignore next */ []);
	internalCurrentPage = signal(0, ...ngDevMode ? [{ debugName: "internalCurrentPage" }] : /* istanbul ignore next */ []);
	internalIsLoadingMore = signal(false, ...ngDevMode ? [{ debugName: "internalIsLoadingMore" }] : /* istanbul ignore next */ []);
	internalHasMoreOptions = signal(true, ...ngDevMode ? [{ debugName: "internalHasMoreOptions" }] : /* istanbul ignore next */ []);
	internalDropdownWidth = signal(0, ...ngDevMode ? [{ debugName: "internalDropdownWidth" }] : /* istanbul ignore next */ []);
	internalError = signal(null, ...ngDevMode ? [{ debugName: "internalError" }] : /* istanbul ignore next */ []);
	internalTotalCount = signal(null, ...ngDevMode ? [{ debugName: "internalTotalCount" }] : /* istanbul ignore next */ []);
	internalDisabled = signal(false, ...ngDevMode ? [{ debugName: "internalDisabled" }] : /* istanbul ignore next */ []);
	internalTouched = signal(false, ...ngDevMode ? [{ debugName: "internalTouched" }] : /* istanbul ignore next */ []);
	dropdownContainer = viewChild("dropdownContainer", ...ngDevMode ? [{ debugName: "dropdownContainer" }] : /* istanbul ignore next */ []);
	searchInput = viewChild("searchInput", ...ngDevMode ? [{ debugName: "searchInput" }] : /* istanbul ignore next */ []);
	virtualScroll = viewChild("virtualScroll", ...ngDevMode ? [{ debugName: "virtualScroll" }] : /* istanbul ignore next */ []);
	isOpen = this.internalIsOpen.asReadonly();
	searchTerm = this.internalSearchTerm.asReadonly();
	focusedOptionIndex = this.internalFocusedOptionIndex.asReadonly();
	instanceId = computed(() => this.internalInstanceId, ...ngDevMode ? [{ debugName: "instanceId" }] : /* istanbul ignore next */ []);
	displayedOptions = this.internalDisplayedOptions.asReadonly();
	isLoadingMore = this.internalIsLoadingMore.asReadonly();
	hasMoreOptions = this.internalHasMoreOptions.asReadonly();
	dropdownWidth = this.internalDropdownWidth.asReadonly();
	error = this.internalError.asReadonly();
	totalCount = this.internalTotalCount.asReadonly();
	showError = computed(() => {
		if (!this.config().required) return false;
		return this.internalTouched() && !this.hasSelection();
	}, ...ngDevMode ? [{ debugName: "showError" }] : /* istanbul ignore next */ []);
	isDisabled = computed(() => Boolean(this.config().disabled) || this.internalDisabled(), ...ngDevMode ? [{ debugName: "isDisabled" }] : /* istanbul ignore next */ []);
	activeDescendant = computed(() => {
		const index = this.focusedOptionIndex();
		return index >= 0 ? `dropdown-option-${this.internalInstanceId}-${index}` : "";
	}, ...ngDevMode ? [{ debugName: "activeDescendant" }] : /* istanbul ignore next */ []);
	filteredOptions = computed(() => {
		const term = this.searchTerm().toLowerCase();
		if (!term) return this.options();
		return this.options().filter((option) => option.label.toLowerCase().includes(term));
	}, ...ngDevMode ? [{ debugName: "filteredOptions" }] : /* istanbul ignore next */ []);
	visibleOptions = computed(() => {
		return (this.config().dataSourceMode || "static") === "static" ? this.filteredOptions() : this.displayedOptions();
	}, ...ngDevMode ? [{ debugName: "visibleOptions" }] : /* istanbul ignore next */ []);
	onChange = () => {};
	onTouched = () => {};
	constructor() {
		effect(() => {
			if (this.isOpen() && this.config().searchable && this.searchInput()) setTimeout(() => this.searchInput()?.nativeElement.focus(), 0);
		});
		effect(() => {
			const currentValue = this.value();
			if (currentValue !== void 0) this.selectionChange.emit(currentValue);
		});
		effect(() => {
			const dataSourceMode = this.config().dataSourceMode || "static";
			this.internalError.set(null);
			switch (dataSourceMode) {
				case "load-more":
					this.initializePagination();
					break;
				case "async": break;
				default: this.internalDisplayedOptions.set(this.filteredOptions());
			}
		});
		effect(() => {
			if (this.isOpen() && this.dropdownContainer()) setTimeout(() => {
				const containerWidth = this.dropdownContainer()?.nativeElement.offsetWidth;
				if (containerWidth) this.internalDropdownWidth.set(containerWidth);
			}, 0);
		});
	}
	toggleDropdown() {
		if (this.isDisabled()) return;
		if (this.isOpen()) this.closeDropdown();
		else this.openDropdown();
	}
	openDropdown() {
		if (this.isDisabled()) return;
		this.internalIsOpen.set(true);
		this.internalFocusedOptionIndex.set(-1);
		this.internalError.set(null);
		switch (this.config().dataSourceMode || "static") {
			case "load-more":
				this.initializePagination();
				break;
			case "async":
				this.loadAsyncOptions();
				break;
			default: this.internalDisplayedOptions.set(this.filteredOptions());
		}
		setTimeout(() => {
			const containerWidth = this.dropdownContainer()?.nativeElement.offsetWidth;
			if (containerWidth) this.internalDropdownWidth.set(containerWidth);
		}, 0);
		this.opened.emit();
		this.internalTouched.set(true);
		this.onTouched();
	}
	closeDropdown() {
		this.internalIsOpen.set(false);
		this.internalSearchTerm.set("");
		this.closed.emit();
	}
	onClickOutside() {
		if (!this.isOpen()) return;
		if (this.config().clearOnClickOutside) this.clearSelection();
		this.closeDropdown();
	}
	selectOption(option) {
		if (this.isDisabled() || option.disabled) return;
		let newValue;
		if (this.config().multiSelect) {
			const currentValue = Array.isArray(this.value()) ? this.value() : [];
			const optionIndex = currentValue.findIndex((value) => this.compareValues(value, option.value));
			newValue = optionIndex >= 0 ? currentValue.filter((_, index) => index !== optionIndex) : [...currentValue, option.value];
		} else newValue = option.value;
		this.value.set(newValue);
		this.onChange(newValue);
		this.internalTouched.set(true);
		if (!this.config().multiSelect || this.config().closeOnSelect !== false) this.closeDropdown();
	}
	removeOption(option, event) {
		event?.stopPropagation();
		if (this.isDisabled()) return;
		const newValue = (Array.isArray(this.value()) ? this.value() : []).filter((value) => !this.compareValues(value, option.value));
		this.value.set(newValue);
		this.onChange(newValue);
		this.internalTouched.set(true);
	}
	clearSelection(event) {
		event?.stopPropagation();
		if (this.isDisabled()) return;
		const newValue = this.config().multiSelect ? [] : null;
		this.value.set(newValue);
		this.onChange(newValue);
		this.internalTouched.set(true);
	}
	isOptionSelected(option) {
		const currentValue = this.value();
		if (this.config().multiSelect) return Array.isArray(currentValue) && currentValue.some((value) => this.compareValues(value, option.value));
		return this.compareValues(currentValue, option.value);
	}
	hasSelection() {
		const currentValue = this.value();
		if (this.config().multiSelect) return Array.isArray(currentValue) && currentValue.length > 0;
		return currentValue !== null && currentValue !== void 0;
	}
	getSelectedOptions() {
		const currentValue = this.value();
		if (!this.hasSelection()) return [];
		if (this.config().multiSelect && Array.isArray(currentValue)) return this.options().filter((option) => currentValue.some((value) => this.compareValues(value, option.value)));
		const selectedOption = this.options().find((option) => this.compareValues(option.value, currentValue));
		return selectedOption ? [selectedOption] : [];
	}
	getSelectedOptionLabel() {
		if (!this.hasSelection() || this.config().multiSelect) return "";
		return this.options().find((option) => this.compareValues(option.value, this.value()))?.label ?? "";
	}
	onKeyDown(event) {
		if (this.isDisabled()) return;
		const availableOptions = this.filteredOptions();
		const optionsLength = availableOptions.length;
		switch (event.key) {
			case "ArrowDown":
				event.preventDefault();
				if (!this.isOpen()) this.openDropdown();
				else this.internalFocusedOptionIndex.update((index) => index < optionsLength - 1 ? index + 1 : 0);
				break;
			case "ArrowUp":
				event.preventDefault();
				if (!this.isOpen()) this.openDropdown();
				else this.internalFocusedOptionIndex.update((index) => index > 0 ? index - 1 : optionsLength - 1);
				break;
			case "Enter": {
				event.preventDefault();
				if (!this.isOpen()) {
					this.openDropdown();
					break;
				}
				const focusedOption = availableOptions[this.focusedOptionIndex()];
				if (focusedOption) this.selectOption(focusedOption);
				break;
			}
			case "Escape":
				event.preventDefault();
				if (this.isOpen()) this.closeDropdown();
				break;
			case "Tab":
				if (this.isOpen()) this.closeDropdown();
				break;
			case " ": if (!this.config().searchable) {
				event.preventDefault();
				if (!this.isOpen()) this.openDropdown();
			}
		}
	}
	compareValues(first, second) {
		if (first === second) return true;
		if (typeof first === "object" && typeof second === "object" && first !== null && second !== null) return JSON.stringify(first) === JSON.stringify(second);
		return false;
	}
	initializePagination() {
		this.internalCurrentPage.set(0);
		this.internalHasMoreOptions.set(true);
		this.internalIsLoadingMore.set(false);
		const pageSize = this.config().loadMorePageSize || 10;
		this.loadPage(0, pageSize);
	}
	loadPage(page, pageSize) {
		const allOptions = this.filteredOptions();
		const startIndex = page * pageSize;
		const pageOptions = allOptions.slice(startIndex, startIndex + pageSize);
		this.internalDisplayedOptions.set(page === 0 ? pageOptions : [...this.displayedOptions(), ...pageOptions]);
		this.internalHasMoreOptions.set(startIndex + pageSize < allOptions.length);
	}
	loadMoreOptions(event) {
		event?.stopPropagation();
		event?.preventDefault();
		if (this.internalIsLoadingMore()) return;
		const config = this.config();
		this.internalIsLoadingMore.set(true);
		if (config.dataSourceMode === "async" && config.loadOptions) {
			const nextPage = this.internalCurrentPage() + 1;
			config.loadOptions(nextPage, this.internalSearchTerm()).then((response) => {
				this.internalDisplayedOptions.update((currentOptions) => [...currentOptions, ...response.options]);
				this.internalCurrentPage.set(nextPage);
				this.internalHasMoreOptions.set(response.hasMore);
				if (response.totalCount !== void 0) this.internalTotalCount.set(response.totalCount);
			}).catch((error) => {
				console.error("Error loading options:", error);
				this.internalError.set("Failed to load options. Please try again.");
			}).finally(() => this.internalIsLoadingMore.set(false));
			return;
		}
		setTimeout(() => {
			const pageSize = config.loadMorePageSize || 10;
			const nextPage = this.internalCurrentPage() + 1;
			this.loadPage(nextPage, pageSize);
			this.internalCurrentPage.set(nextPage);
			this.internalIsLoadingMore.set(false);
		}, 300);
	}
	trackByFn(_index, option) {
		return option.value;
	}
	loadAsyncOptions() {
		const config = this.config();
		if (!config.loadOptions) {
			this.internalError.set("No loadOptions function provided");
			return;
		}
		this.internalIsLoadingMore.set(true);
		this.internalError.set(null);
		config.loadOptions(0, this.internalSearchTerm()).then((response) => {
			this.internalDisplayedOptions.set(response.options);
			this.internalCurrentPage.set(0);
			this.internalHasMoreOptions.set(response.hasMore);
			if (response.totalCount !== void 0) this.internalTotalCount.set(response.totalCount);
		}).catch((error) => {
			console.error("Error loading options:", error);
			this.internalError.set("Failed to load options. Please try again.");
			this.internalDisplayedOptions.set([]);
		}).finally(() => this.internalIsLoadingMore.set(false));
	}
	updateSearchTerm(term) {
		this.internalSearchTerm.set(term);
		this.internalFocusedOptionIndex.set(-1);
		switch (this.config().dataSourceMode || "static") {
			case "load-more":
				this.initializePagination();
				break;
			case "async":
				this.loadAsyncOptions();
				break;
			default: this.internalDisplayedOptions.set(this.filteredOptions());
		}
	}
	writeValue(value) {
		this.value.set(value);
	}
	registerOnChange(fn) {
		this.onChange = fn;
	}
	registerOnTouched(fn) {
		this.onTouched = fn;
	}
	setDisabledState(isDisabled) {
		this.internalDisabled.set(isDisabled);
	}
	static ɵfac = i0.ɵɵngDeclareFactory({
		minVersion: "12.0.0",
		version: "22.3.4",
		ngImport: i0,
		type: DropdownComponent,
		deps: [],
		target: i0.ɵɵFactoryTarget.Component
	});
	static ɵcmp = i0.ɵɵngDeclareComponent({
		minVersion: "17.0.0",
		version: "22.3.4",
		type: DropdownComponent,
		isStandalone: true,
		selector: "rm-dropdown",
		inputs: {
			options: {
				classPropertyName: "options",
				publicName: "options",
				isSignal: true,
				isRequired: false,
				transformFunction: null
			},
			config: {
				classPropertyName: "config",
				publicName: "config",
				isSignal: true,
				isRequired: false,
				transformFunction: null
			},
			value: {
				classPropertyName: "value",
				publicName: "value",
				isSignal: true,
				isRequired: false,
				transformFunction: null
			}
		},
		outputs: {
			value: "valueChange",
			opened: "opened",
			closed: "closed",
			selectionChange: "selectionChange"
		},
		providers: [{
			provide: NG_VALUE_ACCESSOR,
			useExisting: forwardRef(() => DropdownComponent),
			multi: true
		}],
		viewQueries: [
			{
				propertyName: "dropdownContainer",
				first: true,
				predicate: ["dropdownContainer"],
				descendants: true,
				isSignal: true
			},
			{
				propertyName: "searchInput",
				first: true,
				predicate: ["searchInput"],
				descendants: true,
				isSignal: true
			},
			{
				propertyName: "virtualScroll",
				first: true,
				predicate: ["virtualScroll"],
				descendants: true,
				isSignal: true
			}
		],
		ngImport: i0,
		template: `
    <div
      #dropdownContainer
      class="rm-dropdown"
      [class]="config().cssClass || ''"
      [class.rm-dropdown--open]="isOpen()"
      [class.rm-dropdown--disabled]="isDisabled()"
      [class.rm-dropdown--multi]="config().multiSelect"
      [class.rm-dropdown--error]="showError()"
      (keydown)="onKeyDown($event)"
      clickOutside
      (clickOutside)="onClickOutside()"
    >
      <div
        class="rm-dropdown__control"
        role="combobox"
        tabindex="0"
        [attr.aria-expanded]="isOpen()"
        [attr.aria-disabled]="isDisabled()"
        [attr.aria-controls]="'dropdown-list-' + instanceId()"
        [attr.aria-activedescendant]="activeDescendant()"
        aria-haspopup="listbox"
        (click)="toggleDropdown()"
      >
        <div class="rm-dropdown__value-container">
          @if (config().multiSelect && hasSelection()) {
            <div class="rm-dropdown__chips-container">
              @for (option of getSelectedOptions(); track option.value) {
                <div
                  class="rm-dropdown__chip"
                  [style.background-color]="config().chipColor || '#e5e7eb'"
                  [style.color]="config().chipTextColor || '#111827'"
                >
                  <div class="rm-dropdown__chip-label">{{ option.label }}</div>
                  <button
                    type="button"
                    class="rm-dropdown__chip-remove"
                    [style.color]="config().buttonColor || '#6b7280'"
                    aria-label="Remove item"
                    (click)="removeOption(option, $event)"
                  >
                    &times;
                  </button>
                </div>
              }

              @if (config().showClearButton) {
                <button
                  type="button"
                  class="rm-dropdown__clear-all"
                  [style.color]="config().buttonColor || '#6b7280'"
                  aria-label="Clear all selections"
                  (click)="clearSelection($event)"
                >
                  Clear all
                </button>
              }
            </div>
          }

          @if (!hasSelection()) {
            <div class="rm-dropdown__placeholder">
              {{ config().placeholder || 'Select...' }}
            </div>
          } @else {
            <div class="rm-dropdown__selected-values">
              @if (!config().multiSelect) {
                <div class="rm-dropdown__single-value">
                  {{ getSelectedOptionLabel() }}
                </div>
              } @else {
                <div class="rm-dropdown__multi-value-count">
                  {{ getSelectedOptions().length }} item(s) selected
                </div>
              }
            </div>
          }
        </div>

        <div class="rm-dropdown__indicators">
          @if (config().showClearButton && hasSelection() && !config().multiSelect) {
            <button
              type="button"
              class="rm-dropdown__clear-indicator"
              [style.color]="config().buttonColor || '#6b7280'"
              aria-label="Clear selection"
              (click)="clearSelection($event)"
            >
              &times;
            </button>
          }

          <div class="rm-dropdown__dropdown-indicator" aria-hidden="true">
            <svg height="20" width="20" viewBox="0 0 20 20">
              <path
                d="M4.516 7.548c0.436-0.446 1.043-0.481 1.576 0l3.908 3.747 3.908-3.747c0.533-0.481 1.141-0.446 1.574 0 0.436 0.445 0.408 1.197 0 1.615-0.406 0.418-4.695 4.502-4.695 4.502-0.217 0.223-0.502 0.335-0.787 0.335s-0.57-0.112-0.789-0.335c0 0-4.287-4.084-4.695-4.502s-0.436-1.17 0-1.615z"
              ></path>
            </svg>
          </div>
        </div>
      </div>

      @if (isOpen()) {
        <div
          class="rm-dropdown__menu"
          role="listbox"
          [attr.id]="'dropdown-list-' + instanceId()"
          [attr.aria-multiselectable]="config().multiSelect"
          [style.maxHeight.px]="config().maxHeight || 300"
          [style.width.px]="dropdownWidth()"
        >
          @if (config().searchable) {
            <div class="rm-dropdown__search-container" (click)="$event.stopPropagation()">
              <input
                #searchInput
                class="rm-dropdown__search-input"
                type="text"
                autocomplete="off"
                aria-label="Search options"
                placeholder="Search..."
                [value]="searchTerm()"
                (input)="updateSearchTerm($any($event.target).value)"
              />
            </div>
          }

          @if (!config().useVirtualScroll) {
            <div class="rm-dropdown__menu-list">
              @for (option of displayedOptions(); track option.value; let i = $index) {
                <div
                  class="rm-dropdown__option"
                  role="option"
                  [class.rm-dropdown__option--selected]="isOptionSelected(option)"
                  [class.rm-dropdown__option--disabled]="option.disabled"
                  [class.rm-dropdown__option--focused]="focusedOptionIndex() === i"
                  [attr.aria-selected]="isOptionSelected(option)"
                  [attr.aria-disabled]="option.disabled"
                  [attr.id]="'dropdown-option-' + instanceId() + '-' + i"
                  (click)="selectOption(option)"
                >
                  <div class="rm-dropdown__option-content">
                    @if (config().multiSelect || config().showCheckboxes) {
                      <div class="rm-dropdown__option-checkbox">
                        @if (config().multiSelect) {
                          <div class="rm-dropdown__checkbox">
                            <div
                              class="rm-dropdown__checkbox-box"
                              [class.rm-dropdown__checkbox-box--checked]="isOptionSelected(option)"
                            >
                              @if (isOptionSelected(option)) {
                                <svg height="12" width="12" viewBox="0 0 16 16">
                                  <path
                                    d="M13.354 4.354a.5.5 0 0 0-.708-.708L5 11.293l-2.646-2.647a.5.5 0 1 0-.708.708l3 3a.5.5 0 0 0 .708 0l8-8z"
                                  ></path>
                                </svg>
                              }
                            </div>
                          </div>
                        } @else {
                          <div class="rm-dropdown__radio">
                            <div
                              class="rm-dropdown__radio-outer"
                              [class.rm-dropdown__radio-outer--checked]="isOptionSelected(option)"
                            >
                              @if (isOptionSelected(option)) {
                                <div class="rm-dropdown__radio-inner"></div>
                              }
                            </div>
                          </div>
                        }
                      </div>
                    }

                    @if (option.icon) {
                      <div class="rm-dropdown__option-icon">
                        <img [src]="option.icon" alt="" aria-hidden="true" />
                      </div>
                    }

                    <div class="rm-dropdown__option-label">{{ option.label }}</div>
                  </div>

                  @if (!config().showCheckboxes && config().multiSelect && isOptionSelected(option)) {
                    <div class="rm-dropdown__option-check" aria-hidden="true">
                      <svg height="16" width="16" viewBox="0 0 16 16">
                        <path
                          d="M13.354 4.354a.5.5 0 0 0-.708-.708L5 11.293l-2.646-2.647a.5.5 0 1 0-.708.708l3 3a.5.5 0 0 0 .708 0l8-8z"
                        ></path>
                      </svg>
                    </div>
                  }
                </div>
              }

              @if (displayedOptions().length === 0 && !error()) {
                <div class="rm-dropdown__no-options">No options available</div>
              }

              @if (error(); as errorMessage) {
                <div class="rm-dropdown__error">{{ errorMessage }}</div>
              }

              @if (config().showLoadMoreButton && hasMoreOptions()) {
                <div class="rm-dropdown__load-more">
                  <button
                    type="button"
                    class="rm-dropdown__load-more-button"
                    [disabled]="isLoadingMore()"
                    (click)="loadMoreOptions($event)"
                  >
                    {{ isLoadingMore() ? 'Loading...' : 'Load more' }}
                  </button>
                </div>
              }
            </div>
          } @else {
            <cdk-virtual-scroll-viewport
              #virtualScroll
              class="rm-dropdown__virtual-scroll"
              [itemSize]="config().virtualScrollItemSize || 36"
              [minBufferPx]="(config().virtualScrollBufferSize || 4) * (config().virtualScrollItemSize || 36)"
              [maxBufferPx]="(config().virtualScrollBufferSize || 4) * 2 * (config().virtualScrollItemSize || 36)"
              [style.height.px]="config().maxHeight || 300"
            >
              <div
                *cdkVirtualFor="let option of visibleOptions(); let i = index; trackBy: trackByFn"
                class="rm-dropdown__option"
                role="option"
                [class.rm-dropdown__option--selected]="isOptionSelected(option)"
                [class.rm-dropdown__option--disabled]="option.disabled"
                [class.rm-dropdown__option--focused]="focusedOptionIndex() === i"
                [attr.aria-selected]="isOptionSelected(option)"
                [attr.aria-disabled]="option.disabled"
                [attr.id]="'dropdown-option-' + instanceId() + '-' + i"
                [style.height.px]="config().virtualScrollItemSize || 36"
                (click)="selectOption(option)"
              >
                <div class="rm-dropdown__option-content">
                  @if (config().multiSelect || config().showCheckboxes) {
                    <div class="rm-dropdown__option-checkbox">
                      @if (config().multiSelect) {
                        <div class="rm-dropdown__checkbox">
                          <div
                            class="rm-dropdown__checkbox-box"
                            [class.rm-dropdown__checkbox-box--checked]="isOptionSelected(option)"
                          >
                            @if (isOptionSelected(option)) {
                              <svg height="12" width="12" viewBox="0 0 16 16">
                                <path
                                  d="M13.354 4.354a.5.5 0 0 0-.708-.708L5 11.293l-2.646-2.647a.5.5 0 1 0-.708.708l3 3a.5.5 0 0 0 .708 0l8-8z"
                                ></path>
                              </svg>
                            }
                          </div>
                        </div>
                      } @else {
                        <div class="rm-dropdown__radio">
                          <div
                            class="rm-dropdown__radio-outer"
                            [class.rm-dropdown__radio-outer--checked]="isOptionSelected(option)"
                          >
                            @if (isOptionSelected(option)) {
                              <div class="rm-dropdown__radio-inner"></div>
                            }
                          </div>
                        </div>
                      }
                    </div>
                  }

                  @if (option.icon) {
                    <div class="rm-dropdown__option-icon">
                      <img [src]="option.icon" alt="" aria-hidden="true" />
                    </div>
                  }

                  <div class="rm-dropdown__option-label">{{ option.label }}</div>
                </div>

                @if (!config().showCheckboxes && config().multiSelect && isOptionSelected(option)) {
                  <div class="rm-dropdown__option-check" aria-hidden="true">
                    <svg height="16" width="16" viewBox="0 0 16 16">
                      <path
                        d="M13.354 4.354a.5.5 0 0 0-.708-.708L5 11.293l-2.646-2.647a.5.5 0 1 0-.708.708l3 3a.5.5 0 0 0 .708 0l8-8z"
                      ></path>
                    </svg>
                  </div>
                }
              </div>

              @if (visibleOptions().length === 0 && !error()) {
                <div class="rm-dropdown__no-options">No options available</div>
              }

              @if (error(); as errorMessage) {
                <div class="rm-dropdown__error">{{ errorMessage }}</div>
              }

              @if (config().showLoadMoreButton && hasMoreOptions()) {
                <div class="rm-dropdown__load-more">
                  <button
                    type="button"
                    class="rm-dropdown__load-more-button"
                    [disabled]="isLoadingMore()"
                    (click)="loadMoreOptions($event)"
                  >
                    {{ isLoadingMore() ? 'Loading...' : 'Load more' }}
                  </button>
                </div>
              }
            </cdk-virtual-scroll-viewport>
          }
        </div>
      }

      @if (showError()) {
        <div
          class="rm-dropdown__error-message"
          [style.color]="config().errorColor || '#ef4444'"
          role="alert"
        >
          {{ config().errorMessage || 'This field is required' }}
        </div>
      }
    </div>
  `,
		isInline: true,
		styles: [".rm-dropdown{position:relative;box-sizing:border-box;width:100%;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Oxygen,Ubuntu,Cantarell,Open Sans,Helvetica Neue,sans-serif;color:#111827}.rm-dropdown *,.rm-dropdown *:before,.rm-dropdown *:after{box-sizing:border-box}.rm-dropdown__control{display:flex;align-items:center;justify-content:space-between;min-height:2.375rem;padding:.125rem .5rem;border:1px solid #d1d5db;border-radius:.375rem;background-color:#fff;cursor:pointer;transition:border-color .2s ease,box-shadow .2s ease}.rm-dropdown__control:focus-visible{outline:none;border-color:#2563eb;box-shadow:0 0 0 2px #2563eb40}.rm-dropdown--open .rm-dropdown__control{border-color:#2563eb;box-shadow:0 0 0 1px #2563eb}.rm-dropdown--disabled .rm-dropdown__control{background-color:#f3f4f6;cursor:not-allowed}.rm-dropdown--error .rm-dropdown__control{border-color:#ef4444}.rm-dropdown__error-message{font-size:.75rem;margin-top:.25rem;color:#ef4444}.rm-dropdown__chips-container{display:flex;flex-wrap:wrap;align-items:center;gap:.25rem;margin-bottom:.5rem;width:100%}.rm-dropdown__chip{display:flex;align-items:center;background-color:#e5e7eb;border-radius:1rem;padding:.125rem .5rem;font-size:.875rem;max-width:100%}.rm-dropdown__chip-label{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rm-dropdown__chip-remove{margin-left:.375rem;cursor:pointer;font-size:1rem;line-height:1;padding:0 .125rem;border:0;background:transparent;color:inherit}.rm-dropdown__clear-all{font-size:.75rem;padding:.125rem .375rem;cursor:pointer;margin-left:auto;text-decoration:underline;border:0;background:transparent}.rm-dropdown__value-container{display:flex;flex:1;flex-wrap:wrap;align-items:center;overflow:hidden;padding:.125rem}.rm-dropdown__placeholder{color:#9ca3af}.rm-dropdown__single-value{margin-inline:.125rem;max-width:calc(100% - .5rem);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#111827}.rm-dropdown__multi-value-count{font-size:.875rem;color:#111827}.rm-dropdown__indicators{display:flex;align-items:center}.rm-dropdown__clear-indicator{color:#6b7280;padding:.5rem;cursor:pointer;border:0;background:transparent;font-size:1rem;line-height:1}.rm-dropdown__clear-indicator:hover{color:#111827}.rm-dropdown__dropdown-indicator{color:#6b7280;padding:.5rem;display:flex;transition:transform .2s ease}.rm-dropdown__dropdown-indicator svg{fill:currentcolor}.rm-dropdown--open .rm-dropdown__dropdown-indicator{transform:rotate(180deg)}.rm-dropdown__menu{position:absolute;inset-inline:0;top:100%;margin-top:.25rem;padding:.25rem 0;border-radius:.375rem;background-color:#fff;box-shadow:0 4px 6px -1px #0000001a,0 2px 4px -1px #0000000f;z-index:1000;overflow-y:auto}.rm-dropdown__search-container{padding:.5rem;border-bottom:1px solid #e5e7eb}.rm-dropdown__search-input{width:100%;padding:.5rem;border:1px solid #d1d5db;border-radius:.25rem;font-size:.875rem}.rm-dropdown__search-input:focus{outline:none;border-color:#2563eb;box-shadow:0 0 0 1px #2563eb}.rm-dropdown__menu-list{max-height:300px;overflow-y:auto}.rm-dropdown__option{display:flex;align-items:center;justify-content:space-between;padding:.5rem .75rem;cursor:pointer}.rm-dropdown__option--focused{background-color:#f3f4f6}.rm-dropdown__option--selected{background-color:#e5e7eb}.rm-dropdown__option--disabled{color:#9ca3af;cursor:not-allowed}.rm-dropdown__option-content{display:flex;align-items:center}.rm-dropdown__option-checkbox{margin-right:.5rem;display:flex;align-items:center;justify-content:center}.rm-dropdown__checkbox,.rm-dropdown__radio{display:flex;align-items:center;justify-content:center}.rm-dropdown__checkbox-box{width:1rem;height:1rem;border:1px solid #d1d5db;border-radius:.1875rem;display:flex;align-items:center;justify-content:center;background-color:#fff}.rm-dropdown__checkbox-box--checked{background-color:#2563eb;border-color:#2563eb}.rm-dropdown__checkbox-box svg{fill:#fff}.rm-dropdown__radio-outer{width:1rem;height:1rem;border:1px solid #d1d5db;border-radius:50%;display:flex;align-items:center;justify-content:center;background-color:#fff}.rm-dropdown__radio-outer--checked{border-color:#2563eb}.rm-dropdown__radio-inner{width:.5rem;height:.5rem;border-radius:50%;background-color:#2563eb}.rm-dropdown__option-icon{margin-right:.5rem;width:1rem;height:1rem}.rm-dropdown__option-icon img{max-width:100%;max-height:100%}.rm-dropdown__option-check svg{fill:#2563eb}.rm-dropdown__no-options{padding:.5rem .75rem;color:#6b7280;text-align:center}.rm-dropdown__virtual-scroll{height:100%;max-height:inherit;width:100%}.rm-dropdown__load-more{display:flex;justify-content:center;padding:.5rem 0;border-top:1px solid #e5e7eb}.rm-dropdown__load-more-button{background-color:#f3f4f6;border:1px solid #d1d5db;border-radius:.25rem;padding:.25rem .75rem;font-size:.875rem;cursor:pointer;transition:background-color .2s ease}.rm-dropdown__load-more-button:hover{background-color:#e5e7eb}.rm-dropdown__load-more-button:disabled{opacity:.6;cursor:not-allowed}.rm-dropdown__error{padding:.5rem .75rem;color:#ef4444;text-align:center;font-size:.875rem}\n"],
		dependencies: [
			{
				kind: "directive",
				type: ClickOutsideDirective,
				selector: "[clickOutside]",
				outputs: ["clickOutside"]
			},
			{
				kind: "ngmodule",
				type: ScrollingModule
			},
			{
				kind: "directive",
				type: i1.CdkFixedSizeVirtualScroll,
				selector: "cdk-virtual-scroll-viewport[itemSize]",
				inputs: [
					"itemSize",
					"minBufferPx",
					"maxBufferPx"
				]
			},
			{
				kind: "directive",
				type: i1.CdkVirtualForOf,
				selector: "[cdkVirtualFor][cdkVirtualForOf]",
				inputs: [
					"cdkVirtualForOf",
					"cdkVirtualForTrackBy",
					"cdkVirtualForTemplate",
					"cdkVirtualForTemplateCacheSize"
				]
			},
			{
				kind: "component",
				type: i1.CdkVirtualScrollViewport,
				selector: "cdk-virtual-scroll-viewport",
				inputs: ["orientation", "appendOnly"],
				outputs: ["scrolledIndexChange"]
			}
		],
		changeDetection: i0.ChangeDetectionStrategy.OnPush
	});
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.4",
	ngImport: i0,
	type: DropdownComponent,
	decorators: [{
		type: Component,
		args: [{
			selector: "rm-dropdown",
			changeDetection: ChangeDetectionStrategy.OnPush,
			imports: [ClickOutsideDirective, ScrollingModule],
			providers: [{
				provide: NG_VALUE_ACCESSOR,
				useExisting: forwardRef(() => DropdownComponent),
				multi: true
			}],
			template: `
    <div
      #dropdownContainer
      class="rm-dropdown"
      [class]="config().cssClass || ''"
      [class.rm-dropdown--open]="isOpen()"
      [class.rm-dropdown--disabled]="isDisabled()"
      [class.rm-dropdown--multi]="config().multiSelect"
      [class.rm-dropdown--error]="showError()"
      (keydown)="onKeyDown($event)"
      clickOutside
      (clickOutside)="onClickOutside()"
    >
      <div
        class="rm-dropdown__control"
        role="combobox"
        tabindex="0"
        [attr.aria-expanded]="isOpen()"
        [attr.aria-disabled]="isDisabled()"
        [attr.aria-controls]="'dropdown-list-' + instanceId()"
        [attr.aria-activedescendant]="activeDescendant()"
        aria-haspopup="listbox"
        (click)="toggleDropdown()"
      >
        <div class="rm-dropdown__value-container">
          @if (config().multiSelect && hasSelection()) {
            <div class="rm-dropdown__chips-container">
              @for (option of getSelectedOptions(); track option.value) {
                <div
                  class="rm-dropdown__chip"
                  [style.background-color]="config().chipColor || '#e5e7eb'"
                  [style.color]="config().chipTextColor || '#111827'"
                >
                  <div class="rm-dropdown__chip-label">{{ option.label }}</div>
                  <button
                    type="button"
                    class="rm-dropdown__chip-remove"
                    [style.color]="config().buttonColor || '#6b7280'"
                    aria-label="Remove item"
                    (click)="removeOption(option, $event)"
                  >
                    &times;
                  </button>
                </div>
              }

              @if (config().showClearButton) {
                <button
                  type="button"
                  class="rm-dropdown__clear-all"
                  [style.color]="config().buttonColor || '#6b7280'"
                  aria-label="Clear all selections"
                  (click)="clearSelection($event)"
                >
                  Clear all
                </button>
              }
            </div>
          }

          @if (!hasSelection()) {
            <div class="rm-dropdown__placeholder">
              {{ config().placeholder || 'Select...' }}
            </div>
          } @else {
            <div class="rm-dropdown__selected-values">
              @if (!config().multiSelect) {
                <div class="rm-dropdown__single-value">
                  {{ getSelectedOptionLabel() }}
                </div>
              } @else {
                <div class="rm-dropdown__multi-value-count">
                  {{ getSelectedOptions().length }} item(s) selected
                </div>
              }
            </div>
          }
        </div>

        <div class="rm-dropdown__indicators">
          @if (config().showClearButton && hasSelection() && !config().multiSelect) {
            <button
              type="button"
              class="rm-dropdown__clear-indicator"
              [style.color]="config().buttonColor || '#6b7280'"
              aria-label="Clear selection"
              (click)="clearSelection($event)"
            >
              &times;
            </button>
          }

          <div class="rm-dropdown__dropdown-indicator" aria-hidden="true">
            <svg height="20" width="20" viewBox="0 0 20 20">
              <path
                d="M4.516 7.548c0.436-0.446 1.043-0.481 1.576 0l3.908 3.747 3.908-3.747c0.533-0.481 1.141-0.446 1.574 0 0.436 0.445 0.408 1.197 0 1.615-0.406 0.418-4.695 4.502-4.695 4.502-0.217 0.223-0.502 0.335-0.787 0.335s-0.57-0.112-0.789-0.335c0 0-4.287-4.084-4.695-4.502s-0.436-1.17 0-1.615z"
              ></path>
            </svg>
          </div>
        </div>
      </div>

      @if (isOpen()) {
        <div
          class="rm-dropdown__menu"
          role="listbox"
          [attr.id]="'dropdown-list-' + instanceId()"
          [attr.aria-multiselectable]="config().multiSelect"
          [style.maxHeight.px]="config().maxHeight || 300"
          [style.width.px]="dropdownWidth()"
        >
          @if (config().searchable) {
            <div class="rm-dropdown__search-container" (click)="$event.stopPropagation()">
              <input
                #searchInput
                class="rm-dropdown__search-input"
                type="text"
                autocomplete="off"
                aria-label="Search options"
                placeholder="Search..."
                [value]="searchTerm()"
                (input)="updateSearchTerm($any($event.target).value)"
              />
            </div>
          }

          @if (!config().useVirtualScroll) {
            <div class="rm-dropdown__menu-list">
              @for (option of displayedOptions(); track option.value; let i = $index) {
                <div
                  class="rm-dropdown__option"
                  role="option"
                  [class.rm-dropdown__option--selected]="isOptionSelected(option)"
                  [class.rm-dropdown__option--disabled]="option.disabled"
                  [class.rm-dropdown__option--focused]="focusedOptionIndex() === i"
                  [attr.aria-selected]="isOptionSelected(option)"
                  [attr.aria-disabled]="option.disabled"
                  [attr.id]="'dropdown-option-' + instanceId() + '-' + i"
                  (click)="selectOption(option)"
                >
                  <div class="rm-dropdown__option-content">
                    @if (config().multiSelect || config().showCheckboxes) {
                      <div class="rm-dropdown__option-checkbox">
                        @if (config().multiSelect) {
                          <div class="rm-dropdown__checkbox">
                            <div
                              class="rm-dropdown__checkbox-box"
                              [class.rm-dropdown__checkbox-box--checked]="isOptionSelected(option)"
                            >
                              @if (isOptionSelected(option)) {
                                <svg height="12" width="12" viewBox="0 0 16 16">
                                  <path
                                    d="M13.354 4.354a.5.5 0 0 0-.708-.708L5 11.293l-2.646-2.647a.5.5 0 1 0-.708.708l3 3a.5.5 0 0 0 .708 0l8-8z"
                                  ></path>
                                </svg>
                              }
                            </div>
                          </div>
                        } @else {
                          <div class="rm-dropdown__radio">
                            <div
                              class="rm-dropdown__radio-outer"
                              [class.rm-dropdown__radio-outer--checked]="isOptionSelected(option)"
                            >
                              @if (isOptionSelected(option)) {
                                <div class="rm-dropdown__radio-inner"></div>
                              }
                            </div>
                          </div>
                        }
                      </div>
                    }

                    @if (option.icon) {
                      <div class="rm-dropdown__option-icon">
                        <img [src]="option.icon" alt="" aria-hidden="true" />
                      </div>
                    }

                    <div class="rm-dropdown__option-label">{{ option.label }}</div>
                  </div>

                  @if (!config().showCheckboxes && config().multiSelect && isOptionSelected(option)) {
                    <div class="rm-dropdown__option-check" aria-hidden="true">
                      <svg height="16" width="16" viewBox="0 0 16 16">
                        <path
                          d="M13.354 4.354a.5.5 0 0 0-.708-.708L5 11.293l-2.646-2.647a.5.5 0 1 0-.708.708l3 3a.5.5 0 0 0 .708 0l8-8z"
                        ></path>
                      </svg>
                    </div>
                  }
                </div>
              }

              @if (displayedOptions().length === 0 && !error()) {
                <div class="rm-dropdown__no-options">No options available</div>
              }

              @if (error(); as errorMessage) {
                <div class="rm-dropdown__error">{{ errorMessage }}</div>
              }

              @if (config().showLoadMoreButton && hasMoreOptions()) {
                <div class="rm-dropdown__load-more">
                  <button
                    type="button"
                    class="rm-dropdown__load-more-button"
                    [disabled]="isLoadingMore()"
                    (click)="loadMoreOptions($event)"
                  >
                    {{ isLoadingMore() ? 'Loading...' : 'Load more' }}
                  </button>
                </div>
              }
            </div>
          } @else {
            <cdk-virtual-scroll-viewport
              #virtualScroll
              class="rm-dropdown__virtual-scroll"
              [itemSize]="config().virtualScrollItemSize || 36"
              [minBufferPx]="(config().virtualScrollBufferSize || 4) * (config().virtualScrollItemSize || 36)"
              [maxBufferPx]="(config().virtualScrollBufferSize || 4) * 2 * (config().virtualScrollItemSize || 36)"
              [style.height.px]="config().maxHeight || 300"
            >
              <div
                *cdkVirtualFor="let option of visibleOptions(); let i = index; trackBy: trackByFn"
                class="rm-dropdown__option"
                role="option"
                [class.rm-dropdown__option--selected]="isOptionSelected(option)"
                [class.rm-dropdown__option--disabled]="option.disabled"
                [class.rm-dropdown__option--focused]="focusedOptionIndex() === i"
                [attr.aria-selected]="isOptionSelected(option)"
                [attr.aria-disabled]="option.disabled"
                [attr.id]="'dropdown-option-' + instanceId() + '-' + i"
                [style.height.px]="config().virtualScrollItemSize || 36"
                (click)="selectOption(option)"
              >
                <div class="rm-dropdown__option-content">
                  @if (config().multiSelect || config().showCheckboxes) {
                    <div class="rm-dropdown__option-checkbox">
                      @if (config().multiSelect) {
                        <div class="rm-dropdown__checkbox">
                          <div
                            class="rm-dropdown__checkbox-box"
                            [class.rm-dropdown__checkbox-box--checked]="isOptionSelected(option)"
                          >
                            @if (isOptionSelected(option)) {
                              <svg height="12" width="12" viewBox="0 0 16 16">
                                <path
                                  d="M13.354 4.354a.5.5 0 0 0-.708-.708L5 11.293l-2.646-2.647a.5.5 0 1 0-.708.708l3 3a.5.5 0 0 0 .708 0l8-8z"
                                ></path>
                              </svg>
                            }
                          </div>
                        </div>
                      } @else {
                        <div class="rm-dropdown__radio">
                          <div
                            class="rm-dropdown__radio-outer"
                            [class.rm-dropdown__radio-outer--checked]="isOptionSelected(option)"
                          >
                            @if (isOptionSelected(option)) {
                              <div class="rm-dropdown__radio-inner"></div>
                            }
                          </div>
                        </div>
                      }
                    </div>
                  }

                  @if (option.icon) {
                    <div class="rm-dropdown__option-icon">
                      <img [src]="option.icon" alt="" aria-hidden="true" />
                    </div>
                  }

                  <div class="rm-dropdown__option-label">{{ option.label }}</div>
                </div>

                @if (!config().showCheckboxes && config().multiSelect && isOptionSelected(option)) {
                  <div class="rm-dropdown__option-check" aria-hidden="true">
                    <svg height="16" width="16" viewBox="0 0 16 16">
                      <path
                        d="M13.354 4.354a.5.5 0 0 0-.708-.708L5 11.293l-2.646-2.647a.5.5 0 1 0-.708.708l3 3a.5.5 0 0 0 .708 0l8-8z"
                      ></path>
                    </svg>
                  </div>
                }
              </div>

              @if (visibleOptions().length === 0 && !error()) {
                <div class="rm-dropdown__no-options">No options available</div>
              }

              @if (error(); as errorMessage) {
                <div class="rm-dropdown__error">{{ errorMessage }}</div>
              }

              @if (config().showLoadMoreButton && hasMoreOptions()) {
                <div class="rm-dropdown__load-more">
                  <button
                    type="button"
                    class="rm-dropdown__load-more-button"
                    [disabled]="isLoadingMore()"
                    (click)="loadMoreOptions($event)"
                  >
                    {{ isLoadingMore() ? 'Loading...' : 'Load more' }}
                  </button>
                </div>
              }
            </cdk-virtual-scroll-viewport>
          }
        </div>
      }

      @if (showError()) {
        <div
          class="rm-dropdown__error-message"
          [style.color]="config().errorColor || '#ef4444'"
          role="alert"
        >
          {{ config().errorMessage || 'This field is required' }}
        </div>
      }
    </div>
  `,
			styles: [".rm-dropdown{position:relative;box-sizing:border-box;width:100%;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Oxygen,Ubuntu,Cantarell,Open Sans,Helvetica Neue,sans-serif;color:#111827}.rm-dropdown *,.rm-dropdown *:before,.rm-dropdown *:after{box-sizing:border-box}.rm-dropdown__control{display:flex;align-items:center;justify-content:space-between;min-height:2.375rem;padding:.125rem .5rem;border:1px solid #d1d5db;border-radius:.375rem;background-color:#fff;cursor:pointer;transition:border-color .2s ease,box-shadow .2s ease}.rm-dropdown__control:focus-visible{outline:none;border-color:#2563eb;box-shadow:0 0 0 2px #2563eb40}.rm-dropdown--open .rm-dropdown__control{border-color:#2563eb;box-shadow:0 0 0 1px #2563eb}.rm-dropdown--disabled .rm-dropdown__control{background-color:#f3f4f6;cursor:not-allowed}.rm-dropdown--error .rm-dropdown__control{border-color:#ef4444}.rm-dropdown__error-message{font-size:.75rem;margin-top:.25rem;color:#ef4444}.rm-dropdown__chips-container{display:flex;flex-wrap:wrap;align-items:center;gap:.25rem;margin-bottom:.5rem;width:100%}.rm-dropdown__chip{display:flex;align-items:center;background-color:#e5e7eb;border-radius:1rem;padding:.125rem .5rem;font-size:.875rem;max-width:100%}.rm-dropdown__chip-label{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rm-dropdown__chip-remove{margin-left:.375rem;cursor:pointer;font-size:1rem;line-height:1;padding:0 .125rem;border:0;background:transparent;color:inherit}.rm-dropdown__clear-all{font-size:.75rem;padding:.125rem .375rem;cursor:pointer;margin-left:auto;text-decoration:underline;border:0;background:transparent}.rm-dropdown__value-container{display:flex;flex:1;flex-wrap:wrap;align-items:center;overflow:hidden;padding:.125rem}.rm-dropdown__placeholder{color:#9ca3af}.rm-dropdown__single-value{margin-inline:.125rem;max-width:calc(100% - .5rem);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#111827}.rm-dropdown__multi-value-count{font-size:.875rem;color:#111827}.rm-dropdown__indicators{display:flex;align-items:center}.rm-dropdown__clear-indicator{color:#6b7280;padding:.5rem;cursor:pointer;border:0;background:transparent;font-size:1rem;line-height:1}.rm-dropdown__clear-indicator:hover{color:#111827}.rm-dropdown__dropdown-indicator{color:#6b7280;padding:.5rem;display:flex;transition:transform .2s ease}.rm-dropdown__dropdown-indicator svg{fill:currentcolor}.rm-dropdown--open .rm-dropdown__dropdown-indicator{transform:rotate(180deg)}.rm-dropdown__menu{position:absolute;inset-inline:0;top:100%;margin-top:.25rem;padding:.25rem 0;border-radius:.375rem;background-color:#fff;box-shadow:0 4px 6px -1px #0000001a,0 2px 4px -1px #0000000f;z-index:1000;overflow-y:auto}.rm-dropdown__search-container{padding:.5rem;border-bottom:1px solid #e5e7eb}.rm-dropdown__search-input{width:100%;padding:.5rem;border:1px solid #d1d5db;border-radius:.25rem;font-size:.875rem}.rm-dropdown__search-input:focus{outline:none;border-color:#2563eb;box-shadow:0 0 0 1px #2563eb}.rm-dropdown__menu-list{max-height:300px;overflow-y:auto}.rm-dropdown__option{display:flex;align-items:center;justify-content:space-between;padding:.5rem .75rem;cursor:pointer}.rm-dropdown__option--focused{background-color:#f3f4f6}.rm-dropdown__option--selected{background-color:#e5e7eb}.rm-dropdown__option--disabled{color:#9ca3af;cursor:not-allowed}.rm-dropdown__option-content{display:flex;align-items:center}.rm-dropdown__option-checkbox{margin-right:.5rem;display:flex;align-items:center;justify-content:center}.rm-dropdown__checkbox,.rm-dropdown__radio{display:flex;align-items:center;justify-content:center}.rm-dropdown__checkbox-box{width:1rem;height:1rem;border:1px solid #d1d5db;border-radius:.1875rem;display:flex;align-items:center;justify-content:center;background-color:#fff}.rm-dropdown__checkbox-box--checked{background-color:#2563eb;border-color:#2563eb}.rm-dropdown__checkbox-box svg{fill:#fff}.rm-dropdown__radio-outer{width:1rem;height:1rem;border:1px solid #d1d5db;border-radius:50%;display:flex;align-items:center;justify-content:center;background-color:#fff}.rm-dropdown__radio-outer--checked{border-color:#2563eb}.rm-dropdown__radio-inner{width:.5rem;height:.5rem;border-radius:50%;background-color:#2563eb}.rm-dropdown__option-icon{margin-right:.5rem;width:1rem;height:1rem}.rm-dropdown__option-icon img{max-width:100%;max-height:100%}.rm-dropdown__option-check svg{fill:#2563eb}.rm-dropdown__no-options{padding:.5rem .75rem;color:#6b7280;text-align:center}.rm-dropdown__virtual-scroll{height:100%;max-height:inherit;width:100%}.rm-dropdown__load-more{display:flex;justify-content:center;padding:.5rem 0;border-top:1px solid #e5e7eb}.rm-dropdown__load-more-button{background-color:#f3f4f6;border:1px solid #d1d5db;border-radius:.25rem;padding:.25rem .75rem;font-size:.875rem;cursor:pointer;transition:background-color .2s ease}.rm-dropdown__load-more-button:hover{background-color:#e5e7eb}.rm-dropdown__load-more-button:disabled{opacity:.6;cursor:not-allowed}.rm-dropdown__error{padding:.5rem .75rem;color:#ef4444;text-align:center;font-size:.875rem}\n"]
		}]
	}],
	ctorParameters: () => [],
	propDecorators: {
		options: [{
			type: i0.Input,
			args: [{
				isSignal: true,
				alias: "options",
				required: false
			}]
		}],
		config: [{
			type: i0.Input,
			args: [{
				isSignal: true,
				alias: "config",
				required: false
			}]
		}],
		value: [{
			type: i0.Input,
			args: [{
				isSignal: true,
				alias: "value",
				required: false
			}]
		}, {
			type: i0.Output,
			args: ["valueChange"]
		}],
		opened: [{
			type: i0.Output,
			args: ["opened"]
		}],
		closed: [{
			type: i0.Output,
			args: ["closed"]
		}],
		selectionChange: [{
			type: i0.Output,
			args: ["selectionChange"]
		}],
		dropdownContainer: [{
			type: i0.ViewChild,
			args: ["dropdownContainer", { isSignal: true }]
		}],
		searchInput: [{
			type: i0.ViewChild,
			args: ["searchInput", { isSignal: true }]
		}],
		virtualScroll: [{
			type: i0.ViewChild,
			args: ["virtualScroll", { isSignal: true }]
		}]
	}
});
var FileSizeDirective = class FileSizeDirective {
	rmFileSize = input(0, ...ngDevMode ? [{ debugName: "rmFileSize" }] : /* istanbul ignore next */ []);
	element = inject(ElementRef);
	formattedSize = computed(() => formatBytes(this.rmFileSize()), ...ngDevMode ? [{ debugName: "formattedSize" }] : /* istanbul ignore next */ []);
	constructor() {
		effect(() => {
			this.element.nativeElement.textContent = this.formattedSize();
		});
	}
	static ɵfac = i0.ɵɵngDeclareFactory({
		minVersion: "12.0.0",
		version: "22.3.4",
		ngImport: i0,
		type: FileSizeDirective,
		deps: [],
		target: i0.ɵɵFactoryTarget.Directive
	});
	static ɵdir = i0.ɵɵngDeclareDirective({
		minVersion: "17.1.0",
		version: "22.3.4",
		type: FileSizeDirective,
		isStandalone: true,
		selector: "[rmFileSize]",
		inputs: { rmFileSize: {
			classPropertyName: "rmFileSize",
			publicName: "rmFileSize",
			isSignal: true,
			isRequired: false,
			transformFunction: null
		} },
		ngImport: i0
	});
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.4",
	ngImport: i0,
	type: FileSizeDirective,
	decorators: [{
		type: Directive,
		args: [{ selector: "[rmFileSize]" }]
	}],
	ctorParameters: () => [],
	propDecorators: { rmFileSize: [{
		type: i0.Input,
		args: [{
			isSignal: true,
			alias: "rmFileSize",
			required: false
		}]
	}] }
});
var FilePreviewComponent = class FilePreviewComponent {
	files = input([], ...ngDevMode ? [{ debugName: "files" }] : /* istanbul ignore next */ []);
	filesChange = output();
	fileCount = computed(() => this.files().length, ...ngDevMode ? [{ debugName: "fileCount" }] : /* istanbul ignore next */ []);
	removeFile(index) {
		this.filesChange.emit(this.files().filter((_, fileIndex) => fileIndex !== index));
	}
	clearFiles() {
		this.filesChange.emit([]);
	}
	getFileIconClass(file) {
		if (file.type.startsWith("image/")) return "image";
		if (file.type === "application/pdf") return "pdf";
		if (file.type.includes("word") || file.type.includes("document")) return "doc";
		return "";
	}
	getFileExtension(file) {
		const lastDotIndex = file.name.lastIndexOf(".");
		if (lastDotIndex === -1) return "";
		return file.name.slice(lastDotIndex + 1).toUpperCase();
	}
	static ɵfac = i0.ɵɵngDeclareFactory({
		minVersion: "12.0.0",
		version: "22.3.4",
		ngImport: i0,
		type: FilePreviewComponent,
		deps: [],
		target: i0.ɵɵFactoryTarget.Component
	});
	static ɵcmp = i0.ɵɵngDeclareComponent({
		minVersion: "17.0.0",
		version: "22.3.4",
		type: FilePreviewComponent,
		isStandalone: true,
		selector: "rm-file-preview",
		inputs: { files: {
			classPropertyName: "files",
			publicName: "files",
			isSignal: true,
			isRequired: false,
			transformFunction: null
		} },
		outputs: { filesChange: "filesChange" },
		ngImport: i0,
		template: `
    @if (files().length > 0) {
      <div class="rm-file-preview">
        <div class="rm-file-preview__header">
          <h4>Selected Files ({{ files().length }})</h4>
          <button type="button" class="rm-file-preview__clear-btn" (click)="clearFiles()">
            Clear All
          </button>
        </div>

        <ul class="rm-file-preview__list">
          @for (file of files(); track $index) {
            <li class="rm-file-preview__item">
              <div
                class="rm-file-preview__item-icon"
                [class]="getFileIconClass(file)"
                aria-hidden="true"
              >
                {{ getFileExtension(file) }}
              </div>
              <div class="rm-file-preview__item-info">
                <div class="rm-file-preview__item-name">{{ file.name }}</div>
                <div class="rm-file-preview__item-size" [rmFileSize]="file.size"></div>
              </div>
              <button
                type="button"
                class="rm-file-preview__remove-btn"
                [attr.aria-label]="'Remove ' + file.name"
                (click)="removeFile($index)"
              >
                ✕
              </button>
            </li>
          }
        </ul>
      </div>
    }
  `,
		isInline: true,
		styles: [".rm-file-preview{margin-top:1rem;border:1px solid #e2e8f0;border-radius:.5rem;overflow:hidden}.rm-file-preview__header{display:flex;justify-content:space-between;align-items:center;padding:.75rem 1rem;background-color:#f8fafc;border-bottom:1px solid #e2e8f0}.rm-file-preview__header h4{margin:0;font-size:1rem;font-weight:600}.rm-file-preview__clear-btn{background:none;border:none;color:#dc2626;cursor:pointer;font-size:.875rem;padding:.25rem .5rem;border-radius:.25rem}.rm-file-preview__clear-btn:hover{background-color:#fee2e2}.rm-file-preview__list{list-style:none;margin:0;padding:0;max-height:300px;overflow-y:auto}.rm-file-preview__item{display:flex;align-items:center;padding:.75rem 1rem;border-bottom:1px solid #e2e8f0}.rm-file-preview__item:last-child{border-bottom:none}.rm-file-preview__item-icon{display:flex;align-items:center;justify-content:center;width:2.5rem;height:2.5rem;border-radius:.25rem;margin-right:1rem;background-color:#e2e8f0;color:#475569;font-size:.75rem;font-weight:700;text-transform:uppercase;flex-shrink:0}.rm-file-preview__item-icon.image{background-color:#16a34a;color:#fff}.rm-file-preview__item-icon.pdf{background-color:#dc2626;color:#fff}.rm-file-preview__item-icon.doc{background-color:#2563eb;color:#fff}.rm-file-preview__item-info{flex:1;min-width:0}.rm-file-preview__item-name{font-size:.875rem;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rm-file-preview__item-size{font-size:.75rem;color:#64748b}.rm-file-preview__remove-btn{background:none;border:none;color:#64748b;cursor:pointer;font-size:1rem;padding:.25rem;margin-left:.5rem;display:flex;align-items:center;justify-content:center;width:1.75rem;height:1.75rem;border-radius:50%;flex-shrink:0}.rm-file-preview__remove-btn:hover{background-color:#f1f5f9;color:#0f172a}\n"],
		dependencies: [{
			kind: "directive",
			type: FileSizeDirective,
			selector: "[rmFileSize]",
			inputs: ["rmFileSize"]
		}],
		changeDetection: i0.ChangeDetectionStrategy.OnPush
	});
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.4",
	ngImport: i0,
	type: FilePreviewComponent,
	decorators: [{
		type: Component,
		args: [{
			selector: "rm-file-preview",
			changeDetection: ChangeDetectionStrategy.OnPush,
			imports: [FileSizeDirective],
			template: `
    @if (files().length > 0) {
      <div class="rm-file-preview">
        <div class="rm-file-preview__header">
          <h4>Selected Files ({{ files().length }})</h4>
          <button type="button" class="rm-file-preview__clear-btn" (click)="clearFiles()">
            Clear All
          </button>
        </div>

        <ul class="rm-file-preview__list">
          @for (file of files(); track $index) {
            <li class="rm-file-preview__item">
              <div
                class="rm-file-preview__item-icon"
                [class]="getFileIconClass(file)"
                aria-hidden="true"
              >
                {{ getFileExtension(file) }}
              </div>
              <div class="rm-file-preview__item-info">
                <div class="rm-file-preview__item-name">{{ file.name }}</div>
                <div class="rm-file-preview__item-size" [rmFileSize]="file.size"></div>
              </div>
              <button
                type="button"
                class="rm-file-preview__remove-btn"
                [attr.aria-label]="'Remove ' + file.name"
                (click)="removeFile($index)"
              >
                ✕
              </button>
            </li>
          }
        </ul>
      </div>
    }
  `,
			styles: [".rm-file-preview{margin-top:1rem;border:1px solid #e2e8f0;border-radius:.5rem;overflow:hidden}.rm-file-preview__header{display:flex;justify-content:space-between;align-items:center;padding:.75rem 1rem;background-color:#f8fafc;border-bottom:1px solid #e2e8f0}.rm-file-preview__header h4{margin:0;font-size:1rem;font-weight:600}.rm-file-preview__clear-btn{background:none;border:none;color:#dc2626;cursor:pointer;font-size:.875rem;padding:.25rem .5rem;border-radius:.25rem}.rm-file-preview__clear-btn:hover{background-color:#fee2e2}.rm-file-preview__list{list-style:none;margin:0;padding:0;max-height:300px;overflow-y:auto}.rm-file-preview__item{display:flex;align-items:center;padding:.75rem 1rem;border-bottom:1px solid #e2e8f0}.rm-file-preview__item:last-child{border-bottom:none}.rm-file-preview__item-icon{display:flex;align-items:center;justify-content:center;width:2.5rem;height:2.5rem;border-radius:.25rem;margin-right:1rem;background-color:#e2e8f0;color:#475569;font-size:.75rem;font-weight:700;text-transform:uppercase;flex-shrink:0}.rm-file-preview__item-icon.image{background-color:#16a34a;color:#fff}.rm-file-preview__item-icon.pdf{background-color:#dc2626;color:#fff}.rm-file-preview__item-icon.doc{background-color:#2563eb;color:#fff}.rm-file-preview__item-info{flex:1;min-width:0}.rm-file-preview__item-name{font-size:.875rem;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rm-file-preview__item-size{font-size:.75rem;color:#64748b}.rm-file-preview__remove-btn{background:none;border:none;color:#64748b;cursor:pointer;font-size:1rem;padding:.25rem;margin-left:.5rem;display:flex;align-items:center;justify-content:center;width:1.75rem;height:1.75rem;border-radius:50%;flex-shrink:0}.rm-file-preview__remove-btn:hover{background-color:#f1f5f9;color:#0f172a}\n"]
		}]
	}],
	propDecorators: {
		files: [{
			type: i0.Input,
			args: [{
				isSignal: true,
				alias: "files",
				required: false
			}]
		}],
		filesChange: [{
			type: i0.Output,
			args: ["filesChange"]
		}]
	}
});
var FileValidationService = class FileValidationService {
	options = signal({}, ...ngDevMode ? [{ debugName: "options" }] : /* istanbul ignore next */ []);
	currentOptions = this.options.asReadonly();
	setOptions(options) {
		this.options.set({ ...options });
	}
	validateFile(file) {
		const { maxSize, accept } = this.options();
		if (maxSize && file.size > maxSize) return {
			isValid: false,
			reason: `File size exceeds ${formatBytes(maxSize)}`
		};
		if (accept && !isFileTypeAccepted(file, accept)) return {
			isValid: false,
			reason: "File type not accepted"
		};
		return { isValid: true };
	}
	formatBytes(bytes) {
		return formatBytes(bytes);
	}
	static ɵfac = i0.ɵɵngDeclareFactory({
		minVersion: "12.0.0",
		version: "22.3.4",
		ngImport: i0,
		type: FileValidationService,
		deps: [],
		target: i0.ɵɵFactoryTarget.Injectable
	});
	static ɵprov = i0.ɵɵngDeclareInjectable({
		minVersion: "12.0.0",
		version: "22.3.4",
		ngImport: i0,
		type: FileValidationService,
		providedIn: "root"
	});
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.4",
	ngImport: i0,
	type: FileValidationService,
	decorators: [{
		type: Injectable,
		args: [{ providedIn: "root" }]
	}]
});
export { ClickOutsideDirective, DropdownComponent, FilePreviewComponent, FileSizeDirective, FileValidationService, RmNgDropdown, formatBytes, isFileTypeAccepted };

//# sourceMappingURL=codewithrajat-rm-ng-dropdown.mjs.map