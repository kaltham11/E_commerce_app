import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../../core/services/catalog.service';
import { Brand, Product } from '../../../shared/interfaces/api';
import { PageHeaderComponent } from '../../../shared/components/ui/page-header/page-header.component';
import { ProductCardComponent } from '../../../shared/components/ui/product-card/product-card.component';
import { ProductSkeletonComponent } from '../../../shared/components/ui/product-skeleton/product-skeleton.component';
import { PaginationComponent } from '../../../shared/components/ui/pagination/pagination.component';

@Component({
  selector: 'app-brand-details',
  imports: [RouterLink, PageHeaderComponent, ProductCardComponent, ProductSkeletonComponent, PaginationComponent],
  templateUrl: './brand-details.component.html',
})
export class BrandDetailsComponent {
  private readonly catalog = inject(CatalogService);
  id = input.required<string>();

  brand = signal<Brand | null>(null);
  products = signal<Product[]>([]);
  page = signal(1);
  pages = signal(1);
  total = signal(0);
  sort = signal('');
  isLoading = signal(true);
  notFound = signal(false);

  crumbs = computed(() => [{ label: 'Brands', link: '/brands' }, { label: this.brand()?.name ?? '' }]);

  constructor() {
    effect(() => {
      const id = this.id();
      // only the id is a dependency: page/sort/subcategory changes are handled by their own methods
      untracked(() => {
        this.page.set(1);
        this.catalog.getBrand(id).subscribe({
          next: (res) => (res.data ? this.brand.set(res.data) : this.notFound.set(true)),
          error: () => this.notFound.set(true),
        });
        this.loadProducts();
      });
    });
  }

  changeSort(sort: string): void {
    this.sort.set(sort);
    this.page.set(1);
    this.loadProducts();
  }

  goToPage(page: number): void {
    this.page.set(page);
    this.loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private loadProducts(): void {
    this.isLoading.set(true);
    this.catalog.getProducts({ brand: this.id(), page: this.page(), limit: 20, sort: this.sort() || undefined }).subscribe({
      next: (res) => {
        this.products.set(res.data);
        this.total.set(res.results);
        this.pages.set(res.metadata.numberOfPages || 1);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }
}
