import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Brand,
  Category,
  ListResponse,
  Product,
  Subcategory,
} from '../../shared/interfaces/api';
import { toParams } from '../../shared/utils/api.utils';

const API = environment.baseUrl + 'v1/';

export interface ProductQuery {
  page?: number;
  limit?: number;
  sort?: string; // price, -price, -sold, -ratingsAverage...
  keyword?: string;
  brand?: string;
  'category[in]'?: string;
  'subcategory[in]'?: string;
  'price[gte]'?: number;
  'price[lte]'?: number;
}

/** Products, categories, subcategories and brands: everything a visitor can browse. */
@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);

  // ---------- Products ----------
  getProducts(query: ProductQuery = {}): Observable<ListResponse<Product>> {
    return this.http.get<ListResponse<Product>>(API + 'products', { params: toParams(query) });
  }

  getProduct(id: string): Observable<{ data: Product }> {
    return this.http.get<{ data: Product }>(API + 'products/' + id);
  }

  // ---------- Categories ----------
  getCategories(): Observable<ListResponse<Category>> {
    return this.http.get<ListResponse<Category>>(API + 'categories');
  }

  getCategory(id: string): Observable<{ data: Category }> {
    return this.http.get<{ data: Category }>(API + 'categories/' + id);
  }

  getSubcategoriesOf(categoryId: string): Observable<ListResponse<Subcategory>> {
    return this.http.get<ListResponse<Subcategory>>(API + `categories/${categoryId}/subcategories`);
  }

  // ---------- Subcategories ----------
  getSubcategories(): Observable<ListResponse<Subcategory>> {
    return this.http.get<ListResponse<Subcategory>>(API + 'subcategories', { params: { limit: 100 } });
  }

  getSubcategory(id: string): Observable<{ data: Subcategory }> {
    return this.http.get<{ data: Subcategory }>(API + 'subcategories/' + id);
  }

  // ---------- Brands ----------
  getBrands(page = 1, limit = 40): Observable<ListResponse<Brand>> {
    return this.http.get<ListResponse<Brand>>(API + 'brands', { params: { page, limit } });
  }

  getBrand(id: string): Observable<{ data: Brand }> {
    return this.http.get<{ data: Brand }>(API + 'brands/' + id);
  }
}
