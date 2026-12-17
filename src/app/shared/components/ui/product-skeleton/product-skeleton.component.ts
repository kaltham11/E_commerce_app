import { Component, input } from '@angular/core';

@Component({
  selector: 'app-product-skeleton',
  template: `
    @for (i of items(); track $index) {
      <div class="card animate-pulse p-4">
        <div class="h-48 rounded-xl bg-gray-100"></div>
        <div class="mt-4 h-3 w-1/3 rounded bg-gray-100"></div>
        <div class="mt-3 h-4 w-3/4 rounded bg-gray-100"></div>
        <div class="mt-4 h-5 w-1/4 rounded bg-gray-100"></div>
      </div>
    }
  `,
  host: { class: 'contents' },
})
export class ProductSkeletonComponent {
  count = input(8);
  items = () => Array.from({ length: this.count() });
}
