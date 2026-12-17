import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../../core/services/catalog.service';
import { Category, Product, Subcategory } from '../../../shared/interfaces/api';
import { PageHeaderComponent } from '../../../shared/components/ui/page-header/page-header.component';
import { ProductCardComponent } from '../../../shared/components/ui/product-card/product-card.component';
import { ProductSkeletonComponent } from '../../../shared/components/ui/product-skeleton/product-skeleton.component';
import { PaginationComponent } from '../../../shared/components/ui/pagination/pagination.component';

/** One category: its subcategories (as filter chips) and its products. */
@Component({
  selector: 'app-category-details',
  imports: [RouterLink, PageHeaderComponent, ProductCardComponent, ProductSkeletonComponent, PaginationComponent],
  templateUrl: './category-details.component.html',
})
export class CategoryDetailsComponent {
  private readonly catalog = inject(CatalogService);
  id = input.required<string>();

  category = signal<Category | null>(null);
  subcategories = signal<Subcategory[]>([]);
  selectedSub = signal<Subcategory | null>(null);
  products = signal<Product[]>([]);
  page = signal(1);
  pages = signal(1);
  total = signal(0);
  isLoading = signal(true);
  notFound = signal(false);

  crumbs = computed(() => [
    { label: 'Categories', link: '/categories' },
    { label: this.category()?.name ?? '' },
  ]);

  constructor() {
    effect(() => {
      const id = this.id();
      // only the id is a dependency: page/sort/subcategory changes are handled by their own methods
      untracked(() => {
        this.selectedSub.set(null);
        this.page.set(1);
        this.catalog.getCategory(id).subscribe({
          next: (res) => this.category.set(res.data),
          error: () => this.notFound.set(true),
        });
        this.catalog.getSubcategoriesOf(id).subscribe({ next: (res) => this.subcategories.set(res.data) });
        this.loadProducts();
      });
    });
  }

  selectSub(sub: Subcategory | null): void {
    this.selectedSub.set(sub);
    this.page.set(1);
    if (sub) {
      // GET /subcategories/:id — fresh info for the selected subcategory
      this.catalog.getSubcategory(sub._id).subscribe({ next: (res) => this.selectedSub.set(res.data) });
    }
    this.loadProducts();
  }

  goToPage(page: number): void {
    this.page.set(page);
    this.loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private loadProducts(): void {
    this.isLoading.set(true);
    const sub = this.selectedSub();
    this.catalog
      .getProducts({
        'category[in]': this.id(),
        'subcategory[in]': sub?._id,
        page: this.page(),
        limit: 20,
      })
      .subscribe({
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
