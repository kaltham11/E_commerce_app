import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { CatalogService, ProductQuery } from '../../../core/services/catalog.service';
import { Brand, Category, ListResponse, Product } from '../../../shared/interfaces/api';
import { ProductCardComponent } from '../../../shared/components/ui/product-card/product-card.component';
import { ProductSkeletonComponent } from '../../../shared/components/ui/product-skeleton/product-skeleton.component';
import { PaginationComponent } from '../../../shared/components/ui/pagination/pagination.component';
import { PageHeaderComponent } from '../../../shared/components/ui/page-header/page-header.component';

/**
 * All products. Every filter lives in the URL (?keyword=&category=&brand=&sort=&page=)
 * so the navbar search, category/brand links and the back button all just work.
 */
@Component({
  selector: 'app-products',
  imports: [
    ReactiveFormsModule,

    ProductCardComponent,
    ProductSkeletonComponent,
    PaginationComponent,
    PageHeaderComponent,
  ],
  templateUrl: './products.component.html',
  styleUrl: './products.component.scss',
})
export class ProductsComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly sortOptions = [
    { value: '', label: 'Default' },
    { value: '-sold', label: 'Best selling' },
    { value: '-ratingsAverage', label: 'Top rated' },
    { value: 'price', label: 'Price: low to high' },
    { value: '-price', label: 'Price: high to low' },
    { value: '-createdAt', label: 'Newest' },
  ];

  categories = signal<Category[]>([]);
  brands = signal<Brand[]>([]);
  isLoading = signal(true);
  filtersOpen = signal(false);

  params = toSignal(this.route.queryParamMap, { requireSync: true });
  keyword = computed(() => this.params().get('keyword') ?? '');
  category = computed(() => this.params().get('category') ?? '');
  brand = computed(() => this.params().get('brand') ?? '');
  sort = computed(() => this.params().get('sort') ?? '');
  page = computed(() => Number(this.params().get('page') ?? 1));
  minPrice = computed(() => this.params().get('min') ?? '');
  maxPrice = computed(() => this.params().get('max') ?? '');
  hasFilters = computed(() => !!(this.keyword() || this.category() || this.brand() || this.minPrice() || this.maxPrice()));

  priceForm = this.fb.group({ min: [''], max: [''] });

  result = toSignal(
    this.route.queryParamMap.pipe(
      tap(() => this.isLoading.set(true)),
      switchMap((p) => {
        const query: ProductQuery = {
          page: Number(p.get('page') ?? 1),
          limit: 20,
          sort: p.get('sort') ?? undefined,
          keyword: p.get('keyword') ?? undefined,
          brand: p.get('brand') ?? undefined,
          'category[in]': p.get('category') ?? undefined,
          'price[gte]': p.get('min') ? Number(p.get('min')) : undefined,
          'price[lte]': p.get('max') ? Number(p.get('max')) : undefined,
        };
        const keyword = (p.get('keyword') ?? '').trim().toLowerCase();
        if (!keyword) return this.catalog.getProducts(query).pipe(catchError(() => of(null)));

        // The API's "keyword" filter always answers 0 results, so we search here:
        // get every product that matches the other filters, then match the words ourselves.
        const page = query.page ?? 1;
        return this.catalog.getProducts({ ...query, keyword: undefined, page: 1, limit: 200 }).pipe(
          map((res): ListResponse<Product> => {
            const found = res.data.filter((prod) =>
              [prod.title, prod.description, prod.category?.name, prod.brand?.name]
                .join(' ')
                .toLowerCase()
                .includes(keyword),
            );
            const limit = 20;
            return {
              results: found.length,
              metadata: { currentPage: page, numberOfPages: Math.ceil(found.length / limit), limit },
              data: found.slice((page - 1) * limit, page * limit),
            };
          }),
          catchError(() => of(null)),
        );
      }),
      tap(() => this.isLoading.set(false)),
    ),
    { initialValue: null as ListResponse<Product> | null },
  );

  products = computed(() => this.result()?.data ?? []);
  total = computed(() => this.result()?.results ?? 0);
  pages = computed(() => this.result()?.metadata?.numberOfPages ?? 1);

  ngOnInit(): void {
    this.priceForm.setValue({ min: this.minPrice(), max: this.maxPrice() });
    this.catalog.getCategories().subscribe({ next: (res) => this.categories.set(res.data) });
    this.catalog.getBrands(1, 100).subscribe({ next: (res) => this.brands.set(res.data) });
  }

  /** change one or more filters; any change except paging goes back to page 1 */
  setFilter(changes: Record<string, string | number | null>): void {
    const queryParams: Record<string, any> = { page: null, ...changes };
    for (const key of Object.keys(queryParams)) if (queryParams[key] === '') queryParams[key] = null;
    this.router.navigate([], { queryParams, queryParamsHandling: 'merge' });
  }

  applyPrice(): void {
    const { min, max } = this.priceForm.getRawValue();
    this.setFilter({ min, max });
  }

  goToPage(page: number): void {
    this.setFilter({ page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  clearAll(): void {
    this.priceForm.reset();
    this.router.navigate([], { queryParams: {} });
  }

  nameOf(list: { _id: string; name: string }[], id: string): string {
    return list.find((x) => x._id === id)?.name ?? '';
  }
}
