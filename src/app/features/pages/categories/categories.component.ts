import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../../core/services/catalog.service';
import { Category, Subcategory } from '../../../shared/interfaces/api';
import { PageHeaderComponent } from '../../../shared/components/ui/page-header/page-header.component';

@Component({
  selector: 'app-categories',
  imports: [RouterLink, PageHeaderComponent],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.scss',
})
export class CategoriesComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  categories = signal<Category[]>([]);
  subcategories = signal<Subcategory[]>([]);
  isLoading = signal(true);

  ngOnInit(): void {
    this.catalog.getCategories().subscribe({
      next: (res) => {
        this.categories.set(res.data);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
    // all subcategories (GET /subcategories): shown under each category card
    this.catalog.getSubcategories().subscribe({ next: (res) => this.subcategories.set(res.data) });
  }

  subsOf(categoryId: string): Subcategory[] {
    return this.subcategories().filter((s) => s.category === categoryId);
  }
}
