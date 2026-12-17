import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  template: `
    @if (pages() > 1) {
      <nav class="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
        <button type="button" (click)="go(current() - 1)" [disabled]="current() === 1" class="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 hover:border-primary-600 hover:text-primary-600 disabled:opacity-40" aria-label="Previous">
          <i class="fa-solid fa-chevron-left"></i>
        </button>
        @for (p of list(); track p) {
          <button type="button" (click)="go(p)" class="h-10 min-w-10 rounded-xl border px-3 font-semibold" [class.border-primary-600]="p === current()" [class.bg-primary-600]="p === current()" [class.text-white]="p === current()" [class.border-gray-200]="p !== current()">
            {{ p }}
          </button>
        }
        <button type="button" (click)="go(current() + 1)" [disabled]="current() === pages()" class="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 hover:border-primary-600 hover:text-primary-600 disabled:opacity-40" aria-label="Next">
          <i class="fa-solid fa-chevron-right"></i>
        </button>
      </nav>
    }
  `,
})
export class PaginationComponent {
  current = input<number>(1);
  pages = input<number>(1);
  pageChange = output<number>();

  list = computed(() => {
    const total = this.pages();
    const start = Math.max(1, Math.min(this.current() - 2, total - 4));
    return Array.from({ length: Math.min(5, total) }, (_, i) => start + i);
  });

  go(page: number): void {
    if (page >= 1 && page <= this.pages() && page !== this.current()) this.pageChange.emit(page);
  }
}
