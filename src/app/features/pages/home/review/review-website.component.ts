import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ReviewService } from '../../../../core/services/review.service';
import { Review } from '../../../../shared/interfaces/api';
import { StarsComponent } from '../../../../shared/components/ui/stars/stars.component';

/** Latest customer reviews, straight from GET /reviews. */
@Component({
  selector: 'app-review-website',
  imports: [StarsComponent, DatePipe],
  templateUrl: './review-website.component.html',
  styleUrl: './review-website.component.scss',
})
export class ReviewComponent implements OnInit {
  private readonly reviewService = inject(ReviewService);
  reviews = signal<Review[]>([]);

  ngOnInit(): void {
    this.reviewService.getAllReviews(6).subscribe({
      next: (res) => this.reviews.set(res.data.filter((r) => r.review?.trim())),
    });
  }
}
