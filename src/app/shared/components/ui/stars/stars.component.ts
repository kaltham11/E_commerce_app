import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-stars',
  template: `
    <span class="inline-flex items-center gap-0.5 text-amber-400" [attr.aria-label]="rating() + ' out of 5'">
      @for (s of stars(); track $index) {
        <i class="fa-star text-[0.8em]" [class.fa-solid]="s !== 'empty'" [class.fa-regular]="s === 'empty'" [class.fa-star-half-stroke]="s === 'half'"></i>
      }
    </span>
  `,
})
export class StarsComponent {
  rating = input<number>(0);
  stars = computed(() =>
    [1, 2, 3, 4, 5].map((i) => (this.rating() >= i ? 'full' : this.rating() >= i - 0.5 ? 'half' : 'empty')),
  );
}
