import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../../../core/services/catalog.service';
import { Category } from '../../../../shared/interfaces/api';

@Component({
  selector: 'app-categories-card',
  imports: [RouterLink],
  templateUrl: './categories-card.component.html',
  styleUrl: './categories-card.component.scss',
})
export class CategoriesCardComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  categories = signal<Category[]>([]);
  isLoading = signal(true);

  ngOnInit(): void {
    this.catalog.getCategories().subscribe({
      next: (res) => {
        this.categories.set(res.data);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }
}
