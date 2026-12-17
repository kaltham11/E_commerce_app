import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** The colored banner with breadcrumb + icon + title at the top of listing pages. */
@Component({
  selector: 'app-page-header',
  imports: [RouterLink],
  template: `
    <section class="bg-gradient-to-r text-white" [class]="gradient()">
      <div class="container-x py-10">
        <nav class="mb-4 text-sm text-white/80">
          <a routerLink="/home" class="hover:text-white">Home</a>
          @for (crumb of crumbs(); track crumb.label) {
            <span class="mx-1.5">/</span>
            @if (crumb.link) {
              <a [routerLink]="crumb.link" class="hover:text-white">{{ crumb.label }}</a>
            } @else {
              <span class="font-semibold text-white">{{ crumb.label }}</span>
            }
          }
        </nav>
        <div class="flex items-center gap-4">
          @if (image()) {
            <span class="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-white p-1.5 shadow">
              <img [src]="image()" [alt]="title()" class="h-full w-full rounded-xl object-contain" />
            </span>
          } @else {
            <span class="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-2xl backdrop-blur">
              <i class="fa-solid {{ icon() }}"></i>
            </span>
          }
          <div>
            <h1 class="text-3xl font-bold md:text-4xl">{{ title() }}</h1>
            @if (subtitle()) {
              <p class="mt-1 text-white/85">{{ subtitle() }}</p>
            }
          </div>
        </div>
      </div>
    </section>
  `,
})
export class PageHeaderComponent {
  title = input.required<string>();
  subtitle = input<string>('');
  icon = input<string>('fa-box');
  image = input<string>('');
  gradient = input<string>('from-primary-600 to-primary-500');
  crumbs = input<{ label: string; link?: string }[]>([]);
}
