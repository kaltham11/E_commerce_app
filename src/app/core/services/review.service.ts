import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ListResponse, Review } from '../../shared/interfaces/api';

const API = environment.baseUrl + 'v1/';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private readonly http = inject(HttpClient);

  getAllReviews(limit = 6): Observable<ListResponse<Review>> {
    return this.http.get<ListResponse<Review>>(API + 'reviews', { params: { limit, sort: '-rating' } });
  }

  getReview(id: string): Observable<{ data: Review }> {
    return this.http.get<{ data: Review }>(API + 'reviews/' + id);
  }

  getProductReviews(productId: string): Observable<ListResponse<Review>> {
    return this.http.get<ListResponse<Review>>(API + `products/${productId}/reviews`);
  }

  createReview(productId: string, review: string, rating: number): Observable<any> {
    return this.http.post(API + `products/${productId}/reviews`, { review, rating });
  }

  updateReview(id: string, review: string, rating: number): Observable<any> {
    return this.http.put(API + 'reviews/' + id, { review, rating });
  }

  deleteReview(id: string): Observable<any> {
    return this.http.delete(API + 'reviews/' + id);
  }
}
