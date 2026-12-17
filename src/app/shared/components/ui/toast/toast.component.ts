import { Component, inject } from '@angular/core';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  template: `
    <div class="pointer-events-none fixed bottom-5 end-5 z-[100] flex flex-col gap-3">
      @for (toast of toasts(); track toast.id) {
        <div
          class="pointer-events-auto flex min-w-[260px] items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg"
          [class.bg-primary-600]="toast.type === 'success'"
          [class.bg-red-600]="toast.type === 'error'"
          [class.bg-gray-800]="toast.type === 'info'"
          role="status"
        >
          <i
            class="fa-solid"
            [class.fa-circle-check]="toast.type === 'success'"
            [class.fa-circle-exclamation]="toast.type === 'error'"
            [class.fa-circle-info]="toast.type === 'info'"
          ></i>
          <span class="flex-1">{{ toast.text }}</span>
          <button type="button" (click)="dismiss(toast.id)" class="opacity-80 hover:opacity-100" aria-label="Close">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastComponent {
  private readonly toastService = inject(ToastService);
  readonly toasts = this.toastService.toasts;
  dismiss(id: number): void {
    this.toastService.dismiss(id);
  }
}
